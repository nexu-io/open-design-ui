/**
 * Flex — one-dimensional flexbox layout container aligned with Open Design UI's
 * spacing scale (`--od-space-4`, `--od-space-8`, `--od-space-12`,
 * `--od-space-18`, `--od-space-32`).
 *
 * Unlike `Space`, which focuses on uniform spacing and optional dividers,
 * `Flex` exposes full main-axis distribution, cross-axis alignment, wrapping,
 * inline rendering, `flex` shorthand, and semantic element tags.
 */

import {
  forwardRef,
  type CSSProperties,
  type HTMLAttributes,
} from "react";
import { cn } from "./cn.js";

export type FlexDirection = "horizontal" | "vertical";
export type FlexWrap = boolean | "wrap" | "nowrap" | "wrap-reverse";
export type FlexJustify = "start" | "center" | "end" | "between" | "around" | "evenly";
export type FlexAlign = "start" | "center" | "end" | "baseline" | "stretch";
export type FlexGap = "none" | "xs" | "sm" | "md" | "lg" | "xl";
export type FlexGapValue = FlexGap | number;
export type FlexElement = "div" | "section" | "nav" | "ul" | "ol" | "span";

export interface FlexProps extends HTMLAttributes<HTMLElement> {
  /** Shorthand for `direction="vertical"`. Takes precedence over `direction` when defined. */
  vertical?: boolean;
  /** Main-axis layout direction. Defaults to `"horizontal"`. */
  direction?: FlexDirection;
  /** Controls whether children wrap onto multiple lines. */
  wrap?: FlexWrap;
  /** Main-axis alignment (`justify-content`). */
  justify?: FlexJustify;
  /** Cross-axis alignment (`align-items`). */
  align?: FlexAlign;
  /** Spacing between items: a token step, pixel number, or `[column, row]` tuple. */
  gap?: FlexGapValue | readonly [FlexGapValue, FlexGapValue];
  /** Renders as `inline-flex` instead of `flex`. */
  inline?: boolean;
  /** CSS `flex` shorthand applied to the container itself. */
  flex?: string | number;
  /** Semantic HTML container tag. Defaults to `"div"`. */
  as?: FlexElement;
}

/** Named gap steps mapped to Open Design spacing tokens (0 / 4 / 8 / 12 / 18 / 32 px). */
export const flexGaps: Record<FlexGap, string> = {
  none: "gap-0",
  xs: "gap-(--od-space-4)",
  sm: "gap-(--od-space-8)",
  md: "gap-(--od-space-12)",
  lg: "gap-(--od-space-18)",
  xl: "gap-(--od-space-32)",
};

const flexColumnGaps: Record<FlexGap, string> = {
  none: "gap-x-0",
  xs: "gap-x-(--od-space-4)",
  sm: "gap-x-(--od-space-8)",
  md: "gap-x-(--od-space-12)",
  lg: "gap-x-(--od-space-18)",
  xl: "gap-x-(--od-space-32)",
};

const flexRowGaps: Record<FlexGap, string> = {
  none: "gap-y-0",
  xs: "gap-y-(--od-space-4)",
  sm: "gap-y-(--od-space-8)",
  md: "gap-y-(--od-space-12)",
  lg: "gap-y-(--od-space-18)",
  xl: "gap-y-(--od-space-32)",
};

const justifyClasses: Record<FlexJustify, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
  evenly: "justify-evenly",
};

const alignClasses: Record<FlexAlign, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  baseline: "items-baseline",
  stretch: "items-stretch",
};

function isFlexGap(value: unknown): value is FlexGap {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(flexGaps, value);
}

function toSafePx(value: number): string | undefined {
  if (!Number.isFinite(value)) return undefined;
  return `${Math.max(0, value)}px`;
}

function resolveWrapClass(wrap: FlexWrap | undefined): string | undefined {
  if (wrap === undefined) return undefined;
  if (wrap === "wrap-reverse") return "flex-wrap-reverse";
  if (wrap === true || wrap === "wrap") return "flex-wrap";
  if (wrap === false || wrap === "nowrap") return "flex-nowrap";
  return undefined;
}

function resolveGap(gap: FlexProps["gap"]): {
  gapClass?: string;
  gapStyle?: CSSProperties;
} {
  if (gap === undefined) return {};

  if (Array.isArray(gap)) {
    const [columnGap, rowGap] = gap;
    const classes: string[] = [];
    const gapStyle: CSSProperties = {};

    if (typeof columnGap === "number") {
      const px = toSafePx(columnGap);
      if (px !== undefined) gapStyle.columnGap = px;
    } else if (isFlexGap(columnGap)) {
      classes.push(flexColumnGaps[columnGap]);
    }

    if (typeof rowGap === "number") {
      const px = toSafePx(rowGap);
      if (px !== undefined) gapStyle.rowGap = px;
    } else if (isFlexGap(rowGap)) {
      classes.push(flexRowGaps[rowGap]);
    }

    return {
      gapClass: classes.length > 0 ? cn(classes) : undefined,
      gapStyle: Object.keys(gapStyle).length > 0 ? gapStyle : undefined,
    };
  }

  if (typeof gap === "number") {
    const px = toSafePx(gap);
    return px !== undefined ? { gapStyle: { gap: px } } : {};
  }

  if (isFlexGap(gap)) {
    return { gapClass: flexGaps[gap] };
  }

  return {};
}

function resolveFlexStyle(flex: FlexProps["flex"]): string | number | undefined {
  if (typeof flex === "number") {
    return Number.isFinite(flex) ? flex : undefined;
  }
  if (typeof flex === "string") {
    const trimmed = flex.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  return undefined;
}

export const Flex = forwardRef<HTMLElement, FlexProps>(
  (
    {
      vertical,
      direction = "horizontal",
      wrap,
      justify,
      align,
      gap,
      inline = false,
      flex,
      as = "div",
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const resolvedDirection: FlexDirection =
      vertical !== undefined ? (vertical ? "vertical" : "horizontal") : direction;
    const { gapClass, gapStyle } = resolveGap(gap);
    const resolvedFlex = resolveFlexStyle(flex);

    let computedStyle: CSSProperties | undefined;
    if (gapStyle || resolvedFlex !== undefined) {
      computedStyle = {
        ...gapStyle,
        ...(resolvedFlex !== undefined ? { flex: resolvedFlex } : undefined),
      };
    }
    const mergedStyle = computedStyle ? { ...computedStyle, ...style } : style;

    const Component = as;

    return (
      <Component
        ref={ref as never}
        data-direction={resolvedDirection}
        className={cn(
          inline ? "inline-flex" : "flex",
          "min-w-0",
          resolvedDirection === "vertical" ? "flex-col" : "flex-row",
          resolveWrapClass(wrap),
          justify ? justifyClasses[justify] : undefined,
          align ? alignClasses[align] : undefined,
          gapClass,
          className,
        )}
        style={mergedStyle}
        data-slot="flex"
        {...props}
        data-odui-component="flex"
      >
        {children}
      </Component>
    );
  },
);
Flex.displayName = "Flex";
