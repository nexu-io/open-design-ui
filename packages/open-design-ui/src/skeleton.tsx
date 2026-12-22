/**
 * Skeleton — loading placeholder rows and optional media block built with
 * Open Design UI semantic skeleton tokens and reduced-motion-safe animation.
 */

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "./cn.js";

export type SkeletonWidth = number | string;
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
  if (count === 0) return [];
  if (Array.isArray(width)) {
    return Array.from({ length: count }, (_, index) => {
      const explicit = width[index];
      if (explicit !== undefined) return normalizeWidth(explicit) ?? "100%";
      return index === count - 1 && count > 1 ? "60%" : "100%";
    });
  }
  const lastWidth =
    typeof width === "number" || typeof width === "string" ? (normalizeWidth(width) ?? "60%") : "60%";
  return Array.from({ length: count }, (_, index) =>
    index === count - 1 && count > 1 ? lastWidth : "100%",
  );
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
