/**
 * Goo Sliders — tactile liquid sliders on damped springs with SVG goo filters:
 * - `GooSlider`: single value slider whose drop pulls out of the knob on press.
 * - `GooRange`: dual-knob range slider whose knobs melt into the bar and fuse when they meet.
 * - `GooSteps`: discrete stepped slider whose bead swallows dots and snaps with a wobble.
 * - `GooLiquid`: full-pill liquid volume slider whose front surges ahead on a gooey neck.
 */

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { cn } from "./cn.js";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface SpringState {
  x: number;
  v: number;
}

function stepSpring(s: SpringState, target: number, w: number, z: number, dt: number) {
  const n = Math.max(1, Math.ceil(dt / 0.004));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    s.v += (-w * w * (s.x - target) - 2 * z * w * s.v) * h;
    s.x += s.v * h;
  }
}

function isSettled(s: SpringState, target: number, eps = 0.01) {
  return Math.abs(s.x - target) < eps && Math.abs(s.v) < eps;
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function sliderKeyDelta(
  e: KeyboardEvent,
  value: number,
  min: number,
  max: number,
  step: number,
): number | undefined {
  const big = Math.max(step, (max - min) / 10);
  const deltaMap: Record<string, number> = {
    ArrowRight: step,
    ArrowUp: step,
    ArrowLeft: -step,
    ArrowDown: -step,
    PageUp: big,
    PageDown: -big,
  };
  const d = deltaMap[e.key];
  if (d !== undefined) {
    return value + (e.shiftKey && Math.abs(d) === step ? d * 10 : d);
  }
  if (e.key === "Home") return min;
  if (e.key === "End") return max;
  return undefined;
}

const GOO_FILTER_SVG = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" data-odui-goo>
  <filter id="odui-goo" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceGraphic" stdDeviation="5.5" result="blur" />
    <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
  </filter>
  <filter id="odui-goo-sm" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceGraphic" stdDeviation="3.2" result="blur" />
    <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" />
  </filter>
</svg>`;

function ensureGooFilters() {
  if (typeof document === "undefined" || document.getElementById("odui-goo")) return;
  document.body.insertAdjacentHTML("afterbegin", GOO_FILTER_SVG);
}

function createLoop(step: (dt: number) => boolean) {
  let raf = 0;
  let last = 0;
  const tick = (now: number) => {
    const dt = Math.min(1 / 30, Math.max(0, (now - last) / 1000));
    last = now;
    raf = step(dt) ? requestAnimationFrame(tick) : 0;
  };
  return {
    kick() {
      if (raf) return;
      last = typeof performance !== "undefined" ? performance.now() : Date.now();
      raf = requestAnimationFrame(tick);
    },
    stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}

function observeResize(el: Element, cb: () => void): () => void {
  if (typeof ResizeObserver === "undefined") return () => {};
  const ro = new ResizeObserver(cb);
  ro.observe(el);
  return () => ro.disconnect();
}

const clampFrac = (v: number, min: number, max: number) =>
  (Math.min(max, Math.max(min, v)) - min) / (max - min || 1);

// Programmatic focus from pointerdown can still match :focus-visible.
function focusFromPointer(target: HTMLElement) {
  target.setAttribute("data-pointer-focus", "");
  target.focus({ preventScroll: true });
}

function clearPointerFocus({ currentTarget }: { currentTarget: HTMLElement }) {
  currentTarget.removeAttribute("data-pointer-focus");
}

/* ============================================================================
 * 1. GooSlider (Value)
 * ========================================================================== */

export interface GooSliderProps {
  /** Controlled numeric value. */
  value?: number;
  /** Initial uncontrolled value. Defaults to `50`. */
  defaultValue?: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  onValueChange?: (value: number) => void;
  /** Accessible name for the slider thumb. */
  label?: string;
  className?: string;
  "data-preview-state"?: "focus";
}

export function GooSlider({
  value,
  defaultValue = 50,
  min = 0,
  max = 100,
  disabled = false,
  onValueChange,
  label = "数值",
  className,
  "data-preview-state": previewState,
}: GooSliderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);

  const onChangeRef = useRef(onValueChange);
  const disabledRef = useRef(disabled);
  useIsoLayoutEffect(() => {
    onChangeRef.current = onValueChange;
    disabledRef.current = disabled;
  });

  const reportedRef = useRef<number | undefined>(undefined);
  const controllerRef = useRef<{
    getValue: () => number;
    set: (v: number, opts?: { glide?: boolean; silent?: boolean }) => void;
    setRange: (nextMin: number, nextMax: number) => void;
  } | null>(null);

  const start = Math.round(Math.min(max, Math.max(min, value ?? defaultValue)));

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const fill = fillRef.current;
    const knob = knobRef.current;
    const drop = dropRef.current;
    const num = numRef.current;
    const handle = handleRef.current;
    if (!root || !track || !fill || !knob || !drop || !num || !handle) return;

    ensureGooFilters();

    let curMin = min;
    let curMax = max;
    let curValue = start;
    let pressed = false;
    let keyHold = false;
    let keyTimer: ReturnType<typeof setTimeout> | undefined;
    let width = track.clientWidth;

    const xOf = (v: number) => ((v - curMin) / (curMax - curMin || 1)) * width;
    const vOf = (x: number) => curMin + (width > 0 ? (x / width) * (curMax - curMin) : 0);

    const x0 = xOf(curValue);
    const kx: SpringState = { x: x0, v: 0 };
    const dx: SpringState = { x: x0, v: 0 };
    const lift: SpringState = { x: 0, v: 0 };
    const swell: SpringState = { x: 0, v: 0 };
    let tx = x0;

    const draw = () => {
      const k = kx.x;
      const l = Math.max(0, lift.x);
      const s = 1 + 0.14 * swell.x;
      fill.style.width = `${k.toFixed(2)}px`;
      knob.style.transform = `translateX(${k.toFixed(2)}px) scale(${s.toFixed(4)})`;
      handle.style.transform = `translateX(${k.toFixed(2)}px)`;

      const lean = Math.max(-0.5, Math.min(0.5, (dx.x - k) / 40));
      const rise = 44 * lift.x;
      const size = 0.45 + 0.55 * Math.min(1, l * 1.25);
      const txPos = dx.x;
      const tyPos = -rise;
      drop.style.transform = `translate(${txPos.toFixed(2)}px, ${tyPos.toFixed(2)}px) rotate(${(lean * 0.6).toFixed(3)}rad) scale(${(size * (1 + Math.abs(lean) * 0.12)).toFixed(4)}, ${(size * (1 - Math.abs(lean) * 0.08)).toFixed(4)})`;

      const alpha = Math.min(1, Math.max(0, (lift.x - 0.62) / 0.3));
      num.style.opacity = alpha.toFixed(3);
      num.style.transform = `translate(${txPos.toFixed(2)}px, ${tyPos.toFixed(2)}px) scale(${(0.85 + 0.15 * alpha).toFixed(4)})`;
    };

    const loop = createLoop((dt) => {
      const up = pressed || keyHold;
      if (prefersReducedMotion()) {
        kx.x = dx.x = tx;
        kx.v = dx.v = 0;
        lift.x = 0;
        swell.x = up ? 1 : 0;
      } else {
        stepSpring(kx, tx, 34, 1, dt);
        stepSpring(dx, kx.x, 20, 0.55, dt);
        stepSpring(lift, up ? 1 : 0, up ? 15 : 19, up ? 0.5 : 0.62, dt);
        stepSpring(swell, up ? 1 : 0, 26, 0.7, dt);
      }
      draw();
      return !(
        isSettled(kx, tx) &&
        isSettled(dx, kx.x) &&
        isSettled(lift, up ? 1 : 0, 0.001) &&
        isSettled(swell, up ? 1 : 0, 0.001)
      );
    });

    const setValue = (v: number, { glide = true, silent = false } = {}) => {
      const clamped = Math.round(Math.min(curMax, Math.max(curMin, v)));
      if (clamped !== curValue) {
        curValue = clamped;
        handle.setAttribute("aria-valuenow", String(clamped));
        num.textContent = String(clamped);
        if (!silent) {
          reportedRef.current = clamped;
          onChangeRef.current?.(clamped);
        }
      }
      tx = xOf(clamped);
      if (!glide) {
        kx.x = dx.x = tx;
        kx.v = dx.v = 0;
      }
      loop.kick();
    };

    const onDown = (e: PointerEvent) => {
      if (disabledRef.current || e.button !== 0) return;
      e.preventDefault();
      focusFromPointer(handle);
      root.setPointerCapture?.(e.pointerId);
      const rect = track.getBoundingClientRect();
      const moveTo = (ev: PointerEvent) => {
        const x = Math.min(width, Math.max(0, ev.clientX - rect.left));
        setValue(vOf(x));
        tx = x;
        loop.kick();
      };
      pressed = true;
      root.setAttribute("data-active", "");
      moveTo(e);
      const onUp = () => {
        pressed = false;
        root.removeAttribute("data-active");
        tx = xOf(curValue);
        loop.kick();
        root.removeEventListener("pointermove", moveTo);
        root.removeEventListener("pointerup", onUp);
        root.removeEventListener("pointercancel", onUp);
      };
      root.addEventListener("pointermove", moveTo);
      root.addEventListener("pointerup", onUp);
      root.addEventListener("pointercancel", onUp);
    };

    const onKey = (e: KeyboardEvent) => {
      if (disabledRef.current) return;
      const next = sliderKeyDelta(e, curValue, curMin, curMax, 1);
      if (next === undefined) return;
      e.preventDefault();
      setValue(next);
      keyHold = true;
      root.setAttribute("data-active", "");
      if (keyTimer) clearTimeout(keyTimer);
      keyTimer = setTimeout(() => {
        keyHold = false;
        if (!pressed) root.removeAttribute("data-active");
        loop.kick();
      }, 700);
    };

    root.addEventListener("pointerdown", onDown);
    handle.addEventListener("keydown", onKey);
    const stopResize = observeResize(track, () => {
      width = track.clientWidth;
      tx = xOf(curValue);
      loop.kick();
    });

    draw();
    root.setAttribute("data-ready", "");
    controllerRef.current = {
      getValue: () => curValue,
      set: setValue,
      setRange: (nextMin, nextMax) => {
        curMin = nextMin;
        curMax = nextMax;
        handle.setAttribute("aria-valuemin", String(nextMin));
        handle.setAttribute("aria-valuemax", String(nextMax));
        setValue(curValue, { silent: true });
      },
    };

    return () => {
      loop.stop();
      if (keyTimer) clearTimeout(keyTimer);
      stopResize();
      root.removeEventListener("pointerdown", onDown);
      handle.removeEventListener("keydown", onKey);
      controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    controllerRef.current?.setRange(min, max);
  }, [min, max]);

  useEffect(() => {
    const ctrl = controllerRef.current;
    if (value === undefined || !ctrl || value === reportedRef.current) return;
    if (value !== ctrl.getValue()) ctrl.set(value, { silent: true });
  }, [value]);

  return (
    <div
      ref={rootRef}
      data-slot="goo-slider"
      data-odui-component="slider"
      data-disabled={disabled ? "" : undefined}
      className={cn("odui-gs", className)}
      style={{ "--p": clampFrac(start, min, max) } as CSSProperties}
    >
      <div ref={trackRef} className="odui-gs__track" />
      <div ref={fillRef} className="odui-gs__fill" />
      <div className="odui-gs__goo">
        <div ref={dropRef} className="odui-gs__drop" />
        <div ref={knobRef} className="odui-gs__knob" />
      </div>
      <div ref={numRef} className="odui-gs__num">
        {start}
      </div>
      <div
        ref={handleRef}
        className="odui-gs__handle"
        data-preview-state={disabled ? undefined : previewState}
        onBlur={clearPointerFocus}
        onKeyDown={clearPointerFocus}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-disabled={disabled ? "true" : undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={start}
      />
    </div>
  );
}

/* ============================================================================
 * 2. GooRange (Dual-thumb Range)
 * ========================================================================== */

export interface GooRangeProps {
  /** Controlled `[low, high]` values. */
  value?: readonly [number, number];
  /** Initial uncontrolled values. Defaults to `[20, 80]`. */
  defaultValue?: readonly [number, number];
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  onValueChange?: (value: [number, number]) => void;
  format?: (value: number) => string;
  labels?: readonly [string, string];
  className?: string;
}

export function GooRange({
  value,
  defaultValue = [20, 80],
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  onValueChange,
  format = String,
  labels = ["最小值", "最大值"],
  className,
}: GooRangeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cbRef = useRef({ onValueChange, format });
  const disabledRef = useRef(disabled);
  useIsoLayoutEffect(() => {
    cbRef.current = { onValueChange, format };
    disabledRef.current = disabled;
  });

  const [init] = useState<[number, number]>(() => [
    (value ?? defaultValue)[0],
    (value ?? defaultValue)[1],
  ]);
  const controllerRef = useRef<{
    getValues: () => [number, number];
    set: (next: readonly [number, number]) => void;
  } | null>(null);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const track = root.querySelector<HTMLElement>(".odui-gr__track");
    const fill = root.querySelector<HTMLElement>(".odui-gr__fill");
    const knobs = [...root.querySelectorAll<HTMLElement>(".odui-gr__knob")];
    const handles = [...root.querySelectorAll<HTMLElement>(".odui-gr__handle")];
    if (!track || !fill || knobs.length < 2 || handles.length < 2) return;

    ensureGooFilters();

    let values: [number, number] = [init[0], init[1]];
    let width = track.clientWidth;
    const xOf = (v: number) => ((v - min) / (max - min || 1)) * width;
    const vOf = (x: number) =>
      Math.round((min + (width > 0 ? (x / width) * (max - min) : 0)) / step) * step;

    const k: [SpringState, SpringState] = [
      { x: xOf(values[0]), v: 0 },
      { x: xOf(values[1]), v: 0 },
    ];
    const t: [number, number] = [k[0].x, k[1].x];
    const sw: [SpringState, SpringState] = [
      { x: 0, v: 0 },
      { x: 0, v: 0 },
    ];
    let held = -1;

    const syncAria = () => {
      handles.forEach((h, i) => {
        h.setAttribute("aria-valuenow", String(values[i]));
        h.setAttribute("aria-valuetext", cbRef.current.format(values[i]));
        h.setAttribute("aria-valuemin", String(i === 0 ? min : values[0]));
        h.setAttribute("aria-valuemax", String(i === 0 ? values[1] : max));
      });
    };

    const draw = () => {
      const a = k[0].x;
      const b = k[1].x;
      fill.style.transform = `translateX(${a.toFixed(2)}px) scaleX(${Math.max(0, b - a).toFixed(2)})`;
      knobs.forEach((knob, i) => {
        knob.style.transform = `translateX(${k[i].x.toFixed(2)}px) scale(${(1 + 0.16 * sw[i].x).toFixed(4)})`;
        handles[i].style.transform = `translateX(${k[i].x.toFixed(2)}px)`;
      });
    };

    const loop = createLoop((dt) => {
      let settled = true;
      k.forEach((s, i) => {
        const targetSwell = held === i ? 1 : 0;
        if (prefersReducedMotion()) {
          s.x = t[i];
          s.v = 0;
          sw[i].x = targetSwell;
        } else {
          stepSpring(s, t[i], 32, 1, dt);
          stepSpring(sw[i], targetSwell, 24, 0.6, dt);
        }
        settled = settled && isSettled(s, t[i]) && isSettled(sw[i], targetSwell);
      });
      draw();
      return !settled;
    });

    const setIndex = (i: number, raw: number) => {
      const lo = i === 0 ? min : values[0];
      const hi = i === 0 ? values[1] : max;
      const next = Math.min(hi, Math.max(lo, raw));
      if (next === values[i]) return;
      values[i] = next;
      syncAria();
      cbRef.current.onValueChange?.([values[0], values[1]]);
    };

    const hold = (i: number) => {
      held = i;
      handles[i].focus({ preventScroll: true });
      root.setAttribute("data-active", "");
    };

    const onDown = (e: PointerEvent) => {
      if (disabledRef.current || e.button !== 0) return;
      e.preventDefault();
      const rect = track.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const d0 = Math.abs(px - k[0].x);
      const d1 = Math.abs(px - k[1].x);
      let idx = d0 < d1 ? 0 : d1 < d0 ? 1 : px < k[0].x ? 0 : 1;
      if (Math.abs(values[0] - values[1]) < 1e-9) idx = -1;
      root.setPointerCapture?.(e.pointerId);
      const x0 = px;
      const moveTo = (ev: PointerEvent) => {
        const x = Math.min(width, Math.max(0, ev.clientX - rect.left));
        if (idx < 0) {
          if (Math.abs(x - x0) < 2) return;
          idx = x < x0 ? 0 : 1;
          hold(idx);
        }
        setIndex(idx, vOf(x));
        t[idx] = idx === 0 ? Math.min(x, k[1].x) : Math.max(x, k[0].x);
        loop.kick();
      };
      if (idx >= 0) hold(idx);
      moveTo(e);
      const onUp = () => {
        if (idx >= 0) t[idx] = xOf(values[idx]);
        held = -1;
        root.removeAttribute("data-active");
        loop.kick();
        root.removeEventListener("pointermove", moveTo);
        root.removeEventListener("pointerup", onUp);
        root.removeEventListener("pointercancel", onUp);
      };
      root.addEventListener("pointermove", moveTo);
      root.addEventListener("pointerup", onUp);
      root.addEventListener("pointercancel", onUp);
    };

    const keyListeners = handles.map((h, i) => {
      const handler = (e: KeyboardEvent) => {
        if (disabledRef.current) return;
        const next = sliderKeyDelta(e, values[i], min, max, step);
        if (next === undefined) return;
        e.preventDefault();
        setIndex(i, next);
        t[i] = xOf(values[i]);
        loop.kick();
      };
      h.addEventListener("keydown", handler);
      return () => h.removeEventListener("keydown", handler);
    });

    root.addEventListener("pointerdown", onDown);
    const stopResize = observeResize(track, () => {
      width = track.clientWidth;
      t[0] = xOf(values[0]);
      t[1] = xOf(values[1]);
      loop.kick();
    });

    syncAria();
    draw();
    root.setAttribute("data-ready", "");
    controllerRef.current = {
      getValues: () => [values[0], values[1]],
      set: (next) => {
        const lo = Math.min(max, Math.max(min, next[0]));
        const hi = Math.min(max, Math.max(lo, next[1]));
        values = [lo, hi];
        syncAria();
        t[0] = xOf(values[0]);
        t[1] = xOf(values[1]);
        loop.kick();
      },
    };

    return () => {
      loop.stop();
      stopResize();
      root.removeEventListener("pointerdown", onDown);
      for (const cleanup of keyListeners) cleanup();
      controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const v0 = value?.[0];
  const v1 = value?.[1];
  useEffect(() => {
    const ctrl = controllerRef.current;
    if (!ctrl || v0 === undefined || v1 === undefined) return;
    const [cur0, cur1] = ctrl.getValues();
    if (v0 !== cur0 || v1 !== cur1) ctrl.set([v0, v1]);
  }, [v0, v1]);

  const at = (i: 0 | 1) => clampFrac(init[i], min, max);
  return (
    <div
      ref={rootRef}
      data-slot="goo-range"
      data-odui-component="slider"
      data-disabled={disabled ? "" : undefined}
      className={cn("odui-gr", className)}
      style={{ "--a": at(0), "--b": at(1) } as CSSProperties}
    >
      <div className="odui-gr__track" />
      <div className="odui-gr__fill" />
      <div className="odui-gr__goo">
        <div className="odui-gr__knob" style={{ "--x": at(0) } as CSSProperties} />
        <div className="odui-gr__knob" style={{ "--x": at(1) } as CSSProperties} />
      </div>
      {([0, 1] as const).map((i) => (
        <div
          key={i}
          className="odui-gx-handle odui-gr__handle"
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={labels[i]}
          aria-disabled={disabled ? "true" : undefined}
          aria-valuenow={init[i]}
          aria-valuetext={format(init[i])}
          aria-valuemin={i === 0 ? min : init[0]}
          aria-valuemax={i === 0 ? init[1] : max}
          style={{ "--x": at(i) } as CSSProperties}
        />
      ))}
    </div>
  );
}

/* ============================================================================
 * 3. GooSteps (Stepped Bead Slider)
 * ========================================================================== */

const STEPS_INSET = 5;

export interface GooStepsProps {
  /** Step labels in order (minimum 2). */
  steps: readonly string[];
  /** Controlled selected step index. */
  value?: number;
  /** Initial uncontrolled step index. Defaults to `0`. */
  defaultValue?: number;
  onValueChange?: (index: number, step: string) => void;
  label?: string;
  className?: string;
}

export function GooSteps({
  steps,
  value,
  defaultValue = 0,
  onValueChange,
  label = "档位",
  className,
}: GooStepsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onValueChange);
  useIsoLayoutEffect(() => {
    onChangeRef.current = onValueChange;
  });

  const [init] = useState(() => {
    const list = steps.length >= 2 ? [...steps] : ["0", "1"];
    const clamped = Math.round(Math.min(list.length - 1, Math.max(0, value ?? defaultValue)));
    return { steps: list, value: clamped };
  });
  const count = init.steps.length;

  const controllerRef = useRef<{
    getValue: () => number;
    set: (i: number) => void;
  } | null>(null);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const track = root.querySelector<HTMLElement>(".odui-gst__track");
    const fill = root.querySelector<HTMLElement>(".odui-gst__fill");
    const knob = root.querySelector<HTMLElement>(".odui-gst__knob");
    const dots = [...root.querySelectorAll<HTMLElement>(".odui-gst__dot")];
    const labelBtns = [...root.querySelectorAll<HTMLButtonElement>(".odui-gst__label")];
    const handle = root.querySelector<HTMLElement>(".odui-gst__handle");
    if (!track || !fill || !knob || !handle) return;

    ensureGooFilters();

    let curIndex = init.value;
    let width = track.clientWidth;
    const xOf = (i: number) =>
      STEPS_INSET + (i / (count - 1)) * Math.max(0, width - 2 * STEPS_INSET);

    const k: SpringState = { x: xOf(curIndex), v: 0 };
    const sw: SpringState = { x: 0, v: 0 };
    let targetX = k.x;
    let pressed = false;

    const place = () => {
      dots.forEach((d, i) => {
        d.style.transform = `translateX(${xOf(i).toFixed(2)}px)`;
      });
      labelBtns.forEach((btn, i) => {
        btn.style.left = `${xOf(i).toFixed(2)}px`;
        btn.style.translate =
          i === 0
            ? `-${STEPS_INSET}px 0`
            : i === count - 1
              ? `calc(-100% + ${STEPS_INSET}px) 0`
              : "-50% 0";
      });
    };

    const draw = () => {
      const x = k.x;
      fill.style.transform = `translateX(${STEPS_INSET}px) scaleX(${Math.max(0, x - STEPS_INSET).toFixed(2)})`;
      const stretch = Math.min(0.35, Math.abs(k.v) / 2400);
      knob.style.transform = `translateX(${x.toFixed(2)}px) scale(${(1 + 0.12 * sw.x + stretch).toFixed(4)}, ${(1 + 0.12 * sw.x - stretch * 0.5).toFixed(4)})`;
      handle.style.transform = `translateX(${x.toFixed(2)}px)`;
      dots.forEach((d, i) => d.toggleAttribute("data-on", xOf(i) <= x + 0.5));
    };

    const loop = createLoop((dt) => {
      const targetSwell = pressed ? 1 : 0;
      if (prefersReducedMotion()) {
        k.x = targetX;
        k.v = 0;
        sw.x = targetSwell;
      } else {
        if (pressed) stepSpring(k, targetX, 30, 1, dt);
        else stepSpring(k, targetX, 22, 0.42, dt);
        stepSpring(sw, targetSwell, 24, 0.6, dt);
      }
      draw();
      return !(isSettled(k, targetX) && isSettled(sw, targetSwell));
    });

    const setIndex = (i: number, silent = false) => {
      const next = Math.round(Math.min(count - 1, Math.max(0, i)));
      if (next === curIndex && !silent) return;
      curIndex = next;
      handle.setAttribute("aria-valuenow", String(next));
      handle.setAttribute("aria-valuetext", init.steps[next]);
      labelBtns.forEach((btn, idx) => btn.toggleAttribute("data-on", idx === next));
      if (!silent) onChangeRef.current?.(next, init.steps[next]);
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as HTMLElement | null)?.closest(".odui-gst__label")) return;
      e.preventDefault();
      handle.focus({ preventScroll: true });
      root.setPointerCapture?.(e.pointerId);
      const rect = track.getBoundingClientRect();
      const moveTo = (ev: PointerEvent) => {
        const lo = xOf(0);
        const hi = xOf(count - 1);
        const x = Math.min(hi, Math.max(lo, ev.clientX - rect.left));
        targetX = x;
        const span = hi - lo;
        setIndex(span > 0 ? Math.round(((x - lo) / span) * (count - 1)) : 0);
        loop.kick();
      };
      pressed = true;
      root.setAttribute("data-active", "");
      moveTo(e);
      const onUp = () => {
        pressed = false;
        root.removeAttribute("data-active");
        targetX = xOf(curIndex);
        loop.kick();
        root.removeEventListener("pointermove", moveTo);
        root.removeEventListener("pointerup", onUp);
        root.removeEventListener("pointercancel", onUp);
      };
      root.addEventListener("pointermove", moveTo);
      root.addEventListener("pointerup", onUp);
      root.addEventListener("pointercancel", onUp);
    };

    const onKey = (e: KeyboardEvent) => {
      const next = sliderKeyDelta(e, curIndex, 0, count - 1, 1);
      if (next === undefined) return;
      e.preventDefault();
      setIndex(next);
      targetX = xOf(curIndex);
      loop.kick();
    };

    const labelListeners = labelBtns.map((btn, i) => {
      const handler = () => {
        handle.focus({ preventScroll: true });
        setIndex(i);
        targetX = xOf(curIndex);
        loop.kick();
      };
      btn.addEventListener("click", handler);
      return () => btn.removeEventListener("click", handler);
    });

    root.addEventListener("pointerdown", onDown);
    handle.addEventListener("keydown", onKey);
    const stopResize = observeResize(track, () => {
      width = track.clientWidth;
      place();
      targetX = xOf(curIndex);
      loop.kick();
    });

    place();
    setIndex(curIndex, true);
    draw();
    root.setAttribute("data-ready", "");
    controllerRef.current = {
      getValue: () => curIndex,
      set: (i) => {
        setIndex(i, true);
        targetX = xOf(curIndex);
        loop.kick();
      },
    };

    return () => {
      loop.stop();
      stopResize();
      root.removeEventListener("pointerdown", onDown);
      handle.removeEventListener("keydown", onKey);
      for (const cleanup of labelListeners) cleanup();
      controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const ctrl = controllerRef.current;
    if (ctrl && value !== undefined && value !== ctrl.getValue()) {
      ctrl.set(value);
    }
  }, [value]);

  const frac = (i: number) => i / (count - 1);
  return (
    <div
      ref={rootRef}
      data-slot="goo-steps"
      data-odui-component="slider"
      className={cn("odui-gst", className)}
      style={{ "--x": frac(init.value) } as CSSProperties}
    >
      <div className="odui-gst__track" />
      <div className="odui-gst__fill" />
      <div className="odui-gst__goo">
        {init.steps.map((_, i) => (
          <div
            key={i}
            className="odui-gst__dot"
            data-on={i <= init.value ? "" : undefined}
            style={{ "--x": frac(i) } as CSSProperties}
          />
        ))}
        <div className="odui-gst__knob" />
      </div>
      <div
        className="odui-gx-handle odui-gst__handle"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={count - 1}
        aria-valuenow={init.value}
        aria-valuetext={init.steps[init.value]}
      />
      <div className="odui-gst__labels">
        {init.steps.map((s, i) => (
          <button
            key={i}
            className="odui-gst__label"
            type="button"
            tabIndex={-1}
            data-on={i === init.value ? "" : undefined}
            style={{
              left: `calc(${STEPS_INSET}px + ${frac(i)} * (100% - ${2 * STEPS_INSET}px))`,
              translate:
                i === 0
                  ? `-${STEPS_INSET}px 0`
                  : i === count - 1
                    ? `calc(-100% + ${STEPS_INSET}px) 0`
                    : "-50% 0",
            }}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. GooLiquid (Full-Pill Liquid Bar)
 * ========================================================================== */

export interface GooLiquidProps {
  /** Controlled value (`0` – `100`). */
  value?: number;
  /** Initial uncontrolled value. Defaults to `50`. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  label?: string;
  className?: string;
  "data-preview-state"?: "focus";
}

export function GooLiquid({
  value,
  defaultValue = 50,
  onValueChange,
  label = "音量",
  className,
  "data-preview-state": previewState,
}: GooLiquidProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onValueChange);
  useIsoLayoutEffect(() => {
    onChangeRef.current = onValueChange;
  });

  const [init] = useState(() => Math.round(Math.min(100, Math.max(0, value ?? defaultValue))));
  const controllerRef = useRef<{
    getValue: () => number;
    set: (v: number) => void;
  } | null>(null);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const body = root.querySelector<HTMLElement>(".odui-gl__body");
    const head = root.querySelector<HTMLElement>(".odui-gl__head");
    const num = root.querySelector<HTMLElement>(".odui-gl__num");
    if (!body || !head || !num) return;

    ensureGooFilters();

    let curValue = init;
    let width = root.clientWidth;
    const xOf = (v: number) => (v / 100) * width;

    const b: SpringState = { x: xOf(curValue), v: 0 };
    const h: SpringState = { x: xOf(curValue), v: 0 };
    let targetX = b.x;

    const draw = () => {
      const diameter = head.offsetWidth || 64;
      body.style.transform = `scaleX(${Math.max(0, b.x + 24).toFixed(2)})`;
      const lead = h.x - diameter;
      const scale = 1 - Math.min(0.25, Math.abs(h.x - b.x) / 400);
      head.style.transform = `translateX(${lead.toFixed(2)}px) scale(${scale.toFixed(4)})`;
      head.style.opacity = h.x < 2 && b.x < 2 ? "0" : "1";
    };

    const loop = createLoop((dt) => {
      if (prefersReducedMotion()) {
        b.x = h.x = targetX;
        b.v = h.v = 0;
      } else {
        stepSpring(h, targetX, 34, 0.9, dt);
        stepSpring(b, targetX, 13, 0.62, dt);
      }
      draw();
      return !(isSettled(b, targetX) && isSettled(h, targetX));
    });

    const setValue = (raw: number, silent = false) => {
      const next = Math.round(Math.min(100, Math.max(0, raw)));
      if (next === curValue && !silent) return;
      curValue = next;
      num.textContent = String(next);
      root.setAttribute("aria-valuenow", String(next));
      root.toggleAttribute("data-muted", next === 0);
      if (!silent) onChangeRef.current?.(next);
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      focusFromPointer(root);
      root.setPointerCapture?.(e.pointerId);
      const rect = root.getBoundingClientRect();
      const moveTo = (ev: PointerEvent) => {
        const x = Math.min(width, Math.max(0, ev.clientX - rect.left));
        targetX = x;
        setValue(width > 0 ? (x / width) * 100 : 0);
        loop.kick();
      };
      root.setAttribute("data-active", "");
      moveTo(e);
      const onUp = () => {
        root.removeAttribute("data-active");
        targetX = xOf(curValue);
        loop.kick();
        root.removeEventListener("pointermove", moveTo);
        root.removeEventListener("pointerup", onUp);
        root.removeEventListener("pointercancel", onUp);
      };
      root.addEventListener("pointermove", moveTo);
      root.addEventListener("pointerup", onUp);
      root.addEventListener("pointercancel", onUp);
    };

    const onKey = (e: KeyboardEvent) => {
      const next = sliderKeyDelta(e, curValue, 0, 100, 1);
      if (next === undefined) return;
      e.preventDefault();
      setValue(next);
      targetX = xOf(curValue);
      loop.kick();
    };

    root.addEventListener("pointerdown", onDown);
    root.addEventListener("keydown", onKey);
    const stopResize = observeResize(root, () => {
      width = root.clientWidth;
      targetX = xOf(curValue);
      loop.kick();
    });

    setValue(curValue, true);
    draw();
    root.setAttribute("data-ready", "");
    controllerRef.current = {
      getValue: () => curValue,
      set: (v) => {
        setValue(v, true);
        targetX = xOf(curValue);
        loop.kick();
      },
    };

    return () => {
      loop.stop();
      stopResize();
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("keydown", onKey);
      controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const ctrl = controllerRef.current;
    if (ctrl && value !== undefined && value !== ctrl.getValue()) {
      ctrl.set(value);
    }
  }, [value]);

  return (
    <div
      ref={rootRef}
      data-slot="goo-liquid"
      data-odui-component="slider"
      data-preview-state={previewState}
      className={cn("odui-gl", className)}
      onBlur={clearPointerFocus}
      onKeyDown={clearPointerFocus}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={init}
      data-muted={init === 0 ? "" : undefined}
      style={{ "--p": init / 100 } as CSSProperties}
    >
      <div className="odui-gl__goo">
        <div className="odui-gl__body" />
        <div className="odui-gl__head" />
      </div>
      <span className="odui-gl__icon">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14 14.8135V9.18646C14 6.04126 14 4.46866 13.0747 4.0773C12.1494 3.68593 11.0603 4.79793 8.88232 7.02192C7.75439 8.17365 7.11085 8.42869 5.50604 8.42869C4.10257 8.42869 3.40084 8.42869 2.89675 8.77262C1.85035 9.48655 2.00852 10.882 2.00852 12C2.00852 13.118 1.85035 14.5134 2.89675 15.2274C3.40084 15.5713 4.10257 15.5713 5.50604 15.5713C7.11085 15.5713 7.75439 15.8264 8.88232 16.9781C11.0603 19.2021 12.1494 20.3141 13.0747 19.9227C14 19.5313 14 17.9587 14 14.8135Z" />
          <path className="odui-gl__wave" d="M17 9C17.6254 9.81968 18 10.8634 18 12C18 13.1366 17.6254 14.1803 17 15" />
          <path className="odui-gl__wave" d="M20 7C21.2508 8.36613 22 10.1057 22 12C22 13.8943 21.2508 15.6339 20 17" />
        </svg>
      </span>
      <span className="odui-gl__num">{init}</span>
    </div>
  );
}
