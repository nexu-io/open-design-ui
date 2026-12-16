import { Popover } from "@base-ui/react/popover";
import {
  forwardRef,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

const common =
  "FFFFFF EDEDED BDBDBD A3A3A3 848484 5C5C5C 494949 353535 121212 FFD6D6 FFDFB8 FFF5A3 CCFFA3 A9F5EB A8DDFF C6C4FF E0BAFF FFC4E7 FF0000 FF8000 FFDD00 00FF08 00C4A4 0099FF 5350FF A232FF FF209B A51010 A34D00 A88D00 146200 006453 00598F 201899 63189C 9B145C".split(
    " "
  );
const clamp = (n: number, max = 1) => Math.min(max, Math.max(0, n));
const byte = (n: number) => Math.round(n).toString(16).padStart(2, "0").toUpperCase();

const CHECKER_BG =
  "repeating-conic-gradient(var(--color-transparency-dark) 0 25%, var(--color-transparency-light) 0 50%) 0 0 / 12px 12px";

const THUMB_CLASSES = cn(
  "appearance-none block min-w-0 w-full h-4 p-0 m-0 border-0 rounded-full cursor-pointer",
  "shadow-[inset_0_0_0_1px_var(--od-border-subtle)]",
  "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:box-border [&::-webkit-slider-thumb]:size-[18px] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-(--color-transparency-light) [&::-webkit-slider-thumb]:bg-(--knob) [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_var(--od-border-subtle),var(--od-shadow-sm),inset_0_0_0_1px_var(--od-border-subtle)]",
  "[&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:size-[18px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-(--color-transparency-light) [&::-moz-range-thumb]:bg-(--knob) [&::-moz-range-thumb]:shadow-[0_0_0_1px_var(--od-border-subtle),var(--od-shadow-sm),inset_0_0_0_1px_var(--od-border-subtle)]"
);

function channels(h: number, s: number, v: number) {
  return [5, 3, 1].map((n) => {
    const k = (n + h / 60) % 6;
    return 255 * v * (1 - s * clamp(Math.min(k, 4 - k)));
  });
}

// Trace the 4.5:1 contrast threshold against white in the HSV plane.
function drawCurve(h: number) {
  const points = [];
  for (let x = 0; x <= 100; x += 2) {
    let low = 0,
      high = 1;
    for (let i = 0; i < 11; i++) {
      const luminance = channels(h, x / 100, (low + high) / 2).reduce((sum, channel, j) => {
        const c = channel / 255;
        return (
          sum +
          [0.2126, 0.7152, 0.0722][j]! * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
        );
      }, 0);
      if (luminance > 1.05 / 4.5 - 0.05) high = (low + high) / 2;
      else low = (low + high) / 2;
    }
    points.push([x, ((1 - high) * 100).toFixed(2)]);
  }

  return points
    .map(([x, y]) => x + "% " + y + "%")
    .reverse()
    .join(",");
}

function fromRGB([r, g, b]: number[], a = 100, h = 0) {
  const top = Math.max(r, g, b),
    range = top - Math.min(r, g, b);
  if (range)
    h =
      (360 +
        60 * (top === r ? (g - b) / range : top === g ? 2 + (b - r) / range : 4 + (r - g) / range)) %
      360;
  return { h, s: top ? range / top : 0, v: top / 255, a };
}

type Color = ReturnType<typeof fromRGB>;

function parse(hex: string) {
  const parts =
    hex
      .replace(/^#/, "")
      .match(/../g)
      ?.map((x) => parseInt(x, 16)) ?? [];
  return parts.length >= 3 && parts.every(Number.isFinite)
    ? fromRGB(parts, Math.round(((parts[3] ?? 255) * 100) / 255))
    : fromRGB([153, 153, 153]);
}

function serialize({ h, s, v, a }: Color) {
  return channels(h, s, v).map(byte).join("") + (a === 100 ? "" : byte((255 * a) / 100));
}

function pageColors() {
  if (typeof document === "undefined" || typeof getComputedStyle === "undefined") return [];
  const result = new Set<string>();
  for (const node of document.querySelectorAll("body,header,button,a,h2,p,code,label,span")) {
    const style = getComputedStyle(node);
    for (const key of [style.color, style.backgroundColor, style.borderTopColor]) {
      const values = key.match(/[\d.]+/g)?.map(Number);
      if (values?.length === 3) result.add(values.map(byte).join(""));
    }
    if (result.size >= 36) break;
  }
  return [...result];
}

function Field({
  label,
  value,
  hex = false,
  className,
  onEdit,
}: {
  label: string;
  value: string | number;
  hex?: boolean;
  className?: string;
  onEdit: (text: string) => void;
}) {
  const [draft, setDraft] = useState<string>();
  return (
    <input
      aria-label={label}
      value={draft ?? value}
      autoComplete="off"
      maxLength={hex ? 9 : 3}
      inputMode={hex ? "text" : "numeric"}
      onFocus={(e) => e.target.select()}
      onBlur={() => setDraft(undefined)}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      onChange={(e) => {
        const next = e.target.value;
        setDraft(next);
        if (hex ? /^#?(?:[a-f\d]{6}|[a-f\d]{8})$/i.test(next) : /^\d+$/.test(next)) onEdit(next);
      }}
      className={cn(
        "min-w-0 w-full h-full border-0 bg-transparent px-0.5 text-center font-sans text-step-13 text-text-0 rounded-(--od-radius-xs) outline-hidden focus-visible:outline-1 focus-visible:outline-ring",
        hex && "text-left pl-2",
        className
      )}
    />
  );
}

export interface ColorPickerProps {
  value?: string;
  defaultValue?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onValueChange?: (hex: string) => void;
  disabled?: boolean;
  label?: string;
  className?: string;
  "data-preview-state"?: PreviewState;
}

export const ColorPicker = forwardRef<HTMLButtonElement, ColorPickerProps>(function ColorPicker(
  {
    value,
    defaultValue = "",
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    onValueChange,
    disabled = false,
    label = "修改颜色",
    className,
    "data-preview-state": preview,
  },
  ref
) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen && !disabled);
  const open = disabled ? false : controlledOpen ?? uncontrolledOpen;

  const [draft, setDraft] = useState(() => parse(value ?? defaultValue));
  const color =
    value === undefined || serialize(draft) === value.replace(/^#/, "").toUpperCase()
      ? draft
      : parse(value);
  const { h, s, v, a } = color;
  const key = serialize(color),
    hex = key.slice(0, 6);
  const [recent, setRecent] = useState([key]);
  const [palette, setPalette] = useState<string[] | null>(null);
  // Default to built-in common palette to avoid synchronous full-DOM getComputedStyle reflow on open.
  const [library, setLibrary] = useState(1);
  const [format, setFormat] = useState(0);
  const native = useRef<HTMLInputElement>(null);
  const curve = useMemo(() => drawCurve(h), [h]);

  function remember(next: string) {
    setRecent((list) => [next, ...list.filter((x) => x !== next)].slice(0, 36));
  }

  function update(part: Partial<Color>, save = false) {
    const next = { ...color, ...part };
    setDraft(next);
    const code = serialize(next);
    onValueChange?.("#" + code);
    if (save) remember(code);
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    update({
      s: clamp((e.clientX - rect.left) / rect.width),
      v: 1 - clamp((e.clientY - rect.top) / rect.height),
    });
  }

  const light = v * (1 - s / 2);
  const fields = [
    [hex],
    channels(h, s, v).map(Math.round),
    [
      Math.round(h),
      Math.round((100 * (v - light)) / (Math.min(light, 1 - light) || 1)),
      Math.round(100 * light),
    ],
  ][format]!;

  function edit(i: number, x: string) {
    if (!format) {
      update({ ...parse(x), ...(x.replace("#", "").length === 6 ? { a } : {}) }, true);
      return;
    }
    const parts = fields.map((n, j) => (i === j ? clamp(+x, format === 1 ? 255 : j ? 100 : 360) : +n));
    if (format === 1) update(fromRGB(parts, a, h));
    else {
      const l = parts[2]! / 100,
        brightness = l + (parts[1]! / 100) * Math.min(l, 1 - l);
      update({ h: parts[0]!, v: brightness, s: brightness ? 2 * (1 - l / brightness) : 0 });
    }
  }

  async function sample() {
    const Picker = (
      window as Window & { EyeDropper?: new () => { open(): Promise<{ sRGBHex: string }> } }
    ).EyeDropper;
    if (!Picker) {
      native.current?.click();
      return;
    }
    try {
      update(parse((await new Picker().open()).sRGBHex), true);
    } catch (error) {
      if ((error as Error).name !== "AbortError") native.current?.click();
    }
  }

  const hueHex = "#" + channels(h, 1, 1).map(byte).join("");
  const chosenHex = "#" + hex;
  const activeSwatches = library === 0 ? palette ?? [] : library === 1 ? common : recent;

  return (
    <Popover.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (disabled && nextOpen) return;
        if (controlledOpen === undefined) setUncontrolledOpen(nextOpen);
        if (!nextOpen) remember(key);
        else if (library === 0) setPalette(pageColors());
        onOpenChange?.(nextOpen);
      }}
    >
      <Popover.Trigger
        ref={ref}
        disabled={disabled}
        data-slot="color-picker"
        data-odui-component="color-picker"
        data-preview-state={preview}
        aria-label={label}
        title={label + " #" + key}
        style={
          {
            "--sample": "#" + key,
            background: `linear-gradient(var(--sample, var(--od-muted)), var(--sample, var(--od-muted))), ${CHECKER_BG}`,
          } as CSSProperties
        }
        className={cn(
          "block size-6 min-w-6 min-h-6 shrink-0 rounded-(--od-radius-xs) border-0 p-0 cursor-pointer",
          "shadow-[inset_0_0_0_1px_var(--od-border-strong)] transition-transform ease-out-quint duration-press",
          "enabled:hover:outline-1 enabled:hover:outline-border-selected enabled:hover:outline-offset-2",
          "data-[popup-open]:outline-1 data-[popup-open]:outline-border-selected data-[popup-open]:outline-offset-2",
          "data-[preview-state=hover]:outline-1 data-[preview-state=hover]:outline-border-selected data-[preview-state=hover]:outline-offset-2",
          "focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
          "data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-ring data-[preview-state=focus]:outline-offset-2",
          "enabled:active:scale-95 data-[preview-state=active]:scale-95",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          className
        )}
      />
      <Popover.Portal>
        <Popover.Positioner
          side="right"
          align="start"
          sideOffset={8}
          collisionPadding={12}
          className="z-50"
        >
          <Popover.Popup
            aria-label="颜色选择器"
            data-slot="color-picker-panel"
            data-odui-component="color-picker-panel"
            style={
              {
                "--chosen": chosenHex,
                "--hue": hueHex,
              } as CSSProperties
            }
            className={cn(
              "box-border w-[min(calc(100vw-24px),264px)] max-h-[min(var(--available-height,calc(100dvh-24px)),calc(100dvh-24px))] overflow-auto overscroll-contain",
              "m-0 rounded-2xl border-0 bg-raised p-1 pb-4 font-sans text-step-13 leading-snug text-text-0",
              "shadow-[0_0_0_1px_var(--od-border-subtle),var(--od-shadow-popover-v33)] outline-hidden"
            )}
          >
            {/* Physical HSV saturation/value plane */}
            <div
              role="group"
              tabIndex={0}
              aria-label={
                "饱和度 " + Math.round(s * 100) + "%，明度 " + Math.round(v * 100) + "%，方向键调整"
              }
              style={{
                background: `linear-gradient(transparent, black), linear-gradient(to right, white, ${hueHex})`,
              }}
              className="relative aspect-square cursor-crosshair touch-none rounded-(--r3) shadow-[inset_0_0_0_1px_var(--od-border-subtle)] outline-hidden focus-visible:outline-2 focus-visible:outline-ring"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                move(e);
              }}
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
              }}
              onKeyDown={(e) => {
                const step = e.shiftKey ? 0.1 : 0.01;
                const delta: Record<string, Partial<Color>> = {
                  ArrowLeft: { s: clamp(s - step) },
                  ArrowRight: { s: clamp(s + step) },
                  ArrowUp: { v: clamp(v + step) },
                  ArrowDown: { v: clamp(v - step) },
                };
                if (delta[e.key]) {
                  e.preventDefault();
                  update(delta[e.key]!);
                }
              }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
                style={{
                  clipPath: "polygon(0 0,100% 0," + curve + ")",
                  background:
                    "radial-gradient(circle, color-mix(in srgb, white 35%, transparent) 1px, transparent 1.2px) 2px 2px / 6px 6px",
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute box-border size-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-(--color-transparency-light) shadow-[0_0_0_1px_var(--od-border-subtle),var(--od-shadow-sm),inset_0_0_0_1px_var(--od-border-subtle)]"
                style={{
                  left: s * 100 + "%",
                  top: (1 - v) * 100 + "%",
                  backgroundColor: chosenHex,
                }}
              />
            </div>

            <div className="mx-3 my-3.5 grid grid-cols-[24px_1fr] items-center gap-3">
              <button
                type="button"
                aria-label="屏幕取色"
                onClick={sample}
                className="row-span-2 grid h-7 w-6 cursor-pointer place-items-center rounded-(--od-radius-xs) border-0 bg-transparent p-0 text-inherit hover:bg-hover focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-1"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="size-[18px]"
                >
                  <path d="m10 5 9 9m-7-7 4-4a3 3 0 0 1 5 5l-4 4M12 8l-9 9v4h4l9-9" />
                </svg>
              </button>
              <input
                ref={native}
                hidden
                type="color"
                aria-label="系统选色"
                value={chosenHex}
                onChange={(e) => update(parse(e.target.value), true)}
              />
              <input
                type="range"
                max={360}
                aria-label="色相"
                value={h}
                onChange={(e) => update({ h: +e.target.value })}
                style={
                  {
                    "--knob": hueHex,
                    background:
                      "linear-gradient(to right, red, yellow, lime, cyan, blue, magenta, red)",
                  } as CSSProperties
                }
                className={THUMB_CLASSES}
              />
              <input
                type="range"
                max={100}
                aria-label="不透明度"
                value={a}
                onChange={(e) => update({ a: +e.target.value })}
                style={
                  {
                    "--knob": chosenHex,
                    background: `linear-gradient(to right, transparent, ${chosenHex}), ${CHECKER_BG}`,
                  } as CSSProperties
                }
                className={THUMB_CLASSES}
              />
            </div>

            <div className="mx-1 grid grid-cols-[58px_1fr_54px] items-center">
              <select
                aria-label="颜色格式"
                value={format}
                onChange={(e) => setFormat(+e.target.value)}
                className="h-7 cursor-pointer border-0 bg-transparent font-sans text-step-13 text-inherit"
              >
                {["Hex", "RGB", "HSL"].map((f, i) => (
                  <option key={f} value={i}>
                    {f}
                  </option>
                ))}
              </select>
              <div className="ml-2 flex h-7 min-w-0 items-center overflow-hidden rounded-l-(--r2) bg-(--od-inset) divide-x divide-(--od-raised)">
                {fields.map((n, i) => (
                  <Field
                    key={format + "-" + i}
                    value={n}
                    label={
                      [["十六进制色值"], ["红", "绿", "蓝"], ["色相角度", "饱和度百分比", "亮度百分比"]][
                        format
                      ]![i]!
                    }
                    hex={!format}
                    onEdit={(x) => edit(i, x)}
                  />
                ))}
              </div>
              <label className="flex h-7 min-w-0 items-center rounded-r-(--r2) border-l border-(--od-raised) bg-(--od-inset) pr-1 text-text-1">
                <Field
                  label="不透明度百分比"
                  value={a}
                  className="px-0"
                  onEdit={(x) => update({ a: clamp(+x, 100) })}
                />
                %
              </label>
            </div>

            <div className="-mx-1 mt-4 border-t border-(--od-border-subtle) px-4 pt-3">
              <select
                aria-label="色板"
                value={library}
                onChange={(e) => {
                  const next = +e.target.value;
                  remember(key);
                  if (next === 0) setPalette(pageColors());
                  setLibrary(next);
                }}
                className="h-7 cursor-pointer border-0 bg-transparent font-sans text-step-13 text-inherit"
              >
                {["在此页面", "常用颜色", "最近使用"].map((f, i) => (
                  <option key={f} value={i}>
                    {f}
                  </option>
                ))}
              </select>
              <div className="mt-2.5 grid max-h-[108px] grid-cols-9 gap-2 overflow-auto p-0.5">
                {activeSwatches.map((x) => (
                  <button
                    type="button"
                    key={x}
                    aria-label={"#" + x}
                    title={"#" + x}
                    aria-pressed={x === key}
                    onClick={() => update(parse(x), true)}
                    style={{
                      background: `linear-gradient(#${x}, #${x}), ${CHECKER_BG}`,
                    }}
                    className={cn(
                      "relative aspect-square min-w-0 cursor-pointer rounded-(--od-radius-xs) border-0 p-0",
                      "shadow-[inset_0_0_0_1px_var(--od-border-strong)]",
                      "hover:outline-1 hover:outline-text-0 hover:outline-offset-1",
                      "focus-visible:outline-1 focus-visible:outline-text-0 focus-visible:outline-offset-1",
                      "aria-pressed:outline-1 aria-pressed:outline-text-0 aria-pressed:outline-offset-1"
                    )}
                  />
                ))}
              </div>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
});
ColorPicker.displayName = "ColorPicker";
