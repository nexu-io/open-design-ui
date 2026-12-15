/**
 * BendSlider — elastic Gaussian-bend ruler slider ported from OpenDesign v33
 * (`bend-slider.js` / `bend-slider.css`), wearing Open Design UI's semantic
 * tokens (`text-text-0`, `text-text-muted`, `stroke-border-strong`,
 * `bg-(--od-action)`, `text-(--od-on-action)`, `font-display`).
 *
 * Features a 61-tick SVG ruler with major labels every 10th tick, damped spring
 * lift animation (`prefers-reduced-motion` aware), circular 48px grab thumb
 * with chevron glyph, large serif readout, full pointer capture, ResizeObserver
 * layout adaptation, and complete keyboard accessibility.
 */

import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ForwardedRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export interface BendSliderProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Accessible name for the slider thumb (`aria-label`). */
  label: string;
  /** Controlled numeric value. */
  value?: number;
  /** Initial uncontrolled value. Defaults to `44`. */
  defaultValue?: number;
  /** Minimum value. Defaults to `0`. */
  min?: number;
  /** Maximum value. Defaults to `60`. */
  max?: number;
  /** Increment step. Defaults to `1`. */
  step?: number;
  /** Unit suffix displayed next to the large readout and announced in `aria-valuetext`. Defaults to `"seats"`. */
  unit?: string;
  /** Called continuously as the value changes via pointer drag or keyboard input. */
  onValueChange?: (value: number) => void;
  /** Called when an interaction commits (pointer release or keyboard step). */
  onValueCommit?: (value: number) => void;
  /** Disables pointer and keyboard interaction. */
  disabled?: boolean;
  /** Forces one interactive look on the thumb (and lifts the curve for `"active"` / `"focus"`). */
  "data-preview-state"?: PreviewState;
}

const DEFAULT_WIDTH = 600;
const MIN_WIDTH = 160;
const SVG_HEIGHT = 220;
const BASE_Y = 92;
const PAD_X = 28;
const TICK_SEGMENTS = 60;
const CURVE_SEGMENTS = 160;
const BUMP_AMPLITUDE = 29;
const TICK_BUMP_SCALE = 0.75;
const THUMB_BASE_OFFSET = 35;
const THUMB_LIFT_TRAVEL = 25;
const READOUT_OFFSET_Y = 34;
const READOUT_EDGE_PAD = 55;
const SPRING_STIFFNESS = 210;
const SPRING_DAMPING = 23;
const SPRING_MAX_LIFT = 1.06;
const SETTLE_EPSILON = 0.001;

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const TICK_INDICES = Array.from({ length: TICK_SEGMENTS + 1 }, (_, i) => i);

const thumbClasses = cn(
  "absolute left-0 top-0 grid size-12 place-items-center rounded-full border-0 p-0 appearance-none touch-none select-none",
  "bg-(--od-action) text-(--od-on-action)",
  "enabled:cursor-grab",
  "enabled:hover:bg-(--od-action-hover) data-[preview-state=hover]:bg-(--od-action-hover)",
  "enabled:active:cursor-grabbing data-[preview-state=active]:cursor-grabbing",
  "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-ring",
  "disabled:opacity-40 disabled:cursor-not-allowed",
);

function setElementRef<T>(ref: ForwardedRef<T> | undefined, value: T | null): void {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref != null) {
    ref.current = value;
  }
}

function sanitizeBounds(min: number, max: number, step: number): {
  min: number;
  max: number;
  step: number;
} {
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max > safeMin ? max : safeMin + 60;
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  return { min: safeMin, max: safeMax, step: safeStep };
}

function clampAndSnap(raw: number, min: number, max: number, step: number): number {
  const finite = Number.isFinite(raw) ? raw : min;
  const clamped = Math.min(max, Math.max(min, finite));
  const snapped = min + Math.round((clamped - min) / step) * step;
  return Number(Math.min(max, Math.max(min, snapped)).toFixed(6));
}

function computePosition(value: number, min: number, max: number, width: number): number {
  const ratio = (value - min) / (max - min);
  return PAD_X + ratio * (width - PAD_X * 2);
}

