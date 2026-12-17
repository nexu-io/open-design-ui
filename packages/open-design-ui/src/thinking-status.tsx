import { useEffect, useRef, type ReactNode } from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export interface ThinkingStatusProps {
  children: ReactNode;
  label?: string;
  className?: string;
  defaultOpen?: boolean;
  "data-preview-state"?: PreviewState;
}

export function ThinkingStatus({
  children,
  label = "思考中",
  className,
  defaultOpen = true,
  "data-preview-state": previewState,
}: ThinkingStatusProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const syncScroll = useRef<(() => void) | null>(null);

  useEffect(() => {
    const box = viewport.current;
    const details = box?.closest("details");
    if (!box || !details) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let hovered = box.matches(":hover");
    let focused = box.contains(document.activeElement);
    let frame: number | null = null;
    let lastTime: number | null = null;
    let delay = 800;
    let fraction = 0;

    const canScroll = () =>
      details.open &&
      !hovered &&
      !focused &&
      !reducedMotion.matches &&
      box.clientHeight > 0 &&
      box.scrollHeight - box.clientHeight - box.scrollTop > 1;

    const stop = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      lastTime = null;
    };

    const tick = (time: number) => {
      frame = null;
      if (canScroll()) {
        const elapsed = time - (lastTime ?? time);
        lastTime = time;
        // Keep fractional pixels between frames even on browsers that round scrollTop.
        fraction += Math.max(0, elapsed - delay) * 0.02;
        delay = Math.max(0, delay - elapsed);
        const pixels = Math.floor(fraction);
        if (pixels > 0) {
          box.scrollTop = Math.min(box.scrollHeight - box.clientHeight, box.scrollTop + pixels);
          fraction -= pixels;
        }
      }
      sync();
    };

    const sync = () => {
      if (!canScroll()) stop();
      else if (frame === null) frame = requestAnimationFrame(tick);
    };

    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    const onHover = (e: MouseEvent) => {
      hovered = e.type === "mouseenter";
      sync();
    };
    const onFocus = (e: FocusEvent) => {
      focused =
        e.type === "focusin" || (e.relatedTarget instanceof Node && box.contains(e.relatedTarget));
      sync();
    };
    box.addEventListener("mouseenter", onHover, options);
    box.addEventListener("mouseleave", onHover, options);
    box.addEventListener("focusin", onFocus, options);
    box.addEventListener("focusout", onFocus, options);
    details.addEventListener("toggle", sync, options);
    reducedMotion.addEventListener?.("change", sync, options);
    syncScroll.current = sync;
    return () => {
      syncScroll.current = null;
      listeners.abort();
      stop();
    };
  }, []);

  // Chunks can wake a finished loop but never reset its clock or scroll position.
  useEffect(() => {
    syncScroll.current?.();
  }, [children]);

  return (
    <details
      data-slot="thinking-status"
      data-odui-component="thinking-status"
      open={defaultOpen}
      className={cn("w-full text-step-14 text-text-1", className)}
    >
      <summary
        data-preview-state={previewState}
        className={cn(
          "cursor-pointer rounded-sm text-text-0",
          "hover:bg-hover data-[preview-state=hover]:bg-hover",
          "active:bg-press data-[preview-state=active]:bg-press",
          "focus-visible:outline-2 focus-visible:outline-ring data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-ring"
        )}
      >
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
