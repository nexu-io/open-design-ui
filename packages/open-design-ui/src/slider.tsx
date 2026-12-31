/**
 * Slider: `onPreview` fires while the thumb moves and writes nothing durable; `onCommit` (with `onTrack`, once)
 * fires at a boundary. Right-click or Escape aborts a drag via `details.cancel()` and restores the start value.
 * Set `range` to render a dual-thumb range slider with `[start, end]` tuple values.
 */

import { Slider as BaseSlider } from "@base-ui/react/slider";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn.js";
import type { PreviewState } from "./button.js";

interface SliderCommonProps {
  /** Accessible name for the thumb (or base name for range thumbs). */
  label: string;
  /** Optional accessible labels for the start and end thumbs in `range` mode. */
  thumbLabels?: readonly [string, string];
  min: number;
  max: number;
  step?: number;
  /** Called once per commit boundary, for optional interaction telemetry. */
  onTrack?: () => void;
  disabled?: boolean;
  className?: string;
  "data-preview-state"?: PreviewState;
}

export interface SliderSingleProps extends SliderCommonProps {
  range?: false;
  /** The committed value. */
  value: number;
  /** Every intermediate value while dragging or stepping. Not a commit. */
  onPreview?: (next: number) => void;
  /** Called at a commit boundary when the value really changed. */
  onCommit: (next: number) => void;
}

export interface SliderRangeProps extends SliderCommonProps {
  /** Renders a dual-thumb range slider. */
  range: true;
  /** The committed `[start, end]` range tuple. */
  value: readonly [number, number];
  /** Every intermediate range tuple while dragging or stepping. Not a commit. */
  onPreview?: (next: [number, number]) => void;
  /** Called at a commit boundary when the range really changed. */
  onCommit: (next: [number, number]) => void;
}

export type SliderProps = SliderSingleProps | SliderRangeProps;

type SliderInternalValue = number | [number, number];

function toInternal(value: number | readonly [number, number], range: boolean): SliderInternalValue {
  if (typeof value === "number") {
    return range ? [value, value] : value;
  }
  return range ? [value[0], value[1]] : value[0];
}

function normalizeNext(next: number | readonly number[], range: boolean): SliderInternalValue {
  if (typeof next === "number") {
    return range ? [next, next] : next;
  }
  return range ? [next[0] ?? 0, next[1] ?? next[0] ?? 0] : (next[0] ?? 0);
}

function valuesEqual(a: SliderInternalValue, b: SliderInternalValue): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a[0] === b[0] && a[1] === b[1];
  }
  return a === b;
}

export function Slider(props: SliderProps) {
  const {
    label,
    thumbLabels,
    min,
    max,
    step,
    onTrack,
    disabled,
    className,
    "data-preview-state": previewState,
  } = props;
  const isRange = props.range === true;
  const normalizedValue = toInternal(props.value, isRange);
  const valueKey = Array.isArray(normalizedValue)
    ? `${normalizedValue[0]}:${normalizedValue[1]}`
    : String(normalizedValue);

  const [draft, setDraft] = useState<SliderInternalValue>(normalizedValue);
  const draggingRef = useRef(false);
  const abortedRef = useRef(false);
  const dragStartRef = useRef<SliderInternalValue>(normalizedValue);
  const committedRef = useRef<SliderInternalValue>(normalizedValue);
  const valueRef = useRef<SliderInternalValue>(normalizedValue);
  valueRef.current = normalizedValue;

  useEffect(() => {
    if (draggingRef.current) return;
    const synced = valueRef.current;
    committedRef.current = synced;
    setDraft(synced);
  }, [valueKey, isRange]);

  const emitPreview = (next: SliderInternalValue) => {
    if (props.range === true) {
      props.onPreview?.(next as [number, number]);
    } else {
      props.onPreview?.(next as number);
    }
  };

  const commit = (next: SliderInternalValue) => {
    if (valuesEqual(next, committedRef.current)) return;
    committedRef.current = next;
    if (props.range === true) {
      props.onCommit(next as [number, number]);
    } else {
      props.onCommit(next as number);
    }
  };

  const abort = () => {
    if (!draggingRef.current) return;
    abortedRef.current = true;
    const start = dragStartRef.current;
    setDraft(start);
    emitPreview(start);
    commit(start);
  };

  const thumbClasses = cn(
    "size-5 rounded-full transition-transform ease-standard duration-hover",
    disabled
      ? "cursor-not-allowed bg-foreground-disabled"
      : cn(
          "bg-text-0",
          "cursor-grab active:cursor-grabbing active:scale-[1.16] data-[preview-state=active]:cursor-grabbing data-[preview-state=active]:scale-[1.16]",
          "hover:scale-110 data-[preview-state=hover]:scale-110",
          "has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
          "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-ring",
        ),
  );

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
        const resolved = normalizeNext(next, isRange);
        setDraft(resolved);
        emitPreview(resolved);
      }}
      onValueCommitted={(next) => {
        draggingRef.current = false;
        if (abortedRef.current) {
          abortedRef.current = false;
          return;
        }
        commit(normalizeNext(next, isRange));
        onTrack?.();
      }}
      className={cn("flex min-w-0 items-center", className)}
      data-range={isRange ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-preview-state={disabled ? undefined : previewState}
      data-slot="slider"
      data-odui-component="slider"
    >
      <BaseSlider.Control
        data-slider-control="true"
        // h-7 (28px) matches GooRange's control height and exceeds WCAG 2.2 (2.5.8) 24px target.
        className={cn(
          "flex h-7 w-full min-w-0 touch-none select-none items-center",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
        )}
        onPointerDown={() => {
          if (disabled) return;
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
        <BaseSlider.Track className="h-1.5 w-full rounded-full bg-border">
          <BaseSlider.Indicator
            className={cn("rounded-full", disabled ? "bg-foreground-disabled" : "bg-text-0")}
          />
          {isRange ? (
            <>
              <BaseSlider.Thumb
                index={0}
                aria-label={thumbLabels?.[0] ?? `${label} 最小值`}
                className={thumbClasses}
              />
              <BaseSlider.Thumb
                index={1}
                aria-label={thumbLabels?.[1] ?? `${label} 最大值`}
                className={thumbClasses}
              />
            </>
          ) : (
            <BaseSlider.Thumb aria-label={label} className={thumbClasses} />
          )}
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}

export {
  GooSlider,
  GooRange,
  GooSteps,
  GooLiquid,
  type GooSliderProps,
  type GooRangeProps,
  type GooStepsProps,
  type GooLiquidProps,
} from "./goo-slider.js";
