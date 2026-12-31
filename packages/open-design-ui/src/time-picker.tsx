import { Popover } from "@base-ui/react/popover";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";
import { usePortalTheme } from "./use-portal-theme.js";

/** Local wall-clock time in `HH:mm:ss` (or `HH:mm` when `showSeconds` is false), or `null` when empty. */
export type TimePickerValue = string | null;

export const timePickerHeights = { small: 28, default: 32, large: 38 } as const;
export type TimePickerSize = keyof typeof timePickerHeights;

export interface TimePickerProps {
  /** Control height preset matching Input & Select (`28 / 32 / 38px`, default `"large"` 38px). */
  size?: TimePickerSize;
  /** Controlled time string (`"HH:mm:ss"` or `"HH:mm"`), or `null` when empty. */
  value?: TimePickerValue;
  /** Initial uncontrolled time string. */
  defaultValue?: TimePickerValue;
  /** Called when the user confirms a time, picks "此刻", presses Enter, or clears the value. */
  onValueChange?: (value: TimePickerValue) => void;
  /** Placeholder shown when no time is selected. */
  placeholder?: string;
  /** Accessible name for the input and popup. */
  label?: string;
  /** Whether to show the seconds column (`HH:mm:ss` vs `HH:mm`). Defaults to `true`. */
  showSeconds?: boolean;
  /** Interval between hour options. Defaults to `1`. */
  hourStep?: number;
  /** Interval between minute options. Defaults to `1`. */
  minuteStep?: number;
  /** Interval between second options. Defaults to `1`. */
  secondStep?: number;
  /** Show a clear button when a value is present. Defaults to `true`. */
  allowClear?: boolean;
  /** Show the "此刻" shortcut button in the footer. Defaults to `true`. */
  showNow?: boolean;
  /** Open the popup on initial mount. */
  defaultOpen?: boolean;
  disabled?: boolean;
  /** Locale for built-in labels and buttons. Defaults to `"zh-CN"`. */
  locale?: "zh-CN" | "en";
  className?: string;
  "data-preview-state"?: PreviewState;
}

interface TimeParts {
  hour: number;
  minute: number;
  second: number;
}

const CELL_HEIGHT = 32;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatTime(parts: TimeParts, showSeconds: boolean): string {
  return showSeconds
    ? `${pad2(parts.hour)}:${pad2(parts.minute)}:${pad2(parts.second)}`
    : `${pad2(parts.hour)}:${pad2(parts.minute)}`;
}

function parseTime(raw: string | null | undefined, showSeconds: boolean): TimeParts | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const match = showSeconds
    ? /^(\d{1,2}):(\d{2}):(\d{2})$/.exec(trimmed)
    : /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = match[3] !== undefined ? Number(match[3]) : 0;
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59) {
    return null;
  }
  return { hour, minute, second };
}

function currentTimeParts(): TimeParts {
  const now = new Date();
  return {
    hour: now.getHours(),
    minute: now.getMinutes(),
    second: now.getSeconds(),
  };
}

