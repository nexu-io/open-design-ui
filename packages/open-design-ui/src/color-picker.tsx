import { Popover } from "@base-ui/react/popover";
import { useEffect, useMemo, useState, useRef, type CSSProperties, type PointerEvent } from "react";
import { cn } from "./cn.js";
import type { PreviewState } from "./button.js";
import { usePortalTheme } from "./use-portal-theme.js";
const common =
  "FFFFFF EDEDED BDBDBD A3A3A3 848484 5C5C5C 494949 353535 121212 FFD6D6 FFDFB8 FFF5A3 CCFFA3 A9F5EB A8DDFF C6C4FF E0BAFF FFC4E7 FF0000 FF8000 FFDD00 00FF08 00C4A4 0099FF 5350FF A232FF FF209B A51010 A34D00 A88D00 146200 006453 00598F 201899 63189C 9B145C".split(
    " "
  );
const clamp = (n: number, max = 1) => Math.min(max, Math.max(0, n));
const byte = (n: number) => Math.round(n).toString(16).padStart(2, "0").toUpperCase();
function channels(h: number, s: number, v: number) {
  return [5, 3, 1].map((n) => {
    const k = (n + h / 60) % 6;
    return 255 * v * (1 - s * clamp(Math.min(k, 4 - k)));
  });
}
// Keep the slider stops aligned with the actual HSV conversion, including the wrap at 360°.
const hueSpectrum = Array.from(
  { length: 7 },
  (_, step) =>
    "#" +
    channels(step * 60, 1, 1)
      .map(byte)
      .join("")
).join(", ");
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
          [0.2126, 0.7152, 0.0722][j] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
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
        60 *
          (top === r ? (g - b) / range : top === g ? 2 + (b - r) / range : 4 + (r - g) / range)) %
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
function pageColors(doc: Document) {
  const result = new Set<string>();
  // Bound traversal itself, even on pages with very few matching elements or distinct colors.
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_ELEMENT);
  for (let visited = 0; visited < 200; visited++) {
    const node = visited === 0 ? doc.body : (walker.nextNode() as Element | null);
    if (!node) break;
    if (
      !node.matches("body,header,button,a,h2,p,code,label,span") ||
      node.closest(".odui-cp-panel")
    ) {
      continue;
    }
    const style = getComputedStyle(node);
    for (const key of [style.color, style.backgroundColor, style.borderTopColor]) {
      const rgb = /^rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)$/.exec(key);
      if (!rgb) continue;
      result.add(rgb.slice(1).map(Number).map(byte).join(""));
      if (result.size === 36) return [...result];
    }
  }
  return [...result];
}
function Field({
  label,
  value,
  hex = false,
  onEdit,
}: {
  label: string;
  value: string | number;
  hex?: boolean;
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
    />
  );
}
export interface ColorPickerProps {
  value?: string;
  defaultValue?: string;
  defaultOpen?: boolean;
  onValueChange?: (hex: string) => void;
  disabled?: boolean;
  label?: string;
  className?: string;
  "data-preview-state"?: PreviewState;
}
export function ColorPicker({
  value,
  defaultValue = "",
  defaultOpen = false,
  onValueChange,
  disabled,
  label = "修改颜色",
  className,
  "data-preview-state": preview,
}: ColorPickerProps) {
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
  const [open, setOpen] = useState(defaultOpen && !disabled);
  const { ref: themeRef, theme } = usePortalTheme<HTMLButtonElement>(open && !disabled);
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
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
  ][format];
  function edit(i: number, x: string) {
    if (!format) {
      update({ ...parse(x), ...(x.replace("#", "").length === 6 ? { a } : {}) }, true);
      return;
    }
    const parts = fields.map((n, j) =>
      i === j ? clamp(+x, format === 1 ? 255 : j ? 100 : 360) : +n
    );
    if (format === 1) update(fromRGB(parts, a, h));
    else {
      const l = parts[2] / 100,
        brightness = l + (parts[1] / 100) * Math.min(l, 1 - l);
      update({ h: parts[0], v: brightness, s: brightness ? 2 * (1 - l / brightness) : 0 });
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
  return (
    <Popover.Root
      open={open && !disabled}
      onOpenChange={(next) => {
        setOpen(next && !disabled);
        if (!next) remember(key);
      }}
    >
      <Popover.Trigger
        ref={themeRef}
        disabled={disabled}
        data-slot="color-picker"
        data-odui-component="color-picker"
        data-preview-state={preview}
        className={cn("odui-cp-trigger disabled:opacity-50", className)}
        aria-label={label}
        title={label + " #" + key}
        style={{ "--sample": "#" + key } as CSSProperties}
      />
      <Popover.Portal>
        <Popover.Positioner
          data-theme={theme}
          side="right"
          align="start"
          sideOffset={8}
          collisionPadding={12}
          className="z-50"
        >
          <Popover.Popup
            aria-label="颜色选择器"
            className="odui-cp-panel"
            data-odui-component="color-picker-panel"
            style={
              {
                "--chosen": "#" + hex,
                "--hue": "#" + channels(h, 1, 1).map(byte).join(""),
              } as CSSProperties
            }
          >
            <div
              className="odui-cp-pad"
              role="group"
              tabIndex={0}
              aria-label={
                "饱和度 " + Math.round(s * 100) + "%，明度 " + Math.round(v * 100) + "%，方向键调整"
              }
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
                  update(delta[e.key]);
                }
              }}
            >
              <span
                className="odui-cp-dots"
                style={{ clipPath: "polygon(0 0,100% 0," + curve + ")" }}
              />
              <span
                className="odui-cp-cursor"
                style={{ left: s * 100 + "%", top: (1 - v) * 100 + "%" }}
              />
            </div>
            <div className="odui-cp-tools">
              <button type="button" className="odui-cp-drop" aria-label="屏幕取色" onClick={sample}>
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="m10 5 9 9m-7-7 4-4a3 3 0 0 1 5 5l-4 4M12 8l-9 9v4h4l9-9" />
                </svg>
              </button>
              <input
                ref={native}
                hidden
                type="color"
                aria-label="系统选色"
                value={"#" + hex}
                onChange={(e) => update(parse(e.target.value), true)}
              />
              <input
                type="range"
                className="odui-cp-hue"
                style={{ "--spectrum": hueSpectrum } as CSSProperties}
                max={360}
                aria-label="色相"
                value={h}
                onChange={(e) => update({ h: +e.target.value })}
              />
              <input
                type="range"
                className="odui-cp-alpha"
                max={100}
                aria-label="不透明度"
                value={a}
                onChange={(e) => update({ a: +e.target.value })}
              />
            </div>
            <div className="odui-cp-fields">
              <select
                aria-label="颜色格式"
                value={format}
                onChange={(e) => setFormat(+e.target.value)}
              >
                {["Hex", "RGB", "HSL"].map((f, i) => (
                  <option key={f} value={i}>
                    {f}
                  </option>
                ))}
              </select>
              <div className="odui-cp-values">
                {fields.map((n, i) => (
                  <Field
                    key={format + "-" + i}
                    value={n}
                    label={
                      [
                        ["十六进制色值"],
                        ["红", "绿", "蓝"],
                        ["色相角度", "饱和度百分比", "亮度百分比"],
                      ][format][i]
                    }
                    hex={!format}
                    onEdit={(x) => edit(i, x)}
                  />
                ))}
              </div>
              <label>
                <Field
                  label="不透明度百分比"
                  value={a}
                  onEdit={(x) => update({ a: clamp(+x, 100) })}
                />
                %
              </label>
            </div>
            <div className="odui-cp-library">
              <select
                aria-label="色板"
                value={library}
                onChange={(e) => {
                  const next = Number(e.currentTarget.value);
                  if (next === 0 && palette === null) {
                    setPalette(pageColors(e.currentTarget.ownerDocument));
                  }
                  remember(key);
                  setLibrary(next);
                }}
              >
                {["在此页面", "常用颜色", "最近使用"].map((f, i) => (
                  <option key={f} value={i}>
                    {f}
                  </option>
                ))}
              </select>
              <div className="odui-cp-swatches">
                {[palette ?? [], common, recent][library].map((x) => (
                  <button
                    type="button"
                    key={x}
                    aria-label={"#" + x}
                    title={"#" + x}
                    aria-pressed={x === key}
                    onClick={() => update(parse(x), true)}
                    style={{ "--swatch": "#" + x } as CSSProperties}
                  />
                ))}
              </div>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
