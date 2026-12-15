/**
 * Space — unified flex spacing container aligned with the Open Design spacing
 * scale (`--od-space-4`, `--od-space-8`, `--od-space-12`, `--od-space-18`,
 * `--od-space-32`).
 *
 * Accepts named size steps, explicit pixel numbers, or `[column, row]` tuples,
 * plus an optional `split` separator rendered only between non-empty children.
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

export type SpaceSize = "xs" | "sm" | "md" | "lg" | "xl";
export type SpaceSizeValue = SpaceSize | number;
export type SpaceDirection = "horizontal" | "vertical";
export type SpaceAlign = "start" | "center" | "end" | "baseline" | "stretch";
export type SpaceJustify = "start" | "center" | "end" | "between";

export interface SpaceProps extends HTMLAttributes<HTMLDivElement> {
  /** Spacing between items: a token step, pixel number, or `[column, row]` tuple. */
  size?: SpaceSizeValue | readonly [SpaceSizeValue, SpaceSizeValue];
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

/** Named gap steps mapped to Open Design spacing tokens (4 / 8 / 12 / 18 / 32 px). */
export const spaceSizes: Record<SpaceSize, string> = {
  xs: "gap-(--od-space-4)",
  sm: "gap-(--od-space-8)",
  md: "gap-(--od-space-12)",
  lg: "gap-(--od-space-18)",
  xl: "gap-(--od-space-32)",
};

const spaceColumnSizes: Record<SpaceSize, string> = {
  xs: "gap-x-(--od-space-4)",
  sm: "gap-x-(--od-space-8)",
  md: "gap-x-(--od-space-12)",
  lg: "gap-x-(--od-space-18)",
  xl: "gap-x-(--od-space-32)",
};

const spaceRowSizes: Record<SpaceSize, string> = {
  xs: "gap-y-(--od-space-4)",
  sm: "gap-y-(--od-space-8)",
  md: "gap-y-(--od-space-12)",
  lg: "gap-y-(--od-space-18)",
  xl: "gap-y-(--od-space-32)",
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

function resolveGap(size: SpaceProps["size"]): {
  gapClass?: string;
  gapStyle?: CSSProperties;
} {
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
      size = "md",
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
    const { gapClass, gapStyle } = resolveGap(size);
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
