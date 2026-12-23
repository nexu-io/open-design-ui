import { Popover } from "@base-ui/react/popover";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactElement,
} from "react";
import { cn } from "./cn.js";
import type { PreviewState } from "./button.js";
import { usePortalTheme } from "./use-portal-theme.js";
import {
  Dropdown,
  DropdownContent,
  DropdownRadioGroup,
  DropdownRadioItem,
  DropdownTrigger,
} from "./dropdown.js";

const formats = ["Hex", "RGB", "HSL"] as const;
const common =
  "FFFFFF EDEDED BDBDBD A3A3A3 848484 5C5C5C 494949 353535 121212 FFD6D6 FFDFB8 FFF5A3 CCFFA3 A9F5EB A8DDFF C6C4FF E0BAFF FFC4E7 FF0000 FF8000 FFDD00 00FF08 00C4A4 0099FF 5350FF A232FF FF209B A51010 A34D00 A88D00 146200 006453 00598F 201899 63189C 9B145C".split(
    " ",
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
      .join(""),
).join(", ");

function linearChannel(channel: number) {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

// Pure white has relative luminance 1. Brighter colors than this threshold fail 4.5:1.
const maxLuminance = (1 + 0.05) / 4.5 - 0.05;
function drawCurve(h: number) {
  const points = [];
  for (let x = 0; x <= 100; x += 2) {
    let low = 0,
      high = 1;
    for (let i = 0; i < 11; i++) {
      const mid = (low + high) / 2;
      const [r, g, b] = channels(h, x / 100, mid).map(linearChannel);
      const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      if (luminance > maxLuminance) high = mid;
      else low = mid;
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

function normalizeHexDigits(hex: string) {
  const raw = hex.trim().replace(/^#/, "");
  if (/^[a-f\d]{3,4}$/i.test(raw)) {
    return raw
      .split("")
      .map((ch) => ch + ch)
      .join("");
  }
  return raw;
}

function parse(hex: string, opaque = false) {
  const normalized = normalizeHexDigits(hex);
  const parts = normalized.match(/../g)?.map((x) => parseInt(x, 16)) ?? [];
  if (parts.length >= 3 && parts.every(Number.isFinite)) {
    const alpha = opaque ? 100 : Math.round(((parts[3] ?? 255) * 100) / 255);
    return fromRGB(parts, alpha);
  }
  return fromRGB([153, 153, 153], 100);
}

function serialize({ h, s, v, a }: Color, opaque = false) {
  const effectiveAlpha = opaque ? 100 : a;
  return (
    channels(h, s, v).map(byte).join("") +
    (effectiveAlpha === 100 ? "" : byte((255 * effectiveAlpha) / 100))
  );
}

function Field({
  label,
  value,
  hex = false,
  opaque = false,
  onEdit,
  onCommitEdit,
  onCancelEdit,
}: {
  label: string;
  value: string | number;
  hex?: boolean;
  opaque?: boolean;
  onEdit: (text: string) => void;
  onCommitEdit?: () => void;
  onCancelEdit?: () => void;
}) {
  const [draft, setDraft] = useState<string>();
  const editedRef = useRef(false);
  const commitDraft = () => {
    const hadEdit = editedRef.current;
    editedRef.current = false;
    setDraft(undefined);
    if (hadEdit) onCommitEdit?.();
  };
  return (
    <input
      aria-label={label}
      value={draft ?? value}
      autoComplete="off"
      maxLength={hex ? (opaque ? 7 : 9) : 3}
      inputMode={hex ? "text" : "numeric"}
      onFocus={(e) => e.target.select()}
      onBlur={commitDraft}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          commitDraft();
          e.currentTarget.blur();
          return;
        }
        if (e.key === "Escape" && draft !== undefined) {
          e.preventDefault();
          e.stopPropagation();
          const hadEdit = editedRef.current;
          editedRef.current = false;
          setDraft(undefined);
          if (hadEdit) onCancelEdit?.();
        }
      }}
      onChange={(e) => {
        const next = e.target.value;
        setDraft(next);
        const trimmed = next.trim();
        const valid = hex
          ? opaque
            ? /^#?(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(trimmed)
            : /^#?(?:[a-f\d]{3}|[a-f\d]{4}|[a-f\d]{6}|[a-f\d]{8})$/i.test(trimmed)
          : /^\d+$/.test(trimmed);
        if (valid) {
          editedRef.current = true;
          onEdit(trimmed);
        }
      }}
    />
  );
}

export interface ColorPickerLabels {
  trigger?: string;
  panel?: string;
  saturationPad?: (saturation: number, brightness: number) => string;
  eyedropper?: string;
  nativePicker?: string;
  hue?: string;
  alpha?: string;
  alphaPercent?: string;
  format?: (formatName: string) => string;
  formatMenu?: string;
  hex?: string;
  red?: string;
  green?: string;
  blue?: string;
  hslHue?: string;
  hslSaturation?: string;
  hslLightness?: string;
  swatches?: string;
}

export interface ColorPickerProps {
  value?: string;
  defaultValue?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Fires on every live update (dragging, sliders, typing, swatch pick). */
  onValueChange?: (hex: string) => void;
  /** Fires during continuous gestures (dragging, scrubbing, keyboard nudges, typing). */
  onPreview?: (hex: string) => void;
  /** Fires once when an edit settles (pointer release, blur, Enter, swatch/eyedropper pick, close). */
  onCommit?: (hex: string) => void;
  /** Fires when an active uncommitted edit is cancelled (pointer cancel or Escape). */
  onCancel?: (previousHex: string) => void;
  disabled?: boolean;
  /** Disable alpha editing and serialize opaque 6-digit HEX strings. */
  opaque?: boolean;
  /** Show the preset swatch grid below the fields. */
  showSwatches?: boolean;
  /** Override preset swatches (6- or 8-digit hex strings with or without leading `#`). */
  swatches?: readonly string[];
  /** Custom trigger element rendered via Base UI `Popover.Trigger`'s `render` prop. */
  trigger?: ReactElement;
  /** Optional localized ARIA labels for trigger, sliders, fields, and swatches. */
  labels?: ColorPickerLabels;
  label?: string;
  modal?: Popover.Root.Props["modal"];
  side?: Popover.Positioner.Props["side"];
  align?: Popover.Positioner.Props["align"];
  sideOffset?: number;
  container?: Popover.Portal.Props["container"];
  className?: string;
  "data-preview-state"?: PreviewState;
}

export function ColorPicker({
  value,
  defaultValue = "",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onValueChange,
  onPreview,
  onCommit,
  onCancel,
  disabled,
  opaque = false,
  showSwatches = true,
  swatches,
  trigger,
  labels,
  label,
  modal,
  side = "right",
  align = "start",
  sideOffset = 8,
  container,
  className,
  "data-preview-state": preview,
}: ColorPickerProps) {
  const triggerLabel = labels?.trigger ?? label ?? "修改颜色";
  const panelLabel = labels?.panel ?? "颜色选择器";
  const eyedropperLabel = labels?.eyedropper ?? "屏幕取色";
  const nativePickerLabel = labels?.nativePicker ?? "系统选色";
  const hueLabel = labels?.hue ?? "色相";
  const alphaLabel = labels?.alpha ?? "不透明度";
  const alphaPercentLabel = labels?.alphaPercent ?? "不透明度百分比";
  const formatMenuLabel = labels?.formatMenu ?? "颜色格式";
  const swatchesLabel = labels?.swatches ?? "常用颜色";
  const formatLabel = (name: string) => labels?.format?.(name) ?? `颜色格式，${name}`;
  const saturationPadLabel = (satPct: number, valPct: number) =>
    labels?.saturationPad?.(satPct, valPct) ??
    `饱和度 ${satPct}%，明度 ${valPct}%，方向键调整`;

  const [draft, setDraft] = useState(() => parse(value ?? defaultValue, opaque));
  const [editing, setEditing] = useState(false);
  const dirtyRef = useRef(false);
  const controlledCanonical =
    value === undefined ? undefined : serialize(parse(value, opaque), opaque);
  const color =
    value === undefined ||
    editing ||
    dirtyRef.current ||
    serialize(draft, opaque) === controlledCanonical
      ? draft
      : parse(value, opaque);
  const { h, s, v } = color;
  const a = opaque ? 100 : color.a;
  const key = serialize(color, opaque);
  const hex = key.slice(0, 6);

  const isControlledOpen = openProp !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen && !disabled);
  const open = (isControlledOpen ? openProp : uncontrolledOpen) && !disabled;
  const { ref: themeRef, theme } = usePortalTheme<HTMLButtonElement>(open);

  const colorRef = useRef(color);
  colorRef.current = color;
  const committedColorRef = useRef<Color>(color);
  const latestHexRef = useRef("#" + key);
  latestHexRef.current = "#" + key;
  const padRef = useRef<HTMLDivElement>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const abortedDragRef = useRef(false);

  useEffect(() => {
    if (!dirtyRef.current) {
      committedColorRef.current = color;
    }
  }, [color]);

  const setOpenState = (next: boolean) => {
    const resolved = next && !disabled;
    if (!isControlledOpen) setUncontrolledOpen(resolved);
    onOpenChange?.(resolved);
  };

  useEffect(() => {
    if (disabled && !isControlledOpen) setUncontrolledOpen(false);
  }, [disabled, isControlledOpen]);

  const [format, setFormat] = useState(0);
  const native = useRef<HTMLInputElement>(null);
  const curve = useMemo(() => drawCurve(h), [h]);

  const swatchList = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const entry of swatches ?? common) {
      const canonical = serialize(parse(entry, opaque), opaque);
      if (!seen.has(canonical)) {
        seen.add(canonical);
        list.push(canonical);
      }
    }
    return list;
  }, [swatches, opaque]);

  function abortActivePadDrag() {
    if (activePointerIdRef.current !== null) {
      abortedDragRef.current = true;
      const pointerId = activePointerIdRef.current;
      activePointerIdRef.current = null;
      if (padRef.current?.hasPointerCapture?.(pointerId)) {
        padRef.current.releasePointerCapture(pointerId);
      }
    }
  }

  function beginGesture() {
    if (!dirtyRef.current) {
      committedColorRef.current = colorRef.current;
    }
  }

  function applyUpdate(part: Partial<Color>, commitImmediately = false) {
    if (!dirtyRef.current) {
      committedColorRef.current = colorRef.current;
    }
    const next: Color = {
      ...colorRef.current,
      ...part,
      ...(opaque ? { a: 100 } : {}),
    };
    const code = "#" + serialize(next, opaque);
    colorRef.current = next;
    latestHexRef.current = code;
    setDraft(next);
    onPreview?.(code);
    onValueChange?.(code);
    if (commitImmediately) {
      const committedBefore = "#" + serialize(committedColorRef.current, opaque);
      committedColorRef.current = next;
      dirtyRef.current = false;
      setEditing(false);
      if (code !== committedBefore) {
        onCommit?.(code);
      }
    } else {
      dirtyRef.current = true;
      setEditing(true);
    }
  }

  function flushCommit() {
    if (!dirtyRef.current) return;
    const before = "#" + serialize(committedColorRef.current, opaque);
    const next = latestHexRef.current;
    committedColorRef.current = colorRef.current;
    dirtyRef.current = false;
    setEditing(false);
    if (next !== before) {
      onCommit?.(next);
    }
  }

  function cancelGesture() {
    if (!dirtyRef.current) return;
    const previous = committedColorRef.current;
    const previousHex = "#" + serialize(previous, opaque);
    dirtyRef.current = false;
    setEditing(false);
    colorRef.current = previous;
    latestHexRef.current = previousHex;
    setDraft(previous);
    onPreview?.(previousHex);
    onValueChange?.(previousHex);
    onCancel?.(previousHex);
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    applyUpdate({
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

  const fieldLabels = [
    [labels?.hex ?? "十六进制色值"],
    [labels?.red ?? "红", labels?.green ?? "绿", labels?.blue ?? "蓝"],
    [
      labels?.hslHue ?? "色相角度",
      labels?.hslSaturation ?? "饱和度百分比",
      labels?.hslLightness ?? "亮度百分比",
    ],
  ][format];

  function edit(i: number, x: string) {
    if (!format) {
      const normalized = normalizeHexDigits(x);
      const parsed = parse(x, opaque);
      applyUpdate({ ...parsed, ...(normalized.length === 6 ? { a } : {}) });
      return;
    }
    const parts = fields.map((n, j) =>
      i === j ? clamp(+x, format === 1 ? 255 : j ? 100 : 360) : +n,
    );
    if (format === 1) applyUpdate(fromRGB(parts, a, h));
    else {
      const l = parts[2] / 100,
        brightness = l + (parts[1] / 100) * Math.min(l, 1 - l);
      applyUpdate({ h: parts[0], v: brightness, s: brightness ? 2 * (1 - l / brightness) : 0 });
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
      applyUpdate(parse((await new Picker().open()).sRGBHex, opaque), true);
    } catch (error) {
      if ((error as Error).name !== "AbortError") native.current?.click();
    }
  }

  return (
    <Popover.Root
      open={open}
      modal={modal}
      onOpenChange={(next, details) => {
        if (!next) {
          if (details.reason === "escape-key" && dirtyRef.current) {
            abortActivePadDrag();
            cancelGesture();
          } else {
            flushCommit();
          }
        }
        setOpenState(next);
      }}
    >
      <Popover.Trigger
        ref={themeRef}
        render={trigger}
        disabled={disabled}
        data-slot="color-picker"
        data-odui-component="color-picker"
        data-preview-state={preview}
        className={trigger ? className : cn("odui-cp-trigger disabled:opacity-50", className)}
        aria-label={trigger ? undefined : triggerLabel}
        title={trigger ? undefined : triggerLabel + " #" + key}
        style={trigger ? undefined : ({ "--sample": "#" + key } as CSSProperties)}
      />
      <Popover.Portal container={container}>
        <Popover.Positioner
          data-theme={theme}
          side={side}
          align={align}
          sideOffset={sideOffset}
          collisionPadding={12}
          sticky
          className="z-50 data-[anchor-hidden]:invisible"
        >
          <Popover.Popup
            aria-label={panelLabel}
            className="odui-cp-panel"
            data-odui-component="color-picker-panel"
            data-opaque={opaque ? "true" : undefined}
            style={
              {
                "--chosen": "#" + hex,
                "--hue": "#" + channels(h, 1, 1).map(byte).join(""),
              } as CSSProperties
            }
          >
            <div
              ref={padRef}
              className="odui-cp-pad"
              role="group"
              tabIndex={0}
              aria-label={saturationPadLabel(Math.round(s * 100), Math.round(v * 100))}
              onPointerDown={(e) => {
                abortedDragRef.current = false;
                activePointerIdRef.current = e.pointerId;
                beginGesture();
                e.currentTarget.setPointerCapture(e.pointerId);
                move(e);
              }}
              onPointerMove={(e) => {
                if (abortedDragRef.current) return;
                if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
              }}
              onPointerUp={() => {
                activePointerIdRef.current = null;
                if (abortedDragRef.current) {
                  abortedDragRef.current = false;
                  return;
                }
                flushCommit();
              }}
              onPointerCancel={() => {
                activePointerIdRef.current = null;
                abortedDragRef.current = false;
                cancelGesture();
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape" && dirtyRef.current) {
                  e.preventDefault();
                  e.stopPropagation();
                  abortActivePadDrag();
                  cancelGesture();
                  return;
                }
                const step = e.shiftKey ? 0.1 : 0.01;
                const delta: Record<string, Partial<Color>> = {
                  ArrowLeft: { s: clamp(s - step) },
                  ArrowRight: { s: clamp(s + step) },
                  ArrowUp: { v: clamp(v + step) },
                  ArrowDown: { v: clamp(v - step) },
                };
                if (delta[e.key]) {
                  e.preventDefault();
                  beginGesture();
                  applyUpdate(delta[e.key]);
                }
              }}
              onKeyUp={(e) => {
                if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
                  flushCommit();
                }
              }}
              onBlur={() => flushCommit()}
            >
              <span
                className="odui-cp-dots"
                style={{ clipPath: "polygon(0 0,100% 0," + curve + ")" }}
              />
              <span
                className="odui-cp-cursor"
                style={
                  { "--cursor-x": s * 100 + "%", "--cursor-y": (1 - v) * 100 + "%" } as CSSProperties
                }
              />
            </div>
            <div className="odui-cp-tools" data-opaque={opaque ? "true" : undefined}>
              <button
                type="button"
                className="odui-cp-drop"
                aria-label={eyedropperLabel}
                onClick={sample}
              >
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
                aria-label={nativePickerLabel}
                value={"#" + hex}
                onChange={(e) => applyUpdate(parse(e.target.value, opaque), true)}
              />
              <input
                type="range"
                className="odui-cp-hue"
                style={{ "--spectrum": hueSpectrum } as CSSProperties}
                max={360}
                aria-label={hueLabel}
                value={h}
                onPointerDown={() => beginGesture()}
                onChange={(e) => applyUpdate({ h: +e.target.value })}
                onPointerUp={() => flushCommit()}
                onPointerCancel={() => cancelGesture()}
                onKeyUp={() => flushCommit()}
                onBlur={() => flushCommit()}
              />
              {!opaque && (
                <input
                  type="range"
                  className="odui-cp-alpha"
                  max={100}
                  aria-label={alphaLabel}
                  value={a}
                  onPointerDown={() => beginGesture()}
                  onChange={(e) => applyUpdate({ a: +e.target.value })}
                  onPointerUp={() => flushCommit()}
                  onPointerCancel={() => cancelGesture()}
                  onKeyUp={() => flushCommit()}
                  onBlur={() => flushCommit()}
                />
              )}
            </div>
            <div className="odui-cp-fields" data-opaque={opaque ? "true" : undefined}>
              <Dropdown>
                <DropdownTrigger
                  aria-label={formatLabel(formats[format])}
                  className="min-h-7 justify-between gap-0 border-0 bg-transparent px-1 py-0 text-step-13 font-normal"
                >
                  {formats[format]}
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </DropdownTrigger>
                <DropdownContent aria-label={formatMenuLabel} data-theme={theme} className="min-w-24">
                  <DropdownRadioGroup value={format} onValueChange={setFormat}>
                    {formats.map((name, i) => (
                      <DropdownRadioItem key={name} value={i}>
                        {name}
                      </DropdownRadioItem>
                    ))}
                  </DropdownRadioGroup>
                </DropdownContent>
              </Dropdown>
              <div className="odui-cp-values">
                {fields.map((n, i) => (
                  <Field
                    key={format + "-" + i}
                    value={n}
                    label={fieldLabels[i]}
                    hex={!format}
                    opaque={opaque}
                    onEdit={(x) => edit(i, x)}
                    onCommitEdit={() => flushCommit()}
                    onCancelEdit={() => cancelGesture()}
                  />
                ))}
              </div>
              {!opaque && (
                <label>
                  <Field
                    label={alphaPercentLabel}
                    value={a}
                    onEdit={(x) => applyUpdate({ a: clamp(+x, 100) })}
                    onCommitEdit={() => flushCommit()}
                    onCancelEdit={() => cancelGesture()}
                  />
                  %
                </label>
              )}
            </div>
            {showSwatches && swatchList.length > 0 && (
              <div className="odui-cp-library" role="group" aria-label={swatchesLabel}>
                <div className="odui-cp-swatches">
                  {swatchList.map((x) => (
                    <button
                      type="button"
                      key={x}
                      aria-label={"#" + x}
                      title={"#" + x}
                      aria-pressed={x === key}
                      onClick={() => applyUpdate(parse(x, opaque), true)}
                      style={{ "--swatch": "#" + x } as CSSProperties}
                    />
                  ))}
                </div>
              </div>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