function createBumpFn(width: number, center: number, lift: number): {
  sigma: number;
  bump: (x: number) => number;
} {
  const inner = Math.max(1, width - PAD_X * 2);
  const sigma = Math.min(34, inner / 10);
  const left = Math.exp(-0.5 * ((PAD_X - center) / sigma) ** 2);
  const right = Math.exp(-0.5 * ((width - PAD_X - center) / sigma) ** 2);

  const bump = (x: number): number => {
    const peak = Math.exp(-0.5 * ((x - center) / sigma) ** 2);
    const t = (x - PAD_X) / inner;
    return Math.max(0, peak - left * (1 - t) - right * t) * BUMP_AMPLITUDE * lift;
  };

  return { sigma, bump };
}

function buildCurvePath(width: number, bump: (x: number) => number): string {
  const inner = width - PAD_X * 2;
  let d = "";
  for (let i = 0; i <= CURVE_SEGMENTS; i += 1) {
    const x = PAD_X + (inner * i) / CURVE_SEGMENTS;
    const y = BASE_Y - bump(x);
    d += `${i ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)} `;
  }
  return d.trimEnd();
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return Boolean(window.matchMedia("(prefers-reduced-motion: reduce)")?.matches);
}

export const BendSlider = forwardRef<HTMLDivElement, BendSliderProps>(
  (
    {
      label,
      value: controlledValue,
      defaultValue = 44,
      min = 0,
      max = 60,
      step = 1,
      unit = "seats",
      onValueChange,
      onValueCommit,
      disabled = false,
      onPointerDown,
      onLostPointerCapture,
      "data-preview-state": previewState,
      className,
      ...props
    },
    ref,
  ) => {
    const bounds = sanitizeBounds(min, max, step);
    const isControlled = controlledValue !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = useState<number>(() =>
      clampAndSnap(defaultValue, bounds.min, bounds.max, bounds.step),
    );
    const currentValue = clampAndSnap(
      isControlled ? controlledValue : uncontrolledValue,
      bounds.min,
      bounds.max,
      bounds.step,
    );

    const previewLifted = !disabled && (previewState === "active" || previewState === "focus");
    const [isActive, setIsActive] = useState<boolean>(previewLifted);

    const rootRef = useRef<HTMLDivElement | null>(null);
    const svgRef = useRef<SVGSVGElement | null>(null);
    const pathRef = useRef<SVGPathElement | null>(null);
    const tickGroupRefs = useRef<Array<SVGGElement | null>>([]);
    const thumbRef = useRef<HTMLButtonElement | null>(null);
    const readoutRef = useRef<HTMLDivElement | null>(null);

    const widthRef = useRef<number>(DEFAULT_WIDTH);
    const valueRef = useRef<number>(currentValue);
    valueRef.current = currentValue;

    const liftRef = useRef<number>(previewLifted ? 1 : 0);
    const liftVelocityRef = useRef<number>(0);
    const pointerIdRef = useRef<number | null>(null);
    const pointerOffsetRef = useRef<number>(0);
    const focusedRef = useRef<boolean>(false);
    const frameRef = useRef<number>(0);
    const prevTimeRef = useRef<number>(0);
    const disposedRef = useRef<boolean>(false);
    const dragCleanupRef = useRef<(() => void) | null>(null);

    const latestRef = useRef({
      bounds,
      isControlled,
      disabled,
      previewLifted,
      onValueChange,
      onValueCommit,
    });
    latestRef.current = {
      bounds,
      isControlled,
      disabled,
      previewLifted,
      onValueChange,
      onValueCommit,
    };

    const setRootRefs = useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        setElementRef(ref, node);
      },
      [ref],
    );

    const computeActive = useCallback((): boolean => {
      const { disabled: isDisabled, previewLifted: isPreviewLifted } = latestRef.current;
      if (isDisabled) return false;
      return focusedRef.current || pointerIdRef.current !== null || isPreviewLifted;
    }, []);

    const drawGeometry = useCallback(() => {
      const width = widthRef.current;
      const { min: lo, max: hi } = latestRef.current.bounds;
      const val = valueRef.current;
      const lift = liftRef.current;
      const center = computePosition(val, lo, hi, width);
      const { sigma, bump } = createBumpFn(width, center, lift);

      if (svgRef.current) {
        svgRef.current.setAttribute("viewBox", `0 0 ${width} ${SVG_HEIGHT}`);
      }
      if (pathRef.current) {
        pathRef.current.setAttribute("d", buildCurvePath(width, bump));
      }

      const inner = width - PAD_X * 2;
      for (let i = 0; i <= TICK_SEGMENTS; i += 1) {
        const mark = tickGroupRefs.current[i];
        if (!mark) continue;
        const x = PAD_X + (inner * i) / TICK_SEGMENTS;
        const y = BASE_Y - bump(x) * TICK_BUMP_SCALE;
        mark.setAttribute("transform", `translate(${x},${y})`);
        const opacity = 0.45 + 0.55 * lift * Math.exp(-0.5 * ((x - center) / sigma) ** 2);
        mark.style.opacity = String(opacity);
      }

      const x = center;
      const y = BASE_Y + THUMB_BASE_OFFSET - lift * THUMB_LIFT_TRAVEL;
      if (thumbRef.current) {
        thumbRef.current.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
      }
      if (readoutRef.current) {
        const clampedX = Math.max(READOUT_EDGE_PAD, Math.min(width - READOUT_EDGE_PAD, x));
        readoutRef.current.style.left = `${clampedX}px`;
        readoutRef.current.style.top = `${y + READOUT_OFFSET_Y}px`;
        readoutRef.current.style.opacity = String(0.45 + lift * 0.55);
      }
    }, []);

    const wakeAnimation = useCallback(() => {
      const activeNow = computeActive();
      setIsActive((prev) => (prev === activeNow ? prev : activeNow));

      if (disposedRef.current || typeof window === "undefined") return;

      const target = activeNow ? 1 : 0;
      if (prefersReducedMotion() || typeof requestAnimationFrame !== "function") {
        liftRef.current = target;
        liftVelocityRef.current = 0;
        drawGeometry();
        return;
      }

      if (frameRef.current !== 0) return;

      prevTimeRef.current = 0;
      const stepFrame = (time: number) => {
        frameRef.current = 0;
        if (disposedRef.current) return;

        const dt = Math.min((time - prevTimeRef.current) / 1000 || 1 / 60, 1 / 30);
        prevTimeRef.current = time;
        const nextTarget = computeActive() ? 1 : 0;

        if (prefersReducedMotion()) {
          liftRef.current = nextTarget;
          liftVelocityRef.current = 0;
        } else {
          liftVelocityRef.current +=
            ((nextTarget - liftRef.current) * SPRING_STIFFNESS -
              liftVelocityRef.current * SPRING_DAMPING) *
            dt;
          liftRef.current = Math.min(
            SPRING_MAX_LIFT,
            Math.max(0, liftRef.current + liftVelocityRef.current * dt),
          );
        }

        drawGeometry();

        if (
          Math.abs(nextTarget - liftRef.current) > SETTLE_EPSILON ||
          Math.abs(liftVelocityRef.current) > SETTLE_EPSILON
        ) {
          frameRef.current = requestAnimationFrame(stepFrame);
        } else {
          liftRef.current = nextTarget;
          liftVelocityRef.current = 0;
          drawGeometry();
        }
      };

      frameRef.current = requestAnimationFrame(stepFrame);
    }, [computeActive, drawGeometry]);

    const applyValue = useCallback(
      (nextRaw: number, commit = false) => {
        const {
          bounds: b,
          isControlled: controlled,
          disabled: isDisabled,
          onValueChange: notifyChange,
          onValueCommit: notifyCommit,
        } = latestRef.current;
        if (isDisabled) return;

        const snapped = clampAndSnap(nextRaw, b.min, b.max, b.step);
        const changed = snapped !== valueRef.current;
        if (!controlled) {
          valueRef.current = snapped;
          setUncontrolledValue(snapped);
          drawGeometry();
        }
        wakeAnimation();
        if (changed) {
          notifyChange?.(snapped);
        }
        if (commit) {
          notifyCommit?.(snapped);
        }
      },
      [drawGeometry, wakeAnimation],
    );

    const updateFromClientX = useCallback(
      (clientX: number) => {
        const root = rootRef.current;
        if (!root) return;
        const rect = root.getBoundingClientRect();
        const width = widthRef.current;
        const inner = Math.max(1, width - PAD_X * 2);
        const x = clientX - rect.left - pointerOffsetRef.current;
        const { min: lo, max: hi } = latestRef.current.bounds;
        applyValue(lo + ((x - PAD_X) / inner) * (hi - lo), false);
      },
      [applyValue],
    );

    useIsomorphicLayoutEffect(() => {
      if (disabled) {
        liftRef.current = 0;
        liftVelocityRef.current = 0;
      } else if (previewLifted) {
        liftRef.current = 1;
        liftVelocityRef.current = 0;
      } else if (frameRef.current === 0 && !focusedRef.current && pointerIdRef.current === null) {
        liftRef.current = 0;
        liftVelocityRef.current = 0;
      }
      setIsActive(computeActive());
      drawGeometry();
    }, [currentValue, bounds.min, bounds.max, previewLifted, disabled, computeActive, drawGeometry]);

    useEffect(() => {
      disposedRef.current = false;
      const root = rootRef.current;
      if (!root || typeof window === "undefined") return;

      const syncWidth = () => {
        const measured = root.clientWidth || root.getBoundingClientRect().width;
        if (Number.isFinite(measured) && measured > 0) {
          widthRef.current = Math.max(MIN_WIDTH, measured);
          drawGeometry();
        }
      };

      syncWidth();

      let observer: ResizeObserver | null = null;
      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(syncWidth);
        observer.observe(root);
      }

      const mediaQuery =
        typeof window.matchMedia === "function"
          ? window.matchMedia("(prefers-reduced-motion: reduce)")
          : null;
      const handleMotionChange = () => wakeAnimation();
      mediaQuery?.addEventListener?.("change", handleMotionChange);

      return () => {
        disposedRef.current = true;
        dragCleanupRef.current?.();
        observer?.disconnect();
        mediaQuery?.removeEventListener?.("change", handleMotionChange);
        if (frameRef.current !== 0 && typeof cancelAnimationFrame === "function") {
          cancelAnimationFrame(frameRef.current);
          frameRef.current = 0;
        }
      };
    }, [drawGeometry, wakeAnimation]);

    useEffect(() => {
      if (disabled) {
        dragCleanupRef.current?.();
        focusedRef.current = false;
        pointerIdRef.current = null;
        liftRef.current = 0;
        liftVelocityRef.current = 0;
        setIsActive(false);
        drawGeometry();
      }
    }, [disabled, drawGeometry]);

    const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
      onPointerDown?.(event);
      if (event.defaultPrevented) return;
      if (disabled || event.isPrimary === false || event.button !== 0 || pointerIdRef.current !== null) {
        return;
      }
      const root = rootRef.current;
      if (!root) return;

      event.preventDefault();
      const pointerId = typeof event.pointerId === "number" ? event.pointerId : 1;
      pointerIdRef.current = pointerId;

      const rect = root.getBoundingClientRect();
      if (rect.width > 0) {
        widthRef.current = Math.max(MIN_WIDTH, rect.width);
      }
      const currentX = computePosition(
        valueRef.current,
        bounds.min,
        bounds.max,
        widthRef.current,
      );
      pointerOffsetRef.current = thumbRef.current?.contains(event.target as Node)
        ? event.clientX - rect.left - currentX
        : 0;

      try {
        root.setPointerCapture?.(pointerId);
      } catch {
        // Synthetic pointer events in test environments may reject setPointerCapture.
      }

      thumbRef.current?.focus({ preventScroll: true });
      focusedRef.current = root.ownerDocument.activeElement === thumbRef.current;
      updateFromClientX(event.clientX);
      wakeAnimation();

      const ownerWindow = root.ownerDocument.defaultView ?? window;

      const matchesPointer = (ev: PointerEvent | MouseEvent) => {
        if (pointerIdRef.current === null) return false;
        const evId = "pointerId" in ev && typeof ev.pointerId === "number" ? ev.pointerId : undefined;
        return evId === undefined || evId === pointerIdRef.current;
      };

      const finishDrag = (ev?: PointerEvent | MouseEvent) => {
        if (ev && !matchesPointer(ev)) return;
        const activeId = pointerIdRef.current;
        if (activeId === null) return;
        pointerIdRef.current = null;
        ownerWindow.removeEventListener("pointermove", handleWindowMove);
        ownerWindow.removeEventListener("pointerup", handleWindowEnd);
        ownerWindow.removeEventListener("pointercancel", handleWindowEnd);
        dragCleanupRef.current = null;

        try {
          if (root.hasPointerCapture?.(activeId)) {
            root.releasePointerCapture?.(activeId);
          }
        } catch {
          // Ignore release failures when capture was not active.
        }
        wakeAnimation();
        if (ev) {
          latestRef.current.onValueCommit?.(valueRef.current);
        }
      };

      const handleWindowMove = (ev: PointerEvent | MouseEvent) => {
        if (!matchesPointer(ev)) return;
        updateFromClientX(ev.clientX);
      };

      const handleWindowEnd = (ev: PointerEvent | MouseEvent) => {
        finishDrag(ev);
      };

      ownerWindow.addEventListener("pointermove", handleWindowMove);
      ownerWindow.addEventListener("pointerup", handleWindowEnd);
      ownerWindow.addEventListener("pointercancel", handleWindowEnd);
      dragCleanupRef.current = () => finishDrag();
    };

    const handleThumbKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      if (disabled) return;
      const s = bounds.step;
      const deltas: Record<string, number> = {
        ArrowRight: s,
        ArrowUp: s,
        ArrowLeft: -s,
        ArrowDown: -s,
        PageUp: s * 10,
        PageDown: -s * 10,
      };
      if (!(event.key in deltas) && event.key !== "Home" && event.key !== "End") {
        return;
      }
      event.preventDefault();
      focusedRef.current = true;
      const nextValue =
        event.key === "Home"
          ? bounds.min
          : event.key === "End"
            ? bounds.max
            : valueRef.current + deltas[event.key];
      applyValue(nextValue, true);
    };

    // Initial deterministic SSR geometry matching widthRef & liftRef
    const initialGeometry = useMemo(() => {
      const w = DEFAULT_WIDTH;
      const l = previewLifted ? 1 : 0;
      const center = computePosition(currentValue, bounds.min, bounds.max, w);
      const { sigma, bump } = createBumpFn(w, center, l);
      const pathD = buildCurvePath(w, bump);
      const inner = w - PAD_X * 2;
      const ticks = TICK_INDICES.map((i) => {
        const x = PAD_X + (inner * i) / TICK_SEGMENTS;
        const y = BASE_Y - bump(x) * TICK_BUMP_SCALE;
        const opacity = 0.45 + 0.55 * l * Math.exp(-0.5 * ((x - center) / sigma) ** 2);
        const major = i % 10 === 0;
        const labelText = major
          ? String(Number((bounds.min + ((bounds.max - bounds.min) * i) / TICK_SEGMENTS).toFixed(2)))
          : undefined;
        return { i, x, y, opacity, major, labelText };
      });
      const thumbY = BASE_Y + THUMB_BASE_OFFSET - l * THUMB_LIFT_TRAVEL;
      const readoutLeft = Math.max(READOUT_EDGE_PAD, Math.min(w - READOUT_EDGE_PAD, center));
      return {
        pathD,
        ticks,
        thumbTransform: `translate(${center}px,${thumbY}px) translate(-50%,-50%)`,
        readoutLeft: `${readoutLeft}px`,
        readoutTop: `${thumbY + READOUT_OFFSET_Y}px`,
        readoutOpacity: 0.45 + l * 0.55,
      };
    }, [currentValue, bounds.min, bounds.max, previewLifted]);

    const valueText = unit ? `${currentValue} ${unit}` : String(currentValue);

    return (
      <div
        ref={setRootRefs}
        data-slot="bend-slider"
        data-active={isActive ? "true" : "false"}
        data-disabled={disabled ? "true" : undefined}
        data-preview-state={disabled ? undefined : previewState}
        className={cn(
          "relative mx-auto h-[220px] w-full max-w-[1000px] touch-pan-y select-none font-sans",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          className,
        )}
        {...props}
        onPointerDown={handlePointerDown}
        onLostPointerCapture={(event) => {
          onLostPointerCapture?.(event);
          if (pointerIdRef.current !== null) {
            const committed = valueRef.current;
            dragCleanupRef.current?.();
            latestRef.current.onValueCommit?.(committed);
          }
        }}
        data-odui-component="bend-slider"
      >
        <svg
          ref={svgRef}
          aria-hidden="true"
          viewBox={`0 0 ${DEFAULT_WIDTH} ${SVG_HEIGHT}`}
          className="pointer-events-none block h-[220px] w-full overflow-visible"
        >
          <path
            ref={pathRef}
            data-slot="bend-slider-line"
            d={initialGeometry.pathD}
            strokeWidth="1.2"
            className="fill-none stroke-border-strong"
          />
          <g data-slot="bend-slider-ticks">
            {initialGeometry.ticks.map((tick) => (
              <g
                key={tick.i}
                ref={(node) => {
                  tickGroupRefs.current[tick.i] = node;
                }}
                transform={`translate(${tick.x},${tick.y})`}
                style={{ opacity: tick.opacity }}
              >
                <line
                  y1="-16"
                  y2={tick.major ? "-25" : "-21"}
                  strokeWidth="0.8"
                  className="stroke-text-muted"
                />
                {tick.major ? (
                  <text
                    y="-35"
                    textAnchor="middle"
                    className="fill-text-0 font-sans text-step-11"
                  >
                    {tick.labelText}
                  </text>
                ) : null}
              </g>
            ))}
          </g>
        </svg>

        <button
          ref={thumbRef}
          type="button"
          role="slider"
          aria-label={label}
          aria-orientation="horizontal"
          aria-valuemin={bounds.min}
          aria-valuemax={bounds.max}
          aria-valuenow={currentValue}
          aria-valuetext={valueText}
          aria-disabled={disabled || undefined}
          disabled={disabled}
          data-slot="bend-slider-thumb"
          data-preview-state={disabled ? undefined : previewState}
          onFocus={() => {
            if (disabled) return;
            focusedRef.current = true;
            wakeAnimation();
          }}
          onBlur={() => {
            focusedRef.current = false;
            wakeAnimation();
          }}
          onKeyDown={handleThumbKeyDown}
          style={{ transform: initialGeometry.thumbTransform }}
          className={thumbClasses}
        >
          <svg
            className="size-(--od-space-18)"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            aria-hidden="true"
            focusable="false"
          >
            <path d="m9 9-3 3 3 3m6-6 3 3-3 3" />
          </svg>
        </button>

        <div
          ref={readoutRef}
          aria-hidden="true"
          data-slot="bend-slider-readout"
          style={{
            left: initialGeometry.readoutLeft,
            top: initialGeometry.readoutTop,
            opacity: initialGeometry.readoutOpacity,
          }}
          className="pointer-events-none absolute flex -translate-x-1/2 items-baseline gap-1.5 whitespace-nowrap"
        >
          <span
            data-slot="bend-slider-value"
            style={{ fontVariantNumeric: "lining-nums" }}
            className="min-w-[1ch] font-display text-[56px] leading-none tracking-[-4px] text-text-0"
          >
            {currentValue}
          </span>
          {unit ? (
            <span
              data-slot="bend-slider-unit"
              className="font-sans text-step-12 leading-none text-text-muted"
            >
              {unit}
            </span>
          ) : null}
        </div>
      </div>
    );
  },
);
BendSlider.displayName = "BendSlider";
