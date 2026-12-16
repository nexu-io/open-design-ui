import { Popover } from "@base-ui/react/popover";
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

// Remix Icon v4.9.1 | Copyright RemixIcon.com | Remix Icon License 1.0
const calendarNavigation = {
  "-12": {
    label: "上一年",
    path: "M4.83582 12L11.0429 18.2071L12.4571 16.7929L7.66424 12L12.4571 7.20712L11.0429 5.79291L4.83582 12ZM10.4857 12L16.6928 18.2071L18.107 16.7929L13.3141 12L18.107 7.20712L16.6928 5.79291L10.4857 12Z",
  },
  "-1": {
    label: "上个月",
    path: "M11.8284 12.0005L14.6569 14.8289L13.2426 16.2431L9 12.0005L13.2426 7.75781L14.6569 9.17203L11.8284 12.0005Z",
  },
  "1": {
    label: "下个月",
    path: "M12.1717 12.0005L9.34326 9.17203L10.7575 7.75781L15.0001 12.0005L10.7575 16.2431L9.34326 14.8289L12.1717 12.0005Z",
  },
  "12": {
    label: "下一年",
    path: "M19.1642 12L12.9571 5.79291L11.5429 7.20712L16.3358 12L11.5429 16.7929L12.9571 18.2071L19.1642 12ZM13.5143 12L7.30722 5.79291L5.89301 7.20712L10.6859 12L5.89301 16.7929L7.30722 18.2071L13.5143 12Z",
  },
} as const;

export type DatePickerValue = string | null;
export type DateRangeValue = readonly [string | null, string | null];

export interface DatePickerPreset {
  label: string;
  start: Date;
  end?: Date | null;
}

export interface DatePickerProps {
  range?: boolean;
  value?: DatePickerValue | DateRangeValue;
  defaultValue?: DatePickerValue | DateRangeValue;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onValueChange?: (start: string | null, end: string | null) => void;
  disabled?: boolean;
  clearable?: boolean;
  placeholder?: string;
  label?: string;
  clearLabel?: string;
  showStatus?: boolean;
  presets?: readonly DatePickerPreset[];
  className?: string;
  "data-preview-state"?: PreviewState;
}

// Local noon keeps day arithmetic independent of daylight saving time changes.
function date(y: number, m: number, d: number) {
  return new Date(y, m, d, 12);
}

