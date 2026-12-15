/**
 * Divider — horizontal or vertical semantic hairline wearing Open Design UI's
 * border and spacing tokens.
 *
 * Defaults to Open Design v33's `"subtle"` hairline (`--od-border-subtle`),
 * 16px (`gap-4`) labeled divider spacing with foreground text (`text-text-0`),
 * and 18px (`--Spacing-7`) vertical rule height. Supports solid and dashed
 * styles via `variant="dashed"` or the `dashed` shorthand.
 */

import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "./cn.js";

export type DividerOrientation = "horizontal" | "vertical";
export type DividerVariant = "solid" | "dashed";
export type DividerHairline = "faint" | "subtle" | "default" | "strong";
export type DividerTitlePlacement = "start" | "center" | "end";

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  /** Axis of the divider line. */
  orientation?: DividerOrientation;
  /** Line style: solid or dashed. */
  variant?: DividerVariant;
  /** Convenience shorthand for `variant="dashed"`. */
  dashed?: boolean;
  /** Hairline border token strength. Defaults to `"subtle"` (`--od-border-subtle`). */
  hairline?: DividerHairline;
  /** Position of optional label text on a horizontal divider. */
  titlePlacement?: DividerTitlePlacement;
  /** Optional inline label rendered inside a horizontal divider. */
  children?: ReactNode;
}

/** Border color classes mapped directly to Open Design UI's four hairline roles. */
export const dividerHairlines: Record<DividerHairline, string> = {
  faint: "border-border-faint",
  subtle: "border-(--od-border-subtle)",
  default: "border-border",
  strong: "border-border-strong",
};

const dividerVariants: Record<DividerVariant, string> = {
  solid: "border-solid",
  dashed: "border-dashed",
};

const placementSegments: Record<DividerTitlePlacement, readonly [string, string]> = {
  start: ["w-6 shrink-0", "flex-1 min-w-0"],
  center: ["flex-1 min-w-0", "flex-1 min-w-0"],
  end: ["flex-1 min-w-0", "w-6 shrink-0"],
};

function hasVisibleLabel(children: ReactNode): boolean {
  return (
    children !== undefined &&
    children !== null &&
    typeof children !== "boolean" &&
    children !== ""
  );
}

export const Divider = forwardRef<HTMLDivElement, DividerProps>(
  (
    {
      orientation = "horizontal",
      variant = "solid",
      dashed = false,
      hairline = "subtle",
      titlePlacement = "center",
      children,
      className,
      ...props
    },
    ref,
  ) => {
    const resolvedVariant: DividerVariant = dashed ? "dashed" : variant;
    const lineStyle = dividerVariants[resolvedVariant];
    const hairlineClass = dividerHairlines[hairline];

    if (orientation === "vertical") {
      return (
        <div
          ref={ref}
          role="separator"
          aria-orientation="vertical"
          data-orientation="vertical"
          data-variant={resolvedVariant}
          className={cn(
            "inline-block h-(--Spacing-7) shrink-0 align-middle border-s",
            lineStyle,
            hairlineClass,
            className,
          )}
          data-slot="divider"
          {...props}
          data-odui-component="divider"
        />
      );
    }

    if (hasVisibleLabel(children)) {
      const [startSegment, endSegment] = placementSegments[titlePlacement];
      return (
        <div
          ref={ref}
          role="separator"
          aria-orientation="horizontal"
          data-orientation="horizontal"
          data-variant={resolvedVariant}
          data-title-placement={titlePlacement}
          className={cn(
            "flex w-full items-center gap-4 text-center font-sans text-step-14 text-text-0",
            className,
          )}
          data-slot="divider"
          {...props}
          data-odui-component="divider"
        >
          <span
            aria-hidden="true"
            data-slot="divider-line"
            className={cn("border-t", lineStyle, hairlineClass, startSegment)}
          />
          <span data-slot="divider-label" className="shrink-0 text-center">
            {children}
          </span>
          <span
            aria-hidden="true"
            data-slot="divider-line"
            className={cn("border-t", lineStyle, hairlineClass, endSegment)}
          />
        </div>
      );
    }

    return (
      <div
        ref={ref}
        role="separator"
        aria-orientation="horizontal"
        data-orientation="horizontal"
        data-variant={resolvedVariant}
        className={cn("w-full border-t", lineStyle, hairlineClass, className)}
        data-slot="divider"
        {...props}
        data-odui-component="divider"
      />
    );
  },
);
Divider.displayName = "Divider";
