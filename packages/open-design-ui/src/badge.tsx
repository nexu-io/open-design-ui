/**
 * Badge — displays a numeric count or status dot, either anchored to the
 * top-right corner of a wrapped child element or rendered standalone.
 *
 * Defaults follow Open Design v33: numeric counts render inverted
 * (`--od-action` / `--od-on-action`) in a 22x24px pill, while dot indicators
 * render a 12px red (`--Error`) dot. Anchored badges carry a 2px page-colored
 * cutout border offset by `(35%, -40%)`.
 */

import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "./cn.js";

export type BadgeVariant =
  | "inverted"
  | "danger"
  | "brand"
  | "success"
  | "warning"
  | "info"
  | "neutral";
export type BadgeSize = "sm" | "md";

export const badgeVariants: Record<BadgeVariant, string> = {
  inverted: "bg-(--od-action) text-(--od-on-action)",
  danger: "bg-danger text-on-danger",
  brand: "bg-(--od-brand) text-(--od-on-brand)",
  success: "bg-success text-(--od-on-action)",
  warning: "bg-warning-ink text-(--od-on-action)",
  info: "bg-info text-(--od-on-action)",
  neutral: "bg-(--od-action) text-(--od-on-action)",
};

export const badgeSizes: Record<BadgeSize, string> = {
  sm: "min-w-4 h-4 px-1 text-step-10",
  md: "min-w-[22px] h-6 px-[5px] py-px text-step-12",
};

const badgeDotSizes: Record<BadgeSize, string> = {
  sm: "size-2",
  md: "size-3",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Numeric count to display. Hidden when `<= 0` unless `showZero` is true. */
  count?: number;
  /** Threshold above which `count` displays as `${overflowCount}+`. */
  overflowCount?: number;
  /** Keeps the badge visible when `count` is `0`. */
  showZero?: boolean;
  /** Renders a compact status dot instead of a count pill. */
  dot?: boolean;
  /** Semantic color variant. Defaults to `"danger"` for dots and `"inverted"` for counts. */
  variant?: BadgeVariant;
  /** Indicator size. */
  size?: BadgeSize;
  /** Accessible status text announced by assistive technologies. */
  label?: string;
  /** Optional class override applied directly to the floating indicator when wrapping `children`. */
  badgeClassName?: string;
  /** Wrapped target element. Omit to render the badge standalone. */
  children?: ReactNode;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      count,
      overflowCount = 99,
      showZero = false,
      dot = false,
      variant,
      size = "md",
      label,
      badgeClassName,
      children,
      className,
      role,
      "aria-label": ariaLabel,
      "aria-hidden": ariaHidden,
      ...props
    },
    ref,
  ) => {
    const resolvedVariant: BadgeVariant = variant ?? (dot ? "danger" : "inverted");
    const normalizedCount =
      count !== undefined && Number.isFinite(count) ? Math.trunc(count) : undefined;
    const safeOverflowCount = Number.isFinite(overflowCount) ? Math.trunc(overflowCount) : 99;
    const isZeroOrLess = normalizedCount !== undefined && normalizedCount <= 0;
    const showIndicator = dot
      ? normalizedCount === undefined || !isZeroOrLess || showZero
      : normalizedCount !== undefined && (!isZeroOrLess || showZero);

    const displayCount =
      normalizedCount === undefined
        ? null
        : normalizedCount > safeOverflowCount
          ? `${safeOverflowCount}+`
          : String(Math.max(0, normalizedCount));

    const variantClass =
      dot && resolvedVariant === "danger" ? "bg-(--Error)" : badgeVariants[resolvedVariant];

    const indicatorBase = cn(
      "font-sans inline-flex items-center justify-center rounded-full font-medium whitespace-nowrap select-none tabular-nums",
      variantClass,
      dot ? badgeDotSizes[size] : badgeSizes[size],
      "leading-none",
    );

    const hasChildren =
      children !== undefined && children !== null && typeof children !== "boolean";

    const accessibleLabel = ariaLabel ?? label;

    if (!hasChildren) {
      if (!showIndicator) return null;

      return (
        <span
          ref={ref}
          role={role ?? (accessibleLabel ? "status" : undefined)}
          aria-label={accessibleLabel}
          aria-hidden={ariaHidden ?? (!accessibleLabel && dot ? true : undefined)}
          data-slot="badge"
          data-variant={resolvedVariant}
          data-dot={dot ? "true" : undefined}
          className={cn(indicatorBase, badgeClassName, className)}
          {...props}
          data-odui-component="badge"
        >
          {dot ? null : accessibleLabel ? <span aria-hidden="true">{displayCount}</span> : displayCount}
        </span>
      );
    }

    const indicatorLabel = role ? label : accessibleLabel;

    return (
      <span
        ref={ref}
        role={role}
        aria-label={role ? ariaLabel : undefined}
        aria-hidden={ariaHidden}
        data-slot="badge"
        className={cn("font-sans relative inline-flex shrink-0 align-middle", className)}
        {...props}
        data-odui-component="badge"
      >
        {children}
        {showIndicator ? (
          <span
            data-slot="badge-indicator"
            data-variant={resolvedVariant}
            data-dot={dot ? "true" : undefined}
            role={indicatorLabel ? "status" : undefined}
            aria-label={indicatorLabel}
            aria-hidden={!indicatorLabel && dot ? true : undefined}
            className={cn(
              indicatorBase,
              "pointer-events-none absolute top-0 right-0 translate-x-[35%] -translate-y-[40%] border-2 border-bg-0",
              badgeClassName,
            )}
          >
            {dot ? null : indicatorLabel ? <span aria-hidden="true">{displayCount}</span> : displayCount}
          </span>
        ) : null}
      </span>
    );
  },
);
Badge.displayName = "Badge";
