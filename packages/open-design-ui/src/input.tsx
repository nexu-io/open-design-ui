import { useRef, useState, type ReactNode } from "react";
import { Button, type PreviewState } from "./button.js";
import { cn } from "./cn.js";

export interface InputProps {
  mode?: "page" | "dock" | "compact";
  placeholder?: string;
  defaultValue?: string;
  onSend?: (message: string) => void;
  tools?: ReactNode;
  footer?: ReactNode;
  className?: string;
  disabled?: boolean;
  "data-preview-state"?: PreviewState;
}

const promptText = cn(
  "text-step-14 font-normal text-text-muted",
  "focus:font-medium focus:text-text-0 data-[preview-state=focus]:font-medium data-[preview-state=focus]:text-text-0"
);
const actionIcon =
  "inline-grid size-9 shrink-0 place-items-center rounded-full bg-(--od-action) text-(--od-on-action)";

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

export function Input({
  mode = "page",
  placeholder = "描述你的设计想法",
  defaultValue = "",
  onSend,
  tools,
  footer,
  className,
  disabled,
  "data-preview-state": preview,
}: InputProps) {
  const [expanded, setExpanded] = useState(mode !== "compact");
  const [message, setMessage] = useState(defaultValue);
  const opener = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  function collapse() {
    setExpanded(false);
    requestAnimationFrame(() => opener.current?.focus());
  }
  function send() {
    if (!message.trim() || disabled || !onSend) return;
    onSend(message.trim());
    setMessage("");
  }
  return (
    <div
      data-slot="input"
      data-odui-component="input"
      data-preview-state={preview}
      className={cn(
        "w-full min-w-0 font-sans",
        expanded
          ? [
              "@container rounded-(--r5) bg-(--od-border-subtle) p-1",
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
          <div className="rounded-(--r4) bg-(--od-bg) p-4">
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
                "mb-3 block w-full min-h-14 max-h-[180px] field-sizing-content resize-none bg-transparent p-1 font-sans outline-none",
                "[scrollbar-width:thin] [scrollbar-color:var(--od-muted)_transparent]"
              )}
            />
            <div className="flex flex-wrap items-center gap-2">
              {tools}
              <div className="ml-auto flex items-center gap-2">
                {mode !== "page" && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    data-preview-state={preview}
                    disabled={disabled}
                    onClick={collapse}
                  >
                    收起
                  </Button>
                )}
                <Button
                  type="button"
                  variant="plain"
                  data-preview-state={preview}
                  disabled={disabled || !onSend || !message.trim()}
                  onClick={send}
                  aria-label="发送"
                  className={cn(
                    actionIcon,
                    "cursor-pointer p-0 disabled:cursor-not-allowed disabled:opacity-50",
                    "enabled:hover:bg-(--od-action-hover) data-[preview-state=hover]:bg-(--od-action-hover)",
                    "enabled:active:translate-y-px data-[preview-state=active]:translate-y-px"
                  )}
                >
                  <UpArrow />
                </Button>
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
            "flex w-full cursor-pointer items-center gap-3 rounded-full border border-(--od-border-subtle) bg-(--od-bg) p-1 pl-4 disabled:cursor-not-allowed",
            "enabled:hover:border-border-strong data-[preview-state=hover]:border-border-strong",
            "enabled:active:bg-hover data-[preview-state=active]:bg-hover"
          )}
          disabled={disabled}
          onClick={() => {
            setExpanded(true);
            requestAnimationFrame(() => field.current?.focus());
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
