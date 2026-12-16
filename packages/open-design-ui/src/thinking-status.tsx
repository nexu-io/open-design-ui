import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "./cn.js";
export interface ThinkingStatusProps {
  children: ReactNode;
  label?: string;
  className?: string;
  defaultOpen?: boolean;
}
export function ThinkingStatus({
  children,
  label = "思考中",
  className,
  defaultOpen = true,
}: ThinkingStatusProps) {
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = viewport.current;
    if (!box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let start = 0;
    function tick(time: number) {
      if (!box) return;
      if (!start) start = time;
      if (!box.matches(":hover,:focus-within"))
        box.scrollTop = Math.min(
          box.scrollHeight - box.clientHeight,
          Math.max(0, time - start - 800) * 0.02
        );
      if (box.scrollTop + box.clientHeight < box.scrollHeight - 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [children]);
  return (
    <details
      data-slot="thinking-status"
      data-odui-component="thinking-status"
      open={defaultOpen}
      className={cn("w-full text-step-14 text-text-1", className)}
    >
      <summary className="cursor-pointer text-text-0 focus-visible:outline-ring data-[preview-state=focus]:outline-ring">
        <span role="status" className="motion-safe:animate-pulse">
          {label} <span aria-hidden>•••</span>
        </span>
      </summary>
      <div
        ref={viewport}
        tabIndex={0}
        className="mt-3 max-h-20 overflow-auto whitespace-pre-line leading-6"
      >
        {children}
      </div>
    </details>
  );
}
