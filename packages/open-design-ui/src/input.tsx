import { useRef, useState, type ReactNode } from "react";
import { Button } from "./button.js";
import { cn } from "./cn.js";

export interface InputProps {
  mode?: "page" | "dock" | "compact";
  placeholder?: string;
  defaultValue?: string;
  onSend?: (message: string) => void;
  tools?: ReactNode;
  className?: string;
  disabled?: boolean;
}
export function Input({
  mode = "page",
  placeholder = "描述你的设计想法",
  defaultValue = "",
  onSend,
  tools,
  className,
  disabled,
}: InputProps) {
  const [expanded, setExpanded] = useState(mode !== "compact");
  const [message, setMessage] = useState(defaultValue);
  const opener = useRef<HTMLButtonElement>(null);
  function send() {
    if (!message.trim() || disabled || !onSend) return;
    onSend(message.trim());
    setMessage("");
  }
  return (
    <div
      data-slot="input"
      data-odui-component="input"
      className={cn(
        expanded &&
          "w-full max-w-xl rounded-(--r5) border border-(--od-border-subtle) bg-(--od-raised) p-3 focus-within:border-(--od-border-strong)",
        mode !== "page" && expanded && "shadow-lg",
        className
      )}
      onKeyDown={(e) => {
        if (e.key === "Escape" && mode !== "page") {
          setExpanded(false);
          requestAnimationFrame(() => opener.current?.focus());
        }
      }}
    >
      {expanded ? (
        <>
          <textarea
            aria-label={placeholder}
            placeholder={placeholder}
            rows={mode === "page" ? 3 : 2}
            value={message}
            disabled={disabled}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
            className="block w-full resize-none bg-transparent p-1 text-step-14 text-text-0 outline-none"
          />
          <div className="flex items-center gap-2">
            {tools}
            <span className="flex-1" />
            {mode !== "page" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setExpanded(false);
                  requestAnimationFrame(() => opener.current?.focus());
                }}
              >
                收起
              </Button>
            )}
            <Button
              size="sm"
              disabled={disabled || !onSend || !message.trim()}
              onClick={send}
              aria-label="发送"
              className="size-9! shrink-0 rounded-full! border-0! bg-(--od-neutral-n0)! p-0! text-(--od-neutral-n11)!"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M10 17V3M3 10l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Button>
          </div>
        </>
      ) : (
        <Button
          ref={opener}
          disabled={disabled}
          onClick={(e) => {
            const parent = e.currentTarget.parentElement;
            setExpanded(true);
            requestAnimationFrame(() => parent?.querySelector("textarea")?.focus());
          }}
        >
          {message || placeholder}
        </Button>
      )}
    </div>
  );
}
