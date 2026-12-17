/**
 * Slider: `onPreview` fires while the thumb moves and writes nothing durable; `onCommit` (with `onTrack`, once)
 * fires at a boundary. Right-click or Escape aborts a drag via `details.cancel()` and restores the start value.
 */

import { Slider as BaseSlider } from "@base-ui/react/slider";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn.js";
import type { PreviewState } from "./button.js";

export interface SliderProps {
  /** Accessible name for the thumb. */
  label: string;
  /** The committed value. */
  value: number;
  min: number;
  max: number;
  step?: number;
  /** Every intermediate value while dragging or stepping. Not a commit. */
  onPreview?: (next: number) => void;
  /** Called at a commit boundary when the value really changed. */
  onCommit: (next: number) => void;
  /** Called once per commit boundary, for optional interaction telemetry. */
  onTrack?: () => void;
  disabled?: boolean;
  className?: string;
  "data-preview-state"?: PreviewState;
}

const first = (next: number | number[]): number => (Array.isArray(next) ? next[0] : next);

export function Slider({
  label,
  value,
  min,
  max,
  step,
  onPreview,
  onCommit,
  onTrack,
  disabled,
  className,
  "data-preview-state": previewState,
}: SliderProps) {
  const [draft, setDraft] = useState(value);
  const draggingRef = useRef(false);
  const abortedRef = useRef(false);
  const dragStartRef = useRef(value);
  const committedRef = useRef(value);
  const valueRef = useRef(value);
  valueRef.current = value;

  useEffect(() => {
    if (draggingRef.current) return;
    committedRef.current = value;
    setDraft(value);
  }, [value]);

  const commit = (next: number) => {
    if (next === committedRef.current) return;
    committedRef.current = next;
    onCommit(next);
  };

  const abort = () => {
    if (!draggingRef.current) return;
    abortedRef.current = true;
    const start = dragStartRef.current;
    setDraft(start);
    onPreview?.(start);
    commit(start);
  };

  return (
    <BaseSlider.Root
      value={draft}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      onValueChange={(next, details) => {
        if (abortedRef.current) {
          details.cancel();
          return;
        }
        const n = first(next);
        setDraft(n);
        onPreview?.(n);
      }}
      onValueCommitted={(next) => {
        draggingRef.current = false;
        if (abortedRef.current) {
          abortedRef.current = false;
          return;
        }
        commit(first(next));
        onTrack?.();
      }}
      className={cn("flex min-w-0 items-center", className)}
      data-preview-state={previewState}
      data-slot="slider"
      data-odui-component="slider"
    >
      <BaseSlider.Control
        data-slider-control="true"
        // h-6 is the 24x24 WCAG 2.2 (2.5.8) target: the visible track stays
        // 2px while the pointer box grows.
        className="flex h-6 w-full min-w-0 touch-none select-none items-center"
        onPointerDown={() => {
          draggingRef.current = true;
          abortedRef.current = false;
          dragStartRef.current = valueRef.current;
        }}
        onContextMenu={(event) => {
          if (!draggingRef.current) return;
          event.preventDefault();
          abort();
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !draggingRef.current) return;
          event.preventDefault();
          abort();
        }}
      >
        <BaseSlider.Track className="h-0.5 w-full rounded-full bg-hover">
          <BaseSlider.Indicator className="rounded-full bg-text-5" />
          <BaseSlider.Thumb
            aria-label={label}
            className={cn(
              "size-2.5 rounded-full bg-text-0 ring-2 ring-outline-border",
              "cursor-grab active:cursor-grabbing data-[preview-state=active]:cursor-grabbing",
              "hover:scale-110 data-[preview-state=hover]:scale-110",
              "transition-transform ease-standard duration-hover",
              "has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
              "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-accent",
            )}
          />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}