function shift(d: Date, n: number) {
  return date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

function month(d: Date, n = 0) {
  return date(d.getFullYear(), d.getMonth() + n, 1);
}

function format(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}

function parseIsoDate(raw: string | null | undefined): Date | null {
  if (!raw) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (!match) return null;
  const parsed = date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return format(parsed) === raw.trim() ? parsed : null;
}

function normalizePair(
  raw: DatePickerValue | DateRangeValue | undefined
): [Date | null, Date | null] {
  if (raw === undefined || raw === null) return [null, null];
  if (Array.isArray(raw)) {
    return [parseIsoDate(raw[0]), parseIsoDate(raw[1])];
  }
  return [parseIsoDate(raw as string), null];
}

const navButtonClasses = cn(
  "inline-flex size-8 items-center justify-center rounded-full border-0 bg-transparent p-0 text-text-0 cursor-pointer",
  "transition-colors ease-out-quint duration-press",
  "hover:bg-hover active:scale-95",
  "focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2"
);

export const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>(function DatePicker(
  {
    range = false,
    value,
    defaultValue,
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    onValueChange,
    disabled = false,
    clearable = true,
    placeholder,
    label: labelProp,
    clearLabel = "清空日期",
    showStatus = false,
    presets,
    className,
    "data-preview-state": previewState,
  },
  ref
) {
  const today = shift(new Date(), 0);
  const sheetId = useId();
  const popupRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const focusDay = useRef(false);

  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen && !disabled);
  const open = disabled ? false : controlledOpen ?? uncontrolledOpen;

  const [internalPair, setInternalPair] = useState<[Date | null, Date | null]>(() =>
    normalizePair(value ?? defaultValue)
  );
  const isControlled = value !== undefined;
  const [start, end] = isControlled ? normalizePair(value) : internalPair;

  const [cursor, setCursor] = useState<Date>(() => start ?? today);
  const first = month(cursor);
  const base = shift(first, -((first.getDay() + 6) % 7));
  const fallbackLabel = range ? "选择日期范围" : "选择日期";
  const label = labelProp ?? fallbackLabel;
  const displayPlaceholder = placeholder ?? label;
  const displayText = start
    ? format(start) + (range ? " 至 " + (end ? format(end) : "结束日期") : "")
    : displayPlaceholder;

  function setOpenState(next: boolean) {
    if (disabled && next) return;
    if (controlledOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  useEffect(() => {
    if (open && focusDay.current) {
      popupRef.current
        ?.querySelector<HTMLButtonElement>('[data-day][tabindex="0"]')
        ?.focus({ preventScroll: true });
      focusDay.current = false;
    }
  }, [cursor, open]);

  function move(d: Date) {
    focusDay.current = true;
    setCursor(new Date(d));
    setOpenState(true);
  }

  function changeMonth(n: number) {
    const next = month(cursor, n);
    return shift(
      next,
      Math.min(cursor.getDate(), shift(month(next, 1), -1).getDate()) - 1
    );
  }

  function close() {
    setOpenState(false);
    triggerRef.current?.focus({ preventScroll: true });
  }

  function update(a: Date | null, b: Date | null) {
    if (!isControlled) setInternalPair([a, b]);
    onValueChange?.(a ? format(a) : null, b ? format(b) : null);
  }

  function pick(d: Date) {
    if (range && (!start || end)) {
      update(d, null);
      move(d);
      return;
    }
    if (range && start) update(d < start ? d : start, d < start ? start : d);
    else update(d, null);
    close();
  }

  function navigationButton(offset: -12 | -1 | 1 | 12) {
    const { label: navLabel, path } = calendarNavigation[offset];
    return (
      <button
        type="button"
        aria-label={navLabel}
        title={navLabel}
        className={navButtonClasses}
        onClick={() => setCursor(changeMonth(offset))}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d={path} />
        </svg>
      </button>
    );
  }

  const delta: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -7,
    ArrowDown: 7,
  };

  const resolvedPresets: readonly DatePickerPreset[] =
    presets ??
    (range
      ? [
          { label: "近 7 天", start: shift(today, -6), end: today },
          { label: "近 30 天", start: shift(today, -29), end: today },
          { label: "本月", start: month(today), end: shift(month(today, 1), -1) },
        ]
      : [
          { label: "今天", start: today },
          { label: "明天", start: shift(today, 1) },
          { label: "一周后", start: shift(today, 7) },
        ]);

  return (
    <div
      ref={ref}
      data-slot="date-picker"
      data-odui-component="date-picker"
      data-preview-state={previewState}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "inline-flex w-full max-w-[304px] flex-col font-sans text-step-14 text-text-0 tabular-nums",
        className
      )}
    >
      <Popover.Root
        open={open}
        onOpenChange={(nextOpen) => {
          if (nextOpen && !open) {
            focusDay.current = true;
            setCursor(start ?? today);
          }
          setOpenState(nextOpen);
        }}
      >
        <div
          data-slot="date-picker-field"
          data-open={open ? "" : undefined}
          data-preview-state={previewState}
          className={cn(
            "flex items-center justify-between gap-1 rounded-full border border-border bg-bg-0 transition-[background-color,border-color] ease-out-quint duration-press",
            !disabled &&
              "hover:border-transparent hover:bg-hover data-[preview-state=hover]:border-transparent data-[preview-state=hover]:bg-hover",
            open && "border-transparent bg-hover",
            "focus-within:outline-2 focus-within:outline-ring focus-within:outline-offset-2",
            "data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-ring data-[preview-state=focus]:outline-offset-2",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          <Popover.Trigger
            ref={triggerRef}
            type="button"
            disabled={disabled}
            aria-controls={sheetId}
            aria-label={start ? `${label}，${displayText}` : label}
            data-slot="date-picker-trigger"
            data-preview-state={previewState}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                move(start ?? today);
              }
            }}
            className={cn(
              "inline-flex min-h-9 min-w-0 flex-1 items-center justify-start gap-2 rounded-full border-0 bg-transparent px-3.5 py-1.5 text-left font-sans text-step-14 text-inherit outline-hidden",
              disabled ? "cursor-not-allowed" : "cursor-pointer",
              "enabled:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
              clearable && start && "pe-1"
            )}
          >
            {/* Remix Icon v4.9.1 | Copyright RemixIcon.com | Remix Icon License 1.0 */}
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              className="shrink-0 text-text-2"
            >
              <path d="M9 1V3H15V1H17V3H21C21.5523 3 22 3.44772 22 4V20C22 20.5523 21.5523 21 21 21H3C2.44772 21 2 20.5523 2 20V4C2 3.44772 2.44772 3 3 3H7V1H9ZM20 11H4V19H20V11ZM7 5H4V9H20V5H17V7H15V5H9V7H7V5Z" />
            </svg>
            <span
              data-empty={!start}
              className={cn("truncate", !start && "text-text-muted")}
            >
              {displayText}
            </span>
          </Popover.Trigger>
          {clearable && start && !disabled && (
            <button
              type="button"
              aria-label={clearLabel}
              className={cn(
                "me-1 inline-flex size-7 shrink-0 items-center justify-center rounded-full border-0 bg-transparent text-text-2 cursor-pointer",
                "hover:bg-(--od-component-active) hover:text-text-0 active:scale-95",
                "focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2"
              )}
              onClick={() => {
                update(null, null);
                setCursor(today);
              }}
            >
              ×
            </button>
          )}
        </div>

        <Popover.Portal>
          <Popover.Positioner side="bottom" align="start" sideOffset={8} collisionPadding={12} className="z-50">
            <Popover.Popup
              ref={popupRef}
              id={sheetId}
              aria-label={label}
              data-slot="date-picker-sheet"
              data-odui-component="date-picker-sheet"
              className={cn(
                "w-[min(calc(100vw-24px),304px)] rounded-xl border border-border bg-raised p-2.5 font-sans text-step-14 text-text-0 tabular-nums shadow-(--od-shadow-popover-v33) outline-hidden",
                "transition-[opacity,transform] ease-out-quint duration-open data-[ending-style]:duration-close",
                "data-[starting-style]:opacity-0 data-[starting-style]:scale-[0.97]",
                "data-[ending-style]:opacity-0 data-[ending-style]:scale-[0.97]"
              )}
            >
              <div className="flex items-center justify-between gap-1">
                {navigationButton(-12)}
                {navigationButton(-1)}
                <strong
                  aria-live="polite"
                  className="flex-1 whitespace-nowrap text-center text-step-14 font-semibold text-text-0"
                >
                  {first.getFullYear()} 年 {first.getMonth() + 1} 月
                </strong>
                {navigationButton(1)}
                {navigationButton(12)}
              </div>

              <div className="my-2.5 grid grid-cols-7 gap-y-0.5 text-center">
                {Array.from("一二三四五六日", (dayName) => (
                  <span key={dayName} className="pb-1 text-step-13 text-text-muted">
                    {dayName}
                  </span>
                ))}
                {Array.from({ length: 42 }, (_, i) => {
                  const d = shift(base, i);
                  const hasRange = Boolean(start && end && start < end);
                  const edge =
                    hasRange && +d === +start!
                      ? "start"
                      : hasRange && +d === +end!
                      ? "end"
                      : undefined;
                  const isPressed = +d === start?.getTime() || +d === end?.getTime();
                  const isBetween = Boolean(start && end && d > start && d < end);
                  const isOther = d.getMonth() !== first.getMonth();
                  const isToday = +d === +today;

                  return (
                    <div
                      key={format(d)}
                      data-range-edge={edge}
                      className={cn(
                        "grid min-w-0",
                        edge === "start" &&
                          "bg-[linear-gradient(var(--od-hover),var(--od-hover))] bg-no-repeat bg-[length:50%_100%] bg-right",
                        edge === "end" &&
                          "bg-[linear-gradient(var(--od-hover),var(--od-hover))] bg-no-repeat bg-[length:50%_100%] bg-left"
                      )}
                    >
                      <button
                        type="button"
                        data-day=""
                        tabIndex={+d === +cursor ? 0 : -1}
                        aria-label={format(d)}
                        aria-pressed={isPressed}
                        aria-current={isToday ? "date" : undefined}
                        data-other={isOther}
                        data-between={isBetween}
                        onClick={() => pick(d)}
                        onKeyDown={(e) => {
                          if (delta[e.key]) move(shift(d, delta[e.key]!));
                          else if (e.key === "PageUp" || e.key === "PageDown")
                            move(changeMonth(e.key === "PageUp" ? -1 : 1));
                          else return;
                          e.preventDefault();
                        }}
                        className={cn(
                          "relative inline-flex aspect-square items-center justify-center justify-self-center border-0 p-0 text-step-12 cursor-pointer transition-colors ease-out-quint duration-press",
                          "focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2",
                          isBetween
                            ? "w-full max-h-[38px] self-stretch rounded-none bg-hover text-text-0"
                            : "w-[min(100%,38px)] rounded-full bg-transparent hover:bg-hover",
                          isOther && !isPressed && "text-text-muted opacity-65",
                          isPressed &&
                            "bg-(--od-action) text-(--od-on-action) font-semibold hover:bg-(--od-action-hover)",
                          isToday &&
                            "after:absolute after:bottom-1 after:size-1 after:rounded-full after:bg-current after:content-['']"
                        )}
                      >
                        {d.getDate()}
                      </button>
                    </div>
                  );
                })}
              </div>

              {resolvedPresets.length > 0 && (
                <div className="flex items-center justify-between gap-1 border-t border-(--od-border-subtle) pt-2">
                  {resolvedPresets.map((preset) => (
                    <button
                      type="button"
                      key={preset.label}
                      className={cn(
                        "inline-flex h-8 flex-1 items-center justify-center rounded-full border-0 bg-transparent px-2 text-step-13 text-text-1 cursor-pointer transition-colors ease-out-quint duration-press",
                        "hover:bg-hover hover:text-text-0 active:scale-95",
                        "focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2"
                      )}
                      onClick={() => {
                        const normStart = shift(preset.start, 0);
                        if (!range) {
                          pick(normStart);
                          return;
                        }
                        const normEnd = preset.end ? shift(preset.end, 0) : normStart;
                        update(
                          normEnd < normStart ? normEnd : normStart,
                          normEnd < normStart ? normStart : normEnd
                        );
                        close();
                      }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              )}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>

      {showStatus && (
        <output className="mt-2 block text-center text-step-12 text-text-muted">
          {!start
            ? range
              ? "请先选择开始日期"
              : "圆点标记今天"
            : !range
            ? "已选 " + format(start) + " 星期" + "日一二三四五六"[start.getDay()]
            : !end
            ? "请选择结束日期"
            : "已选 " + (1 + Math.round((+end - +start) / 86400000)) + " 天"}
        </output>
      )}
    </div>
  );
});
DatePicker.displayName = "DatePicker";
