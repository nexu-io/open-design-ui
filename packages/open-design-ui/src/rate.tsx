/**
 * Rate — star rating control built with Open Design UI semantic tokens.
 *
 * Supports controlled and uncontrolled usage, hover previews, half-star steps,
 * click-to-clear, custom characters, keyboard navigation, disabled/read-only
 * display, and `data-preview-state` parity for visual inspection.
 */

import {
  forwardRef,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export type RateSize = "sm" | "md" | "lg";

export interface RateLabels {
  /** Accessible group name (default `"评分"`). */
  group?: string;
  /** Accessible label formatter for each star (default `(v) => \`${v} 星\``). */
  star?: (value: number, count: number) => string;
}

export interface RateProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Number of stars rendered (default `5`). */
  count?: number;
  /** Controlled rating value (`0` to `count`). */
  value?: number;
  /** Initial uncontrolled rating value (default `0`). */
  defaultValue?: number;
  /** Enable half-star precision (default `false`). */
  allowHalf?: boolean;
  /** Clicking the currently selected value clears it back to `0` (default `true`). */
  allowClear?: boolean;
  /** Read-only / non-interactive rating display (default `false`). */
  disabled?: boolean;
  /** Star icon dimensions: `sm` (16px), `md` (24px, default), `lg` (32px). */
  size?: RateSize;
  /** Custom icon or character rendered inside each rating slot. */
  character?: ReactNode;
  /** Optional description per star used as `title` and accessible label. */
  tooltips?: readonly string[];
  /** Fired when the committed rating changes. */
  onChange?: (value: number) => void;
  /** Fired when the hovered preview rating changes (`0` on pointer leave). */
  onHoverChange?: (value: number) => void;
  /** Optional localized accessible labels. */
  labels?: RateLabels;
  "data-preview-state"?: PreviewState;
}

export const rateSizes: Record<RateSize, string> = {
  sm: "size-4",
  md: "size-6",
  lg: "size-8",
};

const rateStarButton = cn(
  "relative inline-flex shrink-0 items-center justify-center rounded-sm border-0 bg-transparent p-0.5 select-none cursor-pointer outline-hidden",
  "transition-transform ease-out-quint duration-press",
  "enabled:hover:scale-110 data-[preview-state=hover]:scale-110",
  "enabled:active:scale-95 data-[preview-state=active]:scale-95",
  "disabled:cursor-not-allowed",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-ring",
);

function StarGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="block size-full">
      <path d="M11.12 2.42a1 1 0 0 1 1.76 0l2.38 4.82a1 1 0 0 0 .75.55l5.32.77a1 1 0 0 1 .55 1.71l-3.85 3.75a1 1 0 0 0-.29.89l.91 5.3a1 1 0 0 1-1.45 1.05l-4.76-2.5a1 1 0 0 0-.88 0l-4.76 2.5a1 1 0 0 1-1.45-1.05l.91-5.3a1 1 0 0 0-.29-.89L2.12 10.27a1 1 0 0 1 .55-1.71l5.32-.77a1 1 0 0 0 .75-.55l2.38-4.82Z" />
    </svg>
  );
}

function clampRating(raw: number, count: number, allowHalf: boolean): number {
  if (!Number.isFinite(raw)) return 0;
  const clamped = Math.min(Math.max(raw, 0), count);
  return allowHalf ? Math.round(clamped * 2) / 2 : Math.round(clamped);
}

function resolvePointerValue(
  event: MouseEvent<HTMLButtonElement>,
  starIndex: number,
  allowHalf: boolean,
): number {
  if (!allowHalf) return starIndex;
  const rect = event.currentTarget.getBoundingClientRect();
  if (rect.width > 0 && event.clientX - rect.left < rect.width / 2) {
    return starIndex - 0.5;
  }
  return starIndex;
}

