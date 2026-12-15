/**
 * Flex — one-dimensional flexbox layout container aligned with Open Design UI's
 * 11-step spacing scale (`--Spacing` through `--Spacing-11`: 2 / 4 / 6 / 8 / 10
 * / 12 / 18 / 22 / 26 / 32 / 40 px) and semantic gap aliases (`none`, `xs`,
 * `sm`, `md`, `lg`, `xl`).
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
export type FlexNamedGap = "none" | "xs" | "sm" | "md" | "lg" | "xl";
export type FlexSpacingStep =
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "11";
export type FlexGap = FlexNamedGap | FlexSpacingStep;
export type FlexGapValue = FlexGap | number;
export type FlexElement = "div" | "section" | "nav" | "ul" | "ol" | "span";

export interface FlexSpacingStepSpec {
  readonly step: FlexSpacingStep;
  readonly token: string;
  readonly px: number;
}

/** Complete 11-step Open Design spacing scale (`--Spacing` .. `--Spacing-11`). */
export const FLEX_SPACING_STEPS: readonly FlexSpacingStepSpec[] = [
  { step: "1", token: "--Spacing", px: 2 },
  { step: "2", token: "--Spacing-2", px: 4 },
  { step: "3", token: "--Spacing-3", px: 6 },
  { step: "4", token: "--Spacing-4", px: 8 },
  { step: "5", token: "--Spacing-5", px: 10 },
  { step: "6", token: "--Spacing-6", px: 12 },
  { step: "7", token: "--Spacing-7", px: 18 },
  { step: "8", token: "--Spacing-8", px: 22 },
  { step: "9", token: "--Spacing-9", px: 26 },
  { step: "10", token: "--Spacing-10", px: 32 },
  { step: "11", token: "--Spacing-11", px: 40 },
] as const;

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
  /** Spacing between items: a named alias, 11-step token (`"1"`–`"11"`), pixel number, or `[column, row]` tuple. Defaults to `"md"` (`12px` = `--Spacing-6`). */
  gap?: FlexGapValue | readonly [FlexGapValue, FlexGapValue];
  /** Renders as `inline-flex` instead of `flex`. */
  inline?: boolean;
  /** CSS `flex` shorthand applied to the container itself. */
  flex?: string | number;
  /** Semantic HTML container tag. Defaults to `"div"`. */
  as?: FlexElement;
}

/** Named gap aliases and 11-step Open Design spacing tokens mapped to Tailwind utilities. */
export const flexGaps: Record<FlexGap, string> = {
  none: "gap-0",
  xs: "gap-(--od-space-4)",
  sm: "gap-(--od-space-8)",
  md: "gap-(--od-space-12)",
  lg: "gap-(--od-space-18)",
  xl: "gap-(--od-space-32)",
  "1": "gap-(--Spacing)",
  "2": "gap-(--Spacing-2)",
  "3": "gap-(--Spacing-3)",
  "4": "gap-(--Spacing-4)",
  "5": "gap-(--Spacing-5)",
  "6": "gap-(--Spacing-6)",
  "7": "gap-(--Spacing-7)",
  "8": "gap-(--Spacing-8)",
  "9": "gap-(--Spacing-9)",
  "10": "gap-(--Spacing-10)",
  "11": "gap-(--Spacing-11)",
};

const flexColumnGaps: Record<FlexGap, string> = {
  none: "gap-x-0",
  xs: "gap-x-(--od-space-4)",
  sm: "gap-x-(--od-space-8)",
  md: "gap-x-(--od-space-12)",
  lg: "gap-x-(--od-space-18)",
  xl: "gap-x-(--od-space-32)",
  "1": "gap-x-(--Spacing)",
  "2": "gap-x-(--Spacing-2)",
  "3": "gap-x-(--Spacing-3)",
  "4": "gap-x-(--Spacing-4)",
  "5": "gap-x-(--Spacing-5)",
  "6": "gap-x-(--Spacing-6)",
  "7": "gap-x-(--Spacing-7)",
  "8": "gap-x-(--Spacing-8)",
  "9": "gap-x-(--Spacing-9)",
  "10": "gap-x-(--Spacing-10)",
  "11": "gap-x-(--Spacing-11)",
};

const flexRowGaps: Record<FlexGap, string> = {
  none: "gap-y-0",
  xs: "gap-y-(--od-space-4)",
  sm: "gap-y-(--od-space-8)",
  md: "gap-y-(--od-space-12)",
  lg: "gap-y-(--od-space-18)",
  xl: "gap-y-(--od-space-32)",
  "1": "gap-y-(--Spacing)",
  "2": "gap-y-(--Spacing-2)",
  "3": "gap-y-(--Spacing-3)",
  "4": "gap-y-(--Spacing-4)",
  "5": "gap-y-(--Spacing-5)",
  "6": "gap-y-(--Spacing-6)",
  "7": "gap-y-(--Spacing-7)",
  "8": "gap-y-(--Spacing-8)",
  "9": "gap-y-(--Spacing-9)",
  "10": "gap-y-(--Spacing-10)",
  "11": "gap-y-(--Spacing-11)",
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
      gap = "md",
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
