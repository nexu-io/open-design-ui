import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Button, type PreviewState } from "./button.js";
import { cn } from "./cn.js";

const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface PromptInputProps {
  mode?: "page" | "dock" | "compact";
  placeholder?: string;
  defaultValue?: string;
  onSend?: (message: string) => void;
  /** Shows the stop button with a spinning arc and blocks submitting while a response runs. */
  loading?: boolean;
  /** Called when the stop button is pressed while `loading`. */
  onStop?: () => void;
  attachments?: ReactNode;
  tools?: ReactNode;
  footer?: ReactNode;
  className?: string;
  disabled?: boolean;
  /** Optional localized button labels for prompt controls. */
  labels?: {
    /** @deprecated No longer rendered; PromptInput collapses via Escape. */
    collapse?: string;
    send?: string;
    stop?: string;
  };
  "data-preview-state"?: PreviewState;
}

const promptText = cn(
  "text-step-14 font-normal text-text-muted",
  "focus:font-medium focus:text-text-0 data-[preview-state=focus]:font-medium data-[preview-state=focus]:text-text-0"
);
// Hovering the enabled send button swaps two stacked arrows: the visible one exits upward
// while its twin enters from below. Same duration token, so reduced motion zeroes it.
const sendArrowLayer =
  "absolute inset-0 grid place-items-center transition-transform duration-open ease-out-quint";
const sendArrowExit =
  "group-enabled/send:group-hover/send:-translate-y-full group-data-[preview-state=hover]/send:-translate-y-full";
const sendArrowEnter =
  "translate-y-full group-enabled/send:group-hover/send:translate-y-0 group-data-[preview-state=hover]/send:translate-y-0";

const actionIcon =
  "inline-grid size-9 shrink-0 place-items-center rounded-full bg-text-0 text-bg-0";

function UpArrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M10 17V3M3 10l7-7 7 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ProgressArc() {
  return (
    <svg
      data-slot="prompt-input-progress"
      viewBox="0 0 40 40"
      aria-hidden="true"
      className="pointer-events-none absolute -inset-0.5 animate-spin text-accent motion-reduce:animate-none"
    >
      <circle
        cx="20"
        cy="20"
        r="19"
        pathLength="100"
        strokeDasharray="25 75"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PromptInput({
  mode = "page",
  placeholder = "描述你的设计想法",
  defaultValue = "",
  onSend,
  loading = false,
  onStop,
  attachments,
  tools,
  footer,
  className,
  disabled,
  labels,
  "data-preview-state": preview,
}: PromptInputProps) {
  const sendLabel = labels?.send ?? "发送";
  const stopLabel = labels?.stop ?? "停止";
  const hasFooter = footer !== undefined && footer !== null && footer !== false;
  const [expanded, setExpanded] = useState(mode !== "compact");
  const [message, setMessage] = useState(defaultValue);
  const opener = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const editor = useRef<HTMLDivElement>(null);
  const [attachmentsRail, setAttachmentsRail] = useState<HTMLDivElement | null>(null);
  const compactBounds = useRef<DOMRect | null>(null);

  useEffect(() => {
    if (!attachmentsRail) return;
    const rail = attachmentsRail;
    function handleWheel(event: WheelEvent) {
      const maxScroll = rail.scrollWidth - rail.clientWidth;
      if (maxScroll <= 0) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (delta === 0) return;
      event.preventDefault();
      event.stopPropagation();
      rail.scrollLeft = Math.max(0, Math.min(maxScroll, rail.scrollLeft + delta));
    }
    rail.addEventListener("wheel", handleWheel, { passive: false });
    return () => rail.removeEventListener("wheel", handleWheel);
  }, [attachmentsRail]);

  useClientLayoutEffect(() => {
    const node = panel.current;
    const content = editor.current;
    const start = compactBounds.current;
    if (!expanded || mode !== "compact" || !node || !content || !start) return;

    field.current?.focus({ preventScroll: true });
    if (!start.width || !start.height || !node.animate) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    // Keep the editor's final line breaks while the compact shell expands.
    const end = node.getBoundingClientRect();
    const width = content.getBoundingClientRect().width + "px";
    const timing = { duration: 420, easing: "cubic-bezier(0.22, 0.9, 0.32, 1.14)" };
    const expand = node.animate(
      [
        {
          width: start.width + "px",
          height: start.height + "px",
          borderRadius: start.height / 2 + "px",
          overflow: "clip",
        },
        {
          width: end.width + "px",
          height: end.height + "px",
          borderRadius: getComputedStyle(node).borderRadius,
          overflow: "clip",
        },
      ],
      timing,
    );
    const reveal = content.animate(
      [{ width, opacity: 0.8 }, { width, opacity: 1, offset: 0.65 }, { width, opacity: 1 }],
      { duration: timing.duration, easing: "ease-out" },
    );
    return () => {
      expand.cancel();
      reveal.cancel();
    };
  }, [expanded, mode]);

  function collapse() {
    setExpanded(false);
    requestAnimationFrame(() => opener.current?.focus());
  }
  function send() {
    if (!message.trim() || disabled || loading || !onSend) return;
    onSend(message.trim());
    setMessage("");
  }
  return (
    <div
      ref={panel}
      data-slot="prompt-input"
      data-odui-component="prompt-input"
      data-preview-state={preview}
      className={cn(
        "w-full min-w-0 font-sans",
        expanded
          ? [
              "@container",
              "rounded-(--r4)",
              hasFooter
                ? "border-4 border-outline-border bg-outline-border"
                : "border border-outline-border bg-(--od-bg)",
              "ring-outline-border focus-within:ring-1 data-[preview-state=focus]:ring-1",
              mode === "page" ? "max-w-[820px]" : "max-w-[600px]",
            ]
          : "max-w-[480px]",
        className
      )}
      onKeyDown={(e) => {
        if (expanded && mode !== "page" && e.key === "Escape" && !e.nativeEvent.isComposing)
          collapse();
      }}
    >
      {expanded ? (
        <>
          <div
            ref={editor}
            className={cn(
              "p-3",
              // 16px shell radius minus its 4px border keeps the two corners concentric.
              hasFooter ? "rounded-(--r3) bg-(--od-bg)" : "rounded-(--r4) bg-transparent",
            )}
          >
            {attachments ? (
              <div
                ref={setAttachmentsRail}
                data-slot="prompt-input-attachments"
                className="-mx-2 -mt-2 mb-3 flex flex-nowrap items-stretch gap-2.5 overflow-x-auto overflow-y-hidden overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {attachments}
              </div>
            ) : null}
            <textarea
              ref={field}
              data-preview-state={preview}
              aria-label={placeholder}
              placeholder={placeholder}
              rows={2}
              value={message}
              disabled={disabled}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send();
                }
              }}
              className={cn(
                promptText,
                "mb-1 block w-full min-h-14 max-h-[180px] field-sizing-content resize-none bg-transparent p-1 font-sans outline-none",
                "[scrollbar-width:thin] [scrollbar-color:var(--od-muted)_transparent]"
              )}
            />
            <div className="flex flex-wrap items-center gap-2">
              {tools}
              <div className="ml-auto flex items-center gap-2">
                <span className="relative inline-grid shrink-0">
                  <Button
                    type="button"
                    variant="plain"
                    data-preview-state={preview}
                    disabled={loading ? !onStop : disabled || !onSend || !message.trim()}
                    onClick={loading ? onStop : send}
                    aria-label={loading ? stopLabel : sendLabel}
                    className={cn(
                      actionIcon,
                      "group/send relative overflow-hidden",
                      "cursor-pointer p-0 disabled:cursor-not-allowed",
                      !loading && "disabled:opacity-50",
                      "enabled:hover:bg-(--od-action-hover) data-[preview-state=hover]:bg-(--od-action-hover)",
                      "enabled:active:translate-y-px data-[preview-state=active]:translate-y-px"
                    )}
                  >
                    {loading ? (
                      <span aria-hidden="true" className="size-2.5 rounded-(--od-radius-xs) bg-current" />
                    ) : (
                      <>
                        <span aria-hidden="true" className={cn(sendArrowLayer, sendArrowExit)}>
                          <UpArrow />
                        </span>
                        <span aria-hidden="true" className={cn(sendArrowLayer, sendArrowEnter)}>
                          <UpArrow />
                        </span>
                      </>
                    )}
                  </Button>
                  {loading ? <ProgressArc /> : null}
                </span>
              </div>
            </div>
          </div>
          {footer}
        </>
      ) : (
        <Button
          ref={opener}
          type="button"
          variant="plain"
          data-preview-state={preview}
          className={cn(
            promptText,
            "flex w-full cursor-pointer items-center gap-3 rounded-full border border-outline-border bg-(--od-bg) p-1 pl-3 disabled:cursor-not-allowed",
            "enabled:active:bg-hover data-[preview-state=active]:bg-hover"
          )}
          disabled={disabled}
          onClick={(event) => {
            if (mode === "compact") compactBounds.current = event.currentTarget.getBoundingClientRect();
            else requestAnimationFrame(() => field.current?.focus());
            setExpanded(true);
          }}
        >
          <span className="flex-1 truncate text-left">{message || placeholder}</span>
          <span className={actionIcon}>
            <UpArrow />
          </span>
        </Button>
      )}
    </div>
  );
}
