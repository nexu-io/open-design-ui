import { forwardRef, useRef, useState, type ReactNode } from "react";
import { Button, type PreviewState } from "./button.js";
import { cn } from "./cn.js";

export interface PromptComposerProps {
  mode?: "page" | "dock" | "compact";
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  onSend?: (message: string) => void;
  tools?: ReactNode;
  sendIcon?: ReactNode;
  sendLabel?: string;
  collapseLabel?: string;
  className?: string;
  disabled?: boolean;
  "data-preview-state"?: PreviewState;
}

export const PromptComposer = forwardRef<HTMLDivElement, PromptComposerProps>(
  function PromptComposer(
    {
      mode = "page",
      value,
      defaultValue = "",
      onValueChange,
      placeholder = "描述你的设计想法",
      onSend,
      tools,
      sendIcon,
      sendLabel = "发送",
      collapseLabel = "收起",
      className,
      disabled,
      "data-preview-state": previewState,
    },
    ref
  ) {
    const [expanded, setExpanded] = useState(mode !== "compact");
    const [draft, setDraft] = useState(defaultValue);
    const opener = useRef<HTMLButtonElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const isControlled = value !== undefined;
    const message = isControlled ? value : draft;

    function updateMessage(next: string) {
      if (!isControlled) setDraft(next);
      onValueChange?.(next);
    }

    function send() {
      const trimmed = message.trim();
      if (!trimmed || disabled || !onSend) return;
      onSend(trimmed);
      updateMessage("");
    }

    function collapse() {
      setExpanded(false);
      requestAnimationFrame(() => opener.current?.focus());
    }

    return (
      <div
        ref={ref}
        data-slot="prompt-composer"
        data-odui-component="prompt-composer"
        data-mode={mode}
        data-expanded={expanded ? "true" : "false"}
        data-preview-state={previewState}
        className={cn(
          "font-sans",
          expanded &&
            "w-full max-w-xl rounded-(--r5) border border-(--od-border-subtle) bg-raised p-3 transition-colors ease-out-quint duration-press hover:border-border-strong data-[preview-state=hover]:border-border-strong focus-within:border-border-strong data-[preview-state=focus]:border-border-strong",
          disabled && "opacity-60",
          className
        )}
        onKeyDown={(e) => {
          if (e.key === "Escape" && mode !== "page" && expanded) {
            collapse();
          }
        }}
      >
        {expanded ? (
          <>
            <textarea
              ref={textareaRef}
              aria-label={placeholder}
              placeholder={placeholder}
              rows={mode === "page" ? 3 : 2}
              value={message}
              disabled={disabled}
              onChange={(e) => updateMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send();
                }
              }}
              className="block w-full resize-none bg-transparent p-1 font-sans text-step-14 font-normal text-text-muted placeholder:text-text-muted outline-hidden [scrollbar-width:thin] [scrollbar-color:var(--N4)_transparent] focus:font-medium focus:text-text-0"
            />
            <div className="mt-2 flex items-center gap-2">
              {tools}
              <span className="flex-1" />
              {mode !== "page" && (
                <Button variant="ghost" size="sm" disabled={disabled} onClick={collapse}>
                  {collapseLabel}
                </Button>
              )}
              <button
                type="button"
                disabled={disabled || !onSend || !message.trim()}
                onClick={send}
                aria-label={sendLabel}
                data-slot="prompt-composer-send"
                data-preview-state={previewState}
                className={cn(
                  "inline-flex size-9 shrink-0 items-center justify-center rounded-full border-0 bg-(--od-action) p-0 text-(--od-on-action) cursor-pointer",
                  "transition-[background-color,transform,opacity] ease-out-quint duration-press",
                  "enabled:hover:bg-(--od-action-hover) data-[preview-state=hover]:bg-(--od-action-hover)",
                  "enabled:active:scale-95 data-[preview-state=active]:scale-95",
                  "focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-ring data-[preview-state=focus]:outline-offset-2",
                  "disabled:bg-disabled disabled:text-foreground-disabled disabled:cursor-not-allowed"
                )}
              >
                {sendIcon ?? (
                  <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
                    <path
                      d="M10 16V4M4 10l6-6 6 6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            </div>
          </>
        ) : (
          <Button
            ref={opener}
            variant="outline"
            data-preview-state={previewState}
            className="w-full max-w-md justify-between font-normal text-text-muted"
            disabled={disabled}
            onClick={() => {
              setExpanded(true);
              requestAnimationFrame(() => textareaRef.current?.focus());
            }}
          >
            <span className="truncate">{message || placeholder}</span>
          </Button>
        )}
      </div>
    );
  }
);
PromptComposer.displayName = "PromptComposer";
