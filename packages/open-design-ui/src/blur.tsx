/**
 * Blur — frosted backdrop surfaces and multi-layer progressive optical blur
 * overlays wearing Open Design UI's semantic tokens.
 *
 * Supports two variants:
 * - `"backdrop"` (default): translucent frosted glass surface with semantic
 *   tinting and optional hairline border for floating bars, cards, and overlays.
 * - `"progressive"`: stepped masked `backdrop-filter` stack transitioning
 *   smoothly along `direction` (`"top" | "bottom" | "left" | "right"`), with
 *   optional semantic contrast scrim and foreground `children` layered above.
 */

import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "./cn.js";

export type BlurVariant = "backdrop" | "progressive";
export type BlurIntensity = "sm" | "md" | "lg";
export type BlurDirection = "top" | "bottom" | "left" | "right";

/** Backdrop blur utility classes mapped to 6 / 12 / 24 px intensity steps. */
export const blurIntensities: Record<BlurIntensity, string> = {
  sm: "backdrop-blur-[6px]",
  md: "backdrop-blur-[12px]",
  lg: "backdrop-blur-[24px]",
};

const BLUR_INTENSITY_PX: Record<BlurIntensity, number> = {
  sm: 6,
  md: 12,
  lg: 24,
};

const MASK_DIRECTIONS: Record<BlurDirection, string> = {
  bottom: "to bottom",
  top: "to top",
  left: "to left",
  right: "to right",
};

const SCRIM_DIRECTIONS: Record<BlurDirection, string> = {
  bottom: "bg-linear-to-b from-transparent via-bg-0/25 to-bg-0/80",
  top: "bg-linear-to-t from-transparent via-bg-0/25 to-bg-0/80",
  left: "bg-linear-to-l from-transparent via-bg-0/25 to-bg-0/80",
  right: "bg-linear-to-r from-transparent via-bg-0/25 to-bg-0/80",
};

const MIN_LAYERS = 2;
const MAX_LAYERS = 8;
const DEFAULT_LAYERS = 5;

function clampLayers(layers: number | undefined): number {
  if (layers === undefined || !Number.isFinite(layers)) return DEFAULT_LAYERS;
  return Math.max(MIN_LAYERS, Math.min(MAX_LAYERS, Math.round(layers)));
}

function clampStrength(strength: number): number {
  if (!Number.isFinite(strength)) return 0;
  return Math.max(0, strength);
}

interface ProgressiveLayerSpec {
  blurPx: number;
  startPct: number;
  endPct: number;
}

function buildProgressiveLayers(count: number, maxPx: number): ProgressiveLayerSpec[] {
  const step = 100 / (count + 1);
  const layers: ProgressiveLayerSpec[] = [];
  for (let i = 0; i < count; i += 1) {
    const rawBlur = maxPx * 2 ** (i - (count - 1));
    const blurPx = Math.round(rawBlur * 100) / 100;
    const startPct = Math.round(i * step);
    const endPct = i === count - 1 ? 100 : Math.round((i + 2) * step);
    layers.push({ blurPx, startPct, endPct });
  }
  return layers;
}

function hasVisibleChildren(children: ReactNode): boolean {
  return (
    children !== undefined &&
    children !== null &&
    typeof children !== "boolean" &&
    children !== ""
  );
}

export interface BlurProps extends HTMLAttributes<HTMLDivElement> {
  /** Optical blur style: frosted `"backdrop"` surface or stepped `"progressive"` fade. */
  variant?: BlurVariant;
  /** Preset blur radius (`sm` = 6px, `md` = 12px, `lg` = 24px). */
  intensity?: BlurIntensity;
  /** Edge toward which `"progressive"` blur intensifies. */
  direction?: BlurDirection;
  /** Number of masked optical layers in `"progressive"` mode (clamped 2–8, default 5). */
  layers?: number;
  /** Adds a subtle semantic background gradient fade over `"progressive"` blur for text legibility. */
  gradientScrim?: boolean;
  /** Optional explicit blur radius in pixels; overrides `intensity` when provided. */
  strength?: number;
  /** Renders a hairline border around the surface (defaults to `true` for `"backdrop"`, `false` for `"progressive"`). */
  bordered?: boolean;
  /** Disables the optical blur filter while preserving layout and surface tint. */
  disabled?: boolean;
}

