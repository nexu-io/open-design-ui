import { forwardRef, useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export interface ThinkingStatusProps {
  children: ReactNode;
  label?: string;
  duration?: string;
  status?: "thinking" | "done";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  "data-preview-state"?: PreviewState;
}

export const ThinkingStatus = forwardRef<HTMLDivElement, ThinkingStatusProps>(
  function ThinkingStatus(
    {
      children,
      label = "思考中",
      duration,
      status = "thinking",
      open: controlledOpen,
      defaultOpen = true,
      onOpenChange,
      className,
      "data-preview-state": previewState,
    },
    ref
  ) {
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const open = controlledOpen ?? uncontrolledOpen;
    const panelId = useId();
    const viewport = useRef<HTMLDivElement>(null);
    const startTimeRef = useRef<number | null>(null);
    const frameRef = useRef<number>(0);

    function toggle() {
      const next = !open;
      if (controlledOpen === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    }

    // Preserve streaming scroll progress across incremental children updates without resetting to 0.
    useEffect(() => {
      const box = viewport.current;
      if (!open || !box || status !== "thinking") return;
      if (
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      const maxScroll = Math.max(0, box.scrollHeight - box.clientHeight);
      if (maxScroll <= 1 || box.scrollTop >= maxScroll - 1) return;

      cancelAnimationFrame(frameRef.current);

      function tick(time: number) {
        const el = viewport.current;
        if (!el) return;
        if (startTimeRef.current === null) startTimeRef.current = time;
        const limit = Math.max(0, el.scrollHeight - el.clientHeight);
        if (!el.matches(":hover,:focus-within")) {
          const target = Math.min(limit, Math.max(0, time - startTimeRef.current - 800) * 0.02);
          if (target > el.scrollTop) el.scrollTop = target;
        }
        if (el.scrollTop < limit - 1) {
          frameRef.current = requestAnimationFrame(tick);
        }
      }

      frameRef.current = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frameRef.current);
    }, [children, open, status]);

    return (
      <div
        ref={ref}
        data-slot="thinking-status"
        data-odui-component="thinking-status"
        data-status={status}
        data-open={open ? "true" : "false"}
        data-preview-state={previewState}
        className={cn(
          "w-full rounded-xl border border-(--od-border-subtle) bg-raised font-sans text-step-14 text-text-1",
          className
        )}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          data-slot="thinking-status-trigger"
          data-preview-state={previewState}
          onClick={toggle}
          className={cn(
            "flex w-full items-center justify-between gap-2 rounded-xl border-0 bg-transparent px-3.5 py-2.5 text-left font-sans text-step-13 font-medium text-text-0 cursor-pointer",
            "transition-colors ease-out-quint duration-press",
            "hover:bg-hover data-[preview-state=hover]:bg-hover",
            "active:bg-(--od-component-active) data-[preview-state=active]:bg-(--od-component-active)",
            "focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2 data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-ring data-[preview-state=focus]:-outline-offset-2"
          )}
        >
          <span role="status" className="inline-flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className={cn(
                "size-2 shrink-0 rounded-full",
                status === "thinking"
                  ? "bg-info motion-safe:animate-pulse"
                  : "bg-success"
              )}
            />
            <span className={cn("truncate", status === "thinking" && "motion-safe:animate-pulse")}>
              {label}
            </span>
            {duration && (
              <span className="shrink-0 font-normal text-text-muted tabular-nums">{duration}</span>
            )}
          </span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0 text-text-2 transition-transform ease-out-quint duration-press",
              open && "rotate-180"
            )}
          >
            <path d="M12 13.1714L16.9497 8.22168L18.3639 9.63589L12 15.9999L5.63599 9.63589L7.0502 8.22168L12 13.1714Z" />
          </svg>
        </button>
        {open && (
          <div
            id={panelId}
            ref={viewport}
            tabIndex={0}
            data-slot="thinking-status-content"
            className="max-h-28 overflow-auto border-t border-(--od-border-subtle) px-3.5 py-2.5 text-step-13 leading-6 whitespace-pre-line text-text-1 outline-hidden focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2"
          >
            {children}
          </div>
        )}
      </div>
    );
  }
);
ThinkingStatus.displayName = "ThinkingStatus";