export const Rate = forwardRef<HTMLDivElement, RateProps>(
  (
    {
      count: rawCount = 5,
      value,
      defaultValue = 0,
      allowHalf = false,
      allowClear = true,
      disabled = false,
      size = "md",
      character,
      tooltips,
      onChange,
      onHoverChange,
      labels,
      className,
      onMouseLeave,
      "aria-label": ariaLabel,
      "data-preview-state": preview,
      ...props
    },
    ref,
  ) => {
    const count = Math.max(1, Math.floor(rawCount));
    const isControlled = value !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = useState(() =>
      clampRating(defaultValue, count, allowHalf),
    );
    const [hoverValue, setHoverValue] = useState<number | null>(null);
    const starRefs = useRef<Array<HTMLButtonElement | null>>([]);

    const committed = clampRating(isControlled ? value : uncontrolledValue, count, allowHalf);
    const displayValue = hoverValue ?? committed;
    const step = allowHalf ? 0.5 : 1;
    const activeTabIndex = committed > 0 ? Math.min(count, Math.ceil(committed)) - 1 : 0;
    const glyph = character ?? <StarGlyph />;
    const groupLabel = ariaLabel ?? labels?.group ?? "评分";

    function commit(nextRaw: number) {
      if (disabled) return;
      const next = clampRating(nextRaw, count, allowHalf);
      if (!isControlled) setUncontrolledValue(next);
      if (next !== committed) onChange?.(next);
    }

    function updateHover(next: number | null) {
      if (disabled) return;
      setHoverValue((prev) => {
        if (prev === next) return prev;
        onHoverChange?.(next ?? 0);
        return next;
      });
    }

    function handleStarClick(event: MouseEvent<HTMLButtonElement>, starIndex: number) {
      if (disabled) return;
      const target =
        event.detail > 0 ? resolvePointerValue(event, starIndex, allowHalf) : starIndex;
      const next = allowClear && target === committed ? 0 : target;
      commit(next);
    }

    function handleStarKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
      if (disabled) return;
      let next: number | null = null;
      if (event.key === "ArrowRight" || event.key === "ArrowUp") {
        next = Math.min(count, committed + step);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
        const min = allowClear ? 0 : step;
        next = Math.max(min, committed - step);
      } else if (event.key === "Home") {
        next = allowClear ? 0 : step;
      } else if (event.key === "End") {
        next = count;
      } else {
        return;
      }
      event.preventDefault();
      commit(next);
      const focusIndex = next > 0 ? Math.min(count, Math.ceil(next)) - 1 : 0;
      starRefs.current[focusIndex]?.focus();
    }

    return (
      <div
        {...props}
        ref={ref}
        role="radiogroup"
        aria-label={groupLabel}
        aria-disabled={disabled || undefined}
        data-slot="rate"
        data-odui-component="rate"
        data-size={size}
        data-disabled={disabled ? "true" : undefined}
        data-preview-state={disabled ? undefined : preview}
        className={cn("inline-flex items-center gap-2 font-sans", className)}
        onMouseLeave={(event) => {
          updateHover(null);
          onMouseLeave?.(event);
        }}
      >
        {Array.from({ length: count }, (_, index) => {
          const starIndex = index + 1;
          const full = displayValue >= starIndex;
          const half = !full && allowHalf && displayValue >= starIndex - 0.5;
          const checked = committed > 0 && Math.ceil(committed) === starIndex;
          const starLabel =
            tooltips?.[index] ?? labels?.star?.(starIndex, count) ?? `${starIndex} 星`;

          return (
            <button
              key={starIndex}
              ref={(node) => {
                starRefs.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={starLabel}
              title={tooltips?.[index]}
              disabled={disabled}
              tabIndex={disabled ? -1 : index === activeTabIndex ? 0 : -1}
              data-slot="rate-star"
              data-state={full ? "full" : half ? "half" : "empty"}
              data-preview-state={disabled ? undefined : preview}
              className={rateStarButton}
              onMouseMove={(event) =>
                updateHover(resolvePointerValue(event, starIndex, allowHalf))
              }
              onClick={(event) => handleStarClick(event, starIndex)}
              onKeyDown={handleStarKeyDown}
            >
              <span
                aria-hidden="true"
                className={cn("relative inline-flex items-center justify-center", rateSizes[size])}
              >
                <span
                  className={cn(
                    "inline-flex size-full items-center justify-center transition-colors ease-out-quint duration-hover",
                    full ? "text-amber-400" : "text-border",
                  )}
                >
                  {glyph}
                </span>
                {half ? (
                  <span className="pointer-events-none absolute inset-y-0 left-0 w-1/2 overflow-hidden text-amber-400">
                    <span
                      className={cn("inline-flex items-center justify-center", rateSizes[size])}
                    >
                      {glyph}
                    </span>
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    );
  },
);
Rate.displayName = "Rate";