export const Blur = forwardRef<HTMLDivElement, BlurProps>(
  (
    {
      variant = "backdrop",
      intensity = "md",
      direction = "bottom",
      layers = DEFAULT_LAYERS,
      gradientScrim = false,
      strength,
      bordered,
      disabled = false,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const resolvedBordered = bordered ?? variant === "backdrop";
    const resolvedMaxPx = disabled
      ? 0
      : strength !== undefined
        ? clampStrength(strength)
        : BLUR_INTENSITY_PX[intensity];

    if (variant === "progressive") {
      const layerCount = clampLayers(layers);
      const maskDir = MASK_DIRECTIONS[direction];
      const progressiveLayers = buildProgressiveLayers(layerCount, resolvedMaxPx);
      const showChildren = hasVisibleChildren(children);

      return (
        <div
          ref={ref}
          data-slot="blur"
          data-variant="progressive"
          data-intensity={intensity}
          data-direction={direction}
          data-layers={layerCount}
          data-disabled={disabled ? "true" : undefined}
          className={cn(
            "relative isolate overflow-hidden font-sans",
            resolvedBordered && "border border-border",
            className,
          )}
          style={style}
          {...props}
          data-odui-component="blur"
        >
          <div
            data-slot="blur-layers"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 rounded-[inherit]"
          >
            {progressiveLayers.map((layer, index) => {
              const filterValue = layer.blurPx > 0 ? `blur(${layer.blurPx}px)` : "none";
              const maskValue = `linear-gradient(${maskDir}, transparent ${layer.startPct}%, black ${layer.endPct}%)`;
              const layerStyle: CSSProperties = {
                backdropFilter: filterValue,
                WebkitBackdropFilter: filterValue,
                maskImage: maskValue,
                WebkitMaskImage: maskValue,
              };
              return (
                <span
                  key={index}
                  data-slot="blur-layer"
                  className="absolute inset-0 rounded-[inherit]"
                  style={layerStyle}
                />
              );
            })}
          </div>

          {gradientScrim ? (
            <div
              data-slot="blur-scrim"
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-0 z-0 rounded-[inherit]",
                SCRIM_DIRECTIONS[direction],
              )}
            />
          ) : null}

          {showChildren ? (
            <div data-slot="blur-content" className="relative z-10">
              {children}
            </div>
          ) : null}
        </div>
      );
    }

    const customBackdropStyle: CSSProperties | undefined =
      !disabled && strength !== undefined
        ? {
            backdropFilter: resolvedMaxPx > 0 ? `blur(${resolvedMaxPx}px)` : "none",
            WebkitBackdropFilter: resolvedMaxPx > 0 ? `blur(${resolvedMaxPx}px)` : "none",
          }
        : undefined;

    const mergedStyle = customBackdropStyle ? { ...customBackdropStyle, ...style } : style;

    return (
      <div
        ref={ref}
        data-slot="blur"
        data-variant="backdrop"
        data-intensity={intensity}
        data-disabled={disabled ? "true" : undefined}
        className={cn(
          "relative font-sans rounded-lg bg-bg-0/70 text-text-0",
          resolvedBordered && "border border-border",
          disabled
            ? "backdrop-blur-none"
            : strength === undefined
              ? blurIntensities[intensity]
              : undefined,
          className,
        )}
        style={mergedStyle}
        {...props}
        data-odui-component="blur"
      >
        {children}
      </div>
    );
  },
);
Blur.displayName = "Blur";
