/**
 * Blur — frosted backdrop surfaces and multi-layer progressive optical blur
 * overlays wearing Open Design UI's semantic tokens.
 *
 * Supports two variants:
 * - `"backdrop"` (default): translucent frosted glass surface (`bg-bg-0/65`,
 *   default `8px` blur) with hairline border for floating cards and overlays.
 * - `"progressive"`: 6-layer stepped masked `backdrop-filter` stack matching
 *   v33's optical curve (`1 / 2 / 4 / 8 / 16 / 24 px` across `25%–100%`),
 *   paired with an optical dark contrast scrim (`--od-blur-scrim-mid` ->
 *   `--od-blur-scrim-end`). Never establishes a CSS Backdrop Root (`isolation`,
 *   `clip-path`, `overflow: hidden`) on the overlay itself so the inner
 *   `backdrop-filter` layers can sample sibling media underneath; place
 *   `relative isolate overflow-hidden` (and optional `clip-path`) on the
 *   enclosing media container instead.
 */

import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "./cn.js";

export type BlurVariant = "backdrop" | "progressive";
export type BlurIntensity = "sm" | "md" | "lg";
export type BlurDirection = "top" | "bottom" | "left" | "right";

/** Backdrop blur utility classes mapped to v33's 4 / 8 / 16 px intensity steps. */
export const blurIntensities: Record<BlurIntensity, string> = {
  sm: "backdrop-blur-[4px]",
  md: "backdrop-blur-[8px]",
  lg: "backdrop-blur-[16px]",
};

const BACKDROP_INTENSITY_PX: Record<BlurIntensity, number> = {
  sm: 4,
  md: 8,
  lg: 16,
};

const PROGRESSIVE_INTENSITY_PX: Record<BlurIntensity, number> = {
  sm: 12,
  md: 24,
  lg: 48,
};

const MASK_DIRECTIONS: Record<BlurDirection, string> = {
  bottom: "to bottom",
  top: "to top",
  left: "to left",
  right: "to right",
};

const MIN_LAYERS = 2;
const MAX_LAYERS = 8;
const DEFAULT_LAYERS = 6;

interface ProgressiveLayerSpec {
  blurPx: number;
  startPct: number;
  endPct: number;
}

/** Exact v33 6-layer progressive blur recipe (baseline 24px peak). */
const V33_PROGRESSIVE_LAYERS: readonly ProgressiveLayerSpec[] = [
  { blurPx: 1, startPct: 25, endPct: 45 },
  { blurPx: 2, startPct: 35, endPct: 55 },
  { blurPx: 4, startPct: 45, endPct: 65 },
  { blurPx: 8, startPct: 55, endPct: 75 },
  { blurPx: 16, startPct: 65, endPct: 85 },
  { blurPx: 24, startPct: 75, endPct: 100 },
];

function clampLayers(layers: number | undefined): number {
  if (layers === undefined || !Number.isFinite(layers)) return DEFAULT_LAYERS;
  return Math.max(MIN_LAYERS, Math.min(MAX_LAYERS, Math.round(layers)));
}

function clampStrength(strength: number): number {
  if (!Number.isFinite(strength)) return 0;
  return Math.max(0, strength);
}

function roundPx(value: number): number {
  return Math.round(value * 100) / 100;
}

function buildProgressiveLayers(count: number, maxPx: number): ProgressiveLayerSpec[] {
  if (count === 6) {
    const scale = maxPx / 24;
    return V33_PROGRESSIVE_LAYERS.map((layer) => ({
      blurPx: roundPx(layer.blurPx * scale),
      startPct: layer.startPct,
      endPct: layer.endPct,
    }));
  }

  const step = 50 / (count - 1);
  const bandWidth = Math.max(20, Math.round(step * 2));
  const layers: ProgressiveLayerSpec[] = [];
  for (let i = 0; i < count; i += 1) {
    const rawBlur = maxPx * 2 ** (i - (count - 1));
    const blurPx = roundPx(rawBlur);
    const startPct = Math.round(25 + i * step);
    const endPct = i === count - 1 ? 100 : Math.min(100, startPct + bandWidth);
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
  /** Preset blur radius (`sm` = 4px / `md` = 8px / `lg` = 16px for backdrop; `12px` / `24px` / `48px` peak for progressive). */
  intensity?: BlurIntensity;
  /** Edge toward which `"progressive"` blur intensifies. */
  direction?: BlurDirection;
  /** Number of masked optical layers in `"progressive"` mode (clamped 2–8, default 6). */
  layers?: number;
  /** Adds an optical dark gradient fade (`--od-blur-scrim-mid` -> `--od-blur-scrim-end`) over `"progressive"` blur for text legibility. Defaults to `true` in `"progressive"` mode. */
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
      gradientScrim,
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

    if (variant === "progressive") {
      const layerCount = clampLayers(layers);
      const maskDir = MASK_DIRECTIONS[direction];
      const resolvedMaxPx = disabled
        ? 0
        : strength !== undefined
          ? clampStrength(strength)
          : PROGRESSIVE_INTENSITY_PX[intensity];
      const resolvedGradientScrim = gradientScrim ?? true;
      const progressiveLayers = buildProgressiveLayers(layerCount, resolvedMaxPx);
      const showChildren = hasVisibleChildren(children);

      const scrimStyle: CSSProperties = {
        backgroundImage: `linear-gradient(${maskDir}, transparent 35%, var(--od-blur-scrim-mid) 65%, var(--od-blur-scrim-end))`,
      };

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
            "relative rounded-[inherit] font-sans",
            !showChildren && "pointer-events-none",
            resolvedBordered && "border border-outline-border",
            className,
          )}
          style={style}
          {...props}
          data-odui-component="blur"
        >
          <div
            data-slot="blur-layers"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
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

          {resolvedGradientScrim ? (
            <div
              data-slot="blur-scrim"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[inherit]"
              style={scrimStyle}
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

    const resolvedBackdropPx = disabled
      ? 0
      : strength !== undefined
        ? clampStrength(strength)
        : BACKDROP_INTENSITY_PX[intensity];

    const customBackdropStyle: CSSProperties | undefined =
      !disabled && strength !== undefined
        ? {
            backdropFilter: resolvedBackdropPx > 0 ? `blur(${resolvedBackdropPx}px)` : "none",
            WebkitBackdropFilter: resolvedBackdropPx > 0 ? `blur(${resolvedBackdropPx}px)` : "none",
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
          "relative font-sans rounded-lg bg-bg-0/65 text-text-0",
          resolvedBordered && "border border-outline-border",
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