function buildOptions(max: number, rawStep: number): number[] {
  const step = Math.max(1, Math.floor(rawStep));
  const list: number[] = [];
  for (let i = 0; i < max; i += step) list.push(i);
  return list;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function TimePicker({
  size = "large",
  value,
  defaultValue = null,
  onValueChange,
  placeholder,
  label,
  showSeconds = true,
  hourStep = 1,
  minuteStep = 1,
  secondStep = 1,
  allowClear = true,
  showNow = true,
  defaultOpen = false,
  disabled = false,
  locale = "zh-CN",
  className,
  "data-preview-state": previewState,
}: TimePickerProps) {
  const isEn = locale === "en";
  const resolvedLabel = label ?? (isEn ? "Select time" : "选择时间");
  const resolvedPlaceholder = placeholder ?? (isEn ? "Select time" : "请选择时间");
  const nowText = isEn ? "Now" : "此刻";
  const confirmText = isEn ? "OK" : "确定";
  const clearLabel = isEn ? "Clear time" : "清空时间";
  const toggleLabel = isEn ? "Open time picker" : "打开时间选择面板";

  const fieldRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const skipNextFocusOpenRef = useRef(false);
  const colRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);

  const controlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<TimePickerValue>(() => {
    const parsed = parseTime(defaultValue, showSeconds);
    return parsed ? formatTime(parsed, showSeconds) : null;
  });

  const committedRaw = controlled ? value : uncontrolledValue;
  const committedParts = useMemo(
    () => parseTime(committedRaw, showSeconds),
    [committedRaw, showSeconds],
  );
  const committedText = committedParts ? formatTime(committedParts, showSeconds) : "";

  const [open, setOpen] = useState(defaultOpen && !disabled);
  const [draftParts, setDraftParts] = useState<TimeParts | null>(committedParts);
  const [inputText, setInputText] = useState<string>(committedText);
  const { ref: themeRef, theme } = usePortalTheme<HTMLDivElement>(open);

  const hours = useMemo(() => buildOptions(24, hourStep), [hourStep]);
  const minutes = useMemo(() => buildOptions(60, minuteStep), [minuteStep]);
  const seconds = useMemo(() => buildOptions(60, secondStep), [secondStep]);

  const columns = useMemo(
    () =>
      showSeconds
        ? [
            { key: "hour" as const, label: isEn ? "Hour" : "时", items: hours },
            { key: "minute" as const, label: isEn ? "Minute" : "分", items: minutes },
            { key: "second" as const, label: isEn ? "Second" : "秒", items: seconds },
          ]
        : [
            { key: "hour" as const, label: isEn ? "Hour" : "时", items: hours },
            { key: "minute" as const, label: isEn ? "Minute" : "分", items: minutes },
          ],
    [hours, minutes, seconds, showSeconds, isEn],
  );

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    if (!open) {
      setDraftParts(committedParts);
      setInputText(committedText);
    }
  }, [committedParts, committedText, open]);

  function scrollColumnTo(colIndex: number, itemIndex: number, smooth: boolean) {
    const col = colRefs.current[colIndex];
    if (!col || itemIndex < 0) return;
    const top = itemIndex * CELL_HEIGHT;
    if (typeof col.scrollTo === "function") {
      col.scrollTo({
        top,
        behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto",
      });
    } else {
      col.scrollTop = top;
    }
  }

  function syncColumnsScroll(parts: TimeParts | null, smooth: boolean) {
    if (!parts) return;
    const values = [parts.hour, parts.minute, parts.second];
    columns.forEach((col, colIdx) => {
      const idx = col.items.indexOf(values[colIdx]);
      if (idx >= 0) scrollColumnTo(colIdx, idx, smooth);
    });
  }

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => syncColumnsScroll(draftParts, false));
    return () => cancelAnimationFrame(frame);
    // Sync initial scroll position whenever popup opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function commitValue(next: TimePickerValue) {
    if (!controlled) setUncontrolledValue(next);
    const parsed = parseTime(next, showSeconds);
    const formatted = parsed ? formatTime(parsed, showSeconds) : "";
    setDraftParts(parsed);
    setInputText(formatted);
    onValueChange?.(next);
  }

  function openPopup() {
    if (disabled) return;
    setDraftParts(committedParts);
    setInputText(committedText);
    setOpen(true);
  }

  function closeAndRevert() {
    setDraftParts(committedParts);
    setInputText(committedText);
    setOpen(false);
  }

  function selectUnit(unit: keyof TimeParts, nextVal: number, colIndex: number, itemIndex: number) {
    if (disabled) return;
    const base: TimeParts = draftParts ?? { hour: 0, minute: 0, second: 0 };
    const nextParts: TimeParts = { ...base, [unit]: nextVal };
    setDraftParts(nextParts);
    setInputText(formatTime(nextParts, showSeconds));
    scrollColumnTo(colIndex, itemIndex, true);
  }

  function focusInputWithoutOpening() {
    skipNextFocusOpenRef.current = true;
    inputRef.current?.focus({ preventScroll: true });
    queueMicrotask(() => {
      skipNextFocusOpenRef.current = false;
    });
  }

  function handleConfirm() {
    if (disabled) return;
    const parsedInput = parseTime(inputText, showSeconds);
    const resolved = draftParts ?? parsedInput ?? currentTimeParts();
    commitValue(formatTime(resolved, showSeconds));
    setOpen(false);
    focusInputWithoutOpening();
  }

  function handleNow() {
    if (disabled) return;
    const now = currentTimeParts();
    commitValue(formatTime(now, showSeconds));
    setOpen(false);
    focusInputWithoutOpening();
  }

  function handleClear() {
    if (disabled) return;
    commitValue(null);
    focusInputWithoutOpening();
  }

  function handleInputKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (disabled) return;
    if (e.key === "ArrowDown" && !open) {
      e.preventDefault();
      openPopup();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const trimmed = inputText.trim();
      if (!trimmed && allowClear) {
        commitValue(null);
        setOpen(false);
        return;
      }
      const parsed = parseTime(trimmed, showSeconds) ?? draftParts;
      if (parsed) {
        commitValue(formatTime(parsed, showSeconds));
        setOpen(false);
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      closeAndRevert();
    }
  }

  function handleCellKeyDown(
    e: KeyboardEvent<HTMLButtonElement>,
    colIndex: number,
    itemIndex: number,
  ) {
    const col = columns[colIndex];
    if (!col) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const nextIdx =
        e.key === "ArrowDown"
          ? Math.min(col.items.length - 1, itemIndex + 1)
          : Math.max(0, itemIndex - 1);
      const nextVal = col.items[nextIdx];
      selectUnit(col.key, nextVal, colIndex, nextIdx);
      const nextBtn = colRefs.current[colIndex]?.querySelectorAll<HTMLButtonElement>(
        ".odui-time-cell",
      )[nextIdx];
      nextBtn?.focus({ preventScroll: true });
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const targetCol =
        e.key === "ArrowRight"
          ? Math.min(columns.length - 1, colIndex + 1)
          : Math.max(0, colIndex - 1);
      if (targetCol === colIndex) return;
      e.preventDefault();
      const activeVal = draftParts?.[columns[targetCol].key];
      const activeIdx =
        activeVal !== undefined ? Math.max(0, columns[targetCol].items.indexOf(activeVal)) : 0;
      const targetBtn = colRefs.current[targetCol]?.querySelectorAll<HTMLButtonElement>(
        ".odui-time-cell",
      )[activeIdx];
      targetBtn?.focus({ preventScroll: true });
    } else if (e.key === "Enter") {
      e.preventDefault();
      handleConfirm();
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeAndRevert();
      focusInputWithoutOpening();
    }
  }

  const colCountStyle = { "--time-cols": columns.length } as CSSProperties;

  return (
    <div
      ref={themeRef}
      data-slot="time-picker"
      data-odui-component="time-picker"
      data-size={size}
      data-open={open ? "true" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-preview-state={disabled ? undefined : previewState}
      style={colCountStyle}
      className={cn("odui-time", className)}
    >
      <Popover.Root
        open={open && !disabled}
        onOpenChange={(next, details) => {
          if (disabled) return;
          if (!next) {
            const target = details?.event?.target;
            if (
              details?.reason === "outside-press" &&
              target instanceof Node &&
              fieldRef.current?.contains(target)
            ) {
              details.cancel();
              return;
            }
            closeAndRevert();
          } else {
            openPopup();
          }
        }}
      >
        <div
          ref={fieldRef}
          className="odui-time-field"
          data-slot="time-picker-field"
          data-open={open ? "true" : undefined}
          data-preview-state={disabled ? undefined : previewState}
        >
          <input
            ref={inputRef}
            type="text"
            inputMode="numeric"
            role="combobox"
            aria-autocomplete="none"
            aria-expanded={open && !disabled}
            aria-label={resolvedLabel}
            disabled={disabled}
            placeholder={resolvedPlaceholder}
            value={inputText}
            className="odui-time-input"
            data-slot="time-picker-input"
            onFocus={() => {
              if (skipNextFocusOpenRef.current) {
                skipNextFocusOpenRef.current = false;
                return;
              }
              if (!open && !disabled) openPopup();
            }}
            onClick={() => {
              if (!open && !disabled) openPopup();
            }}
            onChange={(e) => {
              const raw = e.target.value;
              setInputText(raw);
              const parsed = parseTime(raw, showSeconds);
              if (parsed) {
                setDraftParts(parsed);
                if (open) syncColumnsScroll(parsed, true);
              }
            }}
            onKeyDown={handleInputKeyDown}
          />
          {allowClear && committedText && !disabled && (
            <button
              type="button"
              className="odui-time-clear"
              data-slot="time-picker-clear"
              aria-label={clearLabel}
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleClear}
            >
              ×
            </button>
          )}
          <Popover.Trigger
            type="button"
            disabled={disabled}
            className="odui-time-icon"
            data-slot="time-picker-trigger"
            aria-label={toggleLabel}
            tabIndex={-1}
          >
            {/* Remix Icon v4.9.1 | Copyright RemixIcon.com | Remix Icon License 1.0 (time-line) */}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20ZM13 12H17V14H11V7H13V12Z" />
            </svg>
          </Popover.Trigger>
        </div>

        <Popover.Portal>
          <Popover.Positioner
            anchor={fieldRef}
            align="start"
            sideOffset={4}
            collisionPadding={8}
            data-theme={theme}
            data-slot="time-picker-positioner"
            style={colCountStyle}
            className="odui-time-positioner"
          >
            <Popover.Popup
              data-slot="time-picker-sheet"
              aria-label={resolvedLabel}
              className="odui-time-sheet"
              initialFocus={false}
            >
              <div className="odui-time-columns">
                {columns.map((col, colIndex) => {
                  const selectedVal = draftParts?.[col.key];
                  return (
                    <div
                      key={col.key}
                      ref={(el) => {
                        colRefs.current[colIndex] = el;
                      }}
                      className="odui-time-col"
                      role="listbox"
                      aria-label={col.label}
                      data-time-unit={col.key}
                    >
                      {col.items.map((item, itemIndex) => {
                        const selected = selectedVal === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            className="odui-time-cell"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => selectUnit(col.key, item, colIndex, itemIndex)}
                            onKeyDown={(e) => handleCellKeyDown(e, colIndex, itemIndex)}
                          >
                            {pad2(item)}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
              <div className="odui-time-footer">
                {showNow ? (
                  <button
                    type="button"
                    className="odui-time-now"
                    data-slot="time-picker-now"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={handleNow}
                  >
                    {nowText}
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  className="odui-time-confirm"
                  data-slot="time-picker-confirm"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleConfirm}
                >
                  {confirmText}
                </button>
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
