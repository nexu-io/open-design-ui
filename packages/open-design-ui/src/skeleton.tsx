/**
 * Skeleton — loading placeholder rows and optional media block built with
 * Open Design UI semantic skeleton tokens and reduced-motion-safe animation.
 */

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "./cn.js";

export type SkeletonWidth = number | string;
export type SkeletonBlockShape = "rect" | "circle" | "pill";
export type SkeletonImageShape = "circle" | "square";
export type SkeletonImageSize = "small" | "default" | "large";
export type SkeletonImagePosition = "left" | "right";

export interface SkeletonTextProps {
  /** Number of horizontal placeholder lines. Defaults to `3`. */
  rows?: number;
  /** Explicit width for the last line or per-line widths (`number` in px or CSS length). */
  width?: SkeletonWidth | readonly SkeletonWidth[];
  className?: string;
}

export interface SkeletonImageProps {
  /** Placeholder geometry. Defaults to `"square"`. */
  shape?: SkeletonImageShape;
  /** Placeholder dimensions: `36px` (`small`), `48px` (`default`), or `60px` (`large`). */
  size?: SkeletonImageSize;
  /** Placement relative to text rows. Defaults to `"left"`. */
  position?: SkeletonImagePosition;
  className?: string;
}

export interface SkeletonBlockProps extends ComponentPropsWithoutRef<"div"> {
  /** Explicit block width (`number` in px or CSS length). */
  width?: SkeletonWidth;
  /** Explicit block height (`number` in px or CSS length). */
  height?: SkeletonWidth;
  /** Block corner geometry: `"rect"` (default), `"circle"`, or `"pill"`. */
  shape?: SkeletonBlockShape;
  /** Enables reduced-motion-safe continuous shimmer sweep. Defaults to `true`. */
  animation?: boolean;
}

export interface SkeletonProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** When `true` (default), renders placeholder blocks instead of `children`. */
  loading?: boolean;
  /** Enables reduced-motion-safe continuous shimmer sweep on placeholder blocks. Defaults to `true`. */
  animation?: boolean;
  /** Show text placeholder rows (`true` by default: 3 rows with last row at `60%`). */
  text?: boolean | SkeletonTextProps;
  /** Show an optional avatar/media placeholder block alongside text rows. */
  image?: boolean | SkeletonImageProps;
  /** Accessible status label announced while loading. Defaults to `"加载中"`. */
  label?: string;
  children?: ReactNode;
}

const imageSizeClasses: Record<SkeletonImageSize, string> = {
  small: "size-9",
  default: "size-12",
  large: "size-15",
};

function normalizeWidth(value: SkeletonWidth | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === "number" ? `${value}px` : value;
}

function resolveRowWidths(rows: number, width?: SkeletonWidth | readonly SkeletonWidth[]): string[] {
  const count = Math.max(0, Math.trunc(rows));
  return Array.from({ length: count }, (_, index) => {
    const last = index === count - 1;
    const explicit = typeof width === "object" ? width[index] : last ? width : undefined;
    return normalizeWidth(explicit) ?? (last && count > 1 ? "60%" : "100%");
  });
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  (
    {
      loading = true,
      animation = true,
      text = true,
      image = false,
      label = "加载中",
      className,
      children,
      ...props
    },
    ref,
  ) => {
    if (!loading) {
      return <>{children}</>;
    }

    const textConfig: SkeletonTextProps | null =
      text === false ? null : typeof text === "object" ? text : {};
    const imageConfig: SkeletonImageProps | null =
      image === false ? null : typeof image === "object" ? image : {};

    const rows = textConfig?.rows ?? 3;
    const rowWidths = textConfig ? resolveRowWidths(rows, textConfig.width) : [];
    const imageShape = imageConfig?.shape ?? "square";
    const imageSize = imageConfig?.size ?? "default";
    const imagePosition = imageConfig?.position ?? "left";

    const imageBlock = imageConfig ? (
      <div
        aria-hidden="true"
        data-slot="skeleton-image"
        data-shape={imageShape}
        data-size={imageSize}
        className={cn(
          "shrink-0 bg-(--od-skeleton-base)",
          imageShape === "circle" ? "rounded-full" : "rounded-(--od-radius-xs)",
          imageSizeClasses[imageSize],
          imageConfig.className,
        )}
      />
    ) : null;

    return (
      <div
        ref={ref}
        role="status"
        aria-busy="true"
        aria-label={label}
        data-slot="skeleton"
        data-animation={animation ? "true" : undefined}
        className={cn("flex w-full items-start gap-4", className)}
        {...props}
        data-odui-component="skeleton"
      >
        {imagePosition === "left" ? imageBlock : null}
        {textConfig ? (
          <ul
            aria-hidden="true"
            data-slot="skeleton-text"
            className={cn("m-0 flex min-w-0 flex-1 list-none flex-col gap-4 p-0", textConfig.className)}
          >
            {rowWidths.map((rowWidth, index) => (
              <li
                key={index}
                data-slot="skeleton-row"
                className="h-4 rounded-(--od-radius-xs) bg-(--od-skeleton-base)"
                style={{ width: rowWidth }}
              />
            ))}
          </ul>
        ) : null}
        {imagePosition === "right" ? imageBlock : null}
      </div>
    );
  },
);
Skeleton.displayName = "Skeleton";

/**
 * Lightweight single-block placeholder without `role="status"`, designed for
 * composing custom editor or list skeletons inside a single status region.
 */
export const SkeletonBlock = forwardRef<HTMLDivElement, SkeletonBlockProps>(
  ({ width, height, shape = "rect", animation = true, className, style, ...props }, ref) => {
    const resolvedWidth = normalizeWidth(width);
    const resolvedHeight = normalizeWidth(height);
    const mergedStyle =
      resolvedWidth !== undefined || resolvedHeight !== undefined
        ? {
            ...(resolvedWidth !== undefined ? { width: resolvedWidth } : undefined),
            ...(resolvedHeight !== undefined ? { height: resolvedHeight } : undefined),
            ...style,
          }
        : style;

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-slot="skeleton-block"
        data-shape={shape}
        data-animation={animation ? "true" : undefined}
        className={cn(
          "block bg-(--od-skeleton-base)",
          shape === "rect" ? "rounded-(--od-radius-xs)" : "rounded-full",
          className,
        )}
        style={mergedStyle}
        {...props}
        data-odui-component="skeleton"
      />
    );
  },
);
SkeletonBlock.displayName = "SkeletonBlock";
