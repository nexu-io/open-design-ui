/**
 * Space — unified flex spacing container aligned with all 11 Open Design
 * spacing scale steps (`--Spacing` through `--Spacing-11`, 2px–40px) plus
 * named aliases (`xs`, `sm`, `md`, `lg`, `xl`), explicit pixel numbers, and
 * `[column, row]` tuples. Defaults to `"md"` (`var(--Spacing-6)`, 12px).
 */

import {
  Children,
  Fragment,
  forwardRef,
  isValidElement,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "./cn.js";

export type SpaceStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
export type SpaceStepToken = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "11";
export type SpaceNamedSize = "xs" | "sm" | "md" | "lg" | "xl";
export type SpaceSize = SpaceNamedSize | SpaceStepToken;
export type SpaceSizeValue = SpaceSize | number;
export type SpaceDirection = "horizontal" | "vertical";
export type SpaceAlign = "start" | "center" | "end" | "baseline" | "stretch";
export type SpaceJustify = "start" | "center" | "end" | "between";

export interface SpaceProps extends HTMLAttributes<HTMLDivElement> {
  /** Spacing between items: a named/step token (`"xs"`–`"xl"` or `"1"`–`"11"`), pixel number, or `[column, row]` tuple. */
  size?: SpaceSizeValue | readonly [SpaceSizeValue, SpaceSizeValue];
  /** Shorthand for selecting one of the 11 Open Design spacing tokens (`1`–`11`) when `size` is omitted. */
  step?: SpaceStep;
  /** Flex layout direction. */
  direction?: SpaceDirection;
  /** Cross-axis alignment. Defaults to `"center"` for horizontal and `"start"` for vertical. */
  align?: SpaceAlign;
  /** Main-axis distribution. */
  justify?: SpaceJustify;
  /** Whether items wrap across multiple lines. */
  wrap?: boolean;
  /** Optional separator element rendered between non-empty children. */
  split?: ReactNode;
}

/** All 11 Open Design spacing steps mapped to `--Spacing` … `--Spacing-11` (2–40 px). */
export const spaceSteps: Record<SpaceStep, string> = {
  1: "gap-(--Spacing)",
  2: "gap-(--Spacing-2)",
  3: "gap-(--Spacing-3)",
  4: "gap-(--Spacing-4)",
  5: "gap-(--Spacing-5)",
  6: "gap-(--Spacing-6)",
  7: "gap-(--Spacing-7)",
  8: "gap-(--Spacing-8)",
  9: "gap-(--Spacing-9)",
  10: "gap-(--Spacing-10)",
  11: "gap-(--Spacing-11)",
};

/** Named and 11-step gap classes mapped to Open Design spacing tokens. */
export const spaceSizes: Record<SpaceSize, string> = {
  xs: "gap-(--Spacing-2)",
  sm: "gap-(--Spacing-4)",
  md: "gap-(--Spacing-6)",
  lg: "gap-(--Spacing-7)",
  xl: "gap-(--Spacing-10)",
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

const spaceColumnSizes: Record<SpaceSize, string> = {
  xs: "gap-x-(--Spacing-2)",
  sm: "gap-x-(--Spacing-4)",
  md: "gap-x-(--Spacing-6)",
  lg: "gap-x-(--Spacing-7)",
  xl: "gap-x-(--Spacing-10)",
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

const spaceRowSizes: Record<SpaceSize, string> = {
  xs: "gap-y-(--Spacing-2)",
  sm: "gap-y-(--Spacing-4)",
  md: "gap-y-(--Spacing-6)",
  lg: "gap-y-(--Spacing-7)",
  xl: "gap-y-(--Spacing-10)",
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

const alignClasses: Record<SpaceAlign, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  baseline: "items-baseline",
  stretch: "items-stretch",
};

const justifyClasses: Record<SpaceJustify, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
};

interface FlattenedChild {
  node: ReactNode;
  key: string;
}

function flattenChildren(children: ReactNode, prefix = ""): FlattenedChild[] {
  const result: FlattenedChild[] = [];
  let index = 0;
  Children.forEach(children, (child) => {
    const slotKey = prefix ? `${prefix}.${index}` : `${index}`;
    index += 1;
    if (child === null || child === undefined || typeof child === "boolean" || child === "") {
      return;
    }
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) {
      const fragmentPrefix = child.key != null ? `${slotKey}:k:${String(child.key)}` : slotKey;
      result.push(...flattenChildren(child.props.children, fragmentPrefix));
      return;
    }
    const key =
      isValidElement(child) && child.key != null
        ? `${slotKey}:k:${String(child.key)}`
        : slotKey;
    result.push({ node: child, key });
  });
  return result;
}

function hasSplit(split: ReactNode): boolean {
  return split !== undefined && split !== null && typeof split !== "boolean" && split !== "";
}

function resolveGap(
  size: SpaceProps["size"],
  step: SpaceStep | undefined,
): {
  gapClass?: string;
  gapStyle?: CSSProperties;
} {
  if (size === undefined && step !== undefined) {
    return { gapClass: spaceSteps[step] };
  }

  const resolved = size ?? "md";
  if (Array.isArray(resolved)) {
    const [columnGap, rowGap] = resolved;
    const classes: string[] = [];
    const gapStyle: CSSProperties = {};

    if (typeof columnGap === "number") gapStyle.columnGap = `${columnGap}px`;
    else classes.push(spaceColumnSizes[columnGap as SpaceSize]);

    if (typeof rowGap === "number") gapStyle.rowGap = `${rowGap}px`;
    else classes.push(spaceRowSizes[rowGap as SpaceSize]);

    return {
      gapClass: classes.length > 0 ? cn(classes) : undefined,
      gapStyle: Object.keys(gapStyle).length > 0 ? gapStyle : undefined,
    };
  }

  if (typeof resolved === "number") {
    return { gapStyle: { gap: `${resolved}px` } };
  }

  return { gapClass: spaceSizes[resolved as SpaceSize] };
}

export const Space = forwardRef<HTMLDivElement, SpaceProps>(
  (
    {
      size,
      step,
      direction = "horizontal",
      align,
      justify,
      wrap = false,
      split,
      children,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const resolvedAlign: SpaceAlign = align ?? (direction === "vertical" ? "start" : "center");
    const { gapClass, gapStyle } = resolveGap(size, step);
    const mergedStyle = gapStyle ? { ...gapStyle, ...style } : style;

    let content: ReactNode = children;
    if (hasSplit(split)) {
      const items = flattenChildren(children);
      content = items.map(({ node, key }, index) => (
        <Fragment key={key}>
          {index > 0 ? (
            <span
              data-slot="space-split"
              className={cn(
                "shrink-0",
                direction === "vertical" ? "self-stretch" : "inline-flex items-center",
              )}
            >
              {split}
            </span>
          ) : null}
          {node}
        </Fragment>
      ));
    }

    return (
      <div
        ref={ref}
        data-direction={direction}
        className={cn(
          "flex min-w-0",
          direction === "vertical" ? "flex-col" : "flex-row",
          alignClasses[resolvedAlign],
          justify ? justifyClasses[justify] : undefined,
          wrap ? "flex-wrap" : undefined,
          gapClass,
          className,
        )}
        style={mergedStyle}
        data-slot="space"
        {...props}
        data-odui-component="space"
      >
        {content}
      </div>
    );
  },
);
Space.displayName = "Space";
