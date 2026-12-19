import { Popover } from "@base-ui/react/popover";
import { useEffect, useRef, useState } from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";
import { usePortalTheme } from "./use-portal-theme.js";

// Remix Icon v4.9.1 | Copyright RemixIcon.com | Remix Icon License 1.0
const calendarNavigation = {
  "-12": {
    label: "上一年",
    enLabel: "Previous year",
    path: "M4.83582 12L11.0429 18.2071L12.4571 16.7929L7.66424 12L12.4571 7.20712L11.0429 5.79291L4.83582 12ZM10.4857 12L16.6928 18.2071L18.107 16.7929L13.3141 12L18.107 7.20712L16.6928 5.79291L10.4857 12Z",
  },
  "-1": {
    label: "上个月",
    enLabel: "Previous month",
    path: "M11.8284 12.0005L14.6569 14.8289L13.2426 16.2431L9 12.0005L13.2426 7.75781L14.6569 9.17203L11.8284 12.0005Z",
  },
  "1": {
    label: "下个月",
    enLabel: "Next month",
    path: "M12.1717 12.0005L9.34326 9.17203L10.7575 7.75781L15.0001 12.0005L10.7575 16.2431L9.34326 14.8289L12.1717 12.0005Z",
  },
  "12": {
    label: "下一年",
    enLabel: "Next year",
    path: "M19.1642 12L12.9571 5.79291L11.5429 7.20712L16.3358 12L11.5429 16.7929L12.9571 18.2071L19.1642 12ZM13.5143 12L7.30722 5.79291L5.89301 7.20712L10.6859 12L5.89301 16.7929L7.30722 18.2071L13.5143 12Z",
  },
} as const;

const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const EN_WEEKDAYS_SUN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const EN_WEEKDAYS_MON = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;

/** Local calendar date in YYYY-MM-DD format, or null to clear. */
export type DatePickerValue = string | null;
export type DateRangeValue = readonly [DatePickerValue, DatePickerValue];

export interface DatePickerProps {
  value?: DatePickerValue | DateRangeValue;
  defaultValue?: DatePickerValue | DateRangeValue;
  disabled?: boolean;
  className?: string;
  "data-preview-state"?: PreviewState;
  range?: boolean;
  defaultOpen?: boolean;
  /** Locale for built-in calendar labels and status output. */
  locale?: "zh-CN" | "en";
  onValueChange?: (start: string | null, end: string | null) => void;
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
function parse(raw?: DatePickerValue) {
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const [y, m, d] = raw.split("-").map(Number);
  const parsed = date(y, m - 1, d);
  return format(parsed) === raw ? parsed : null;
}

function selection(
  raw: DatePickerValue | DateRangeValue,
  range: boolean
): [Date | null, Date | null] {
  if (raw === null || typeof raw === "string") return [parse(raw), null];
  const start = parse(raw[0]);
  const end = range && start ? parse(raw[1]) : null;
  return start && end && end < start ? [end, start] : [start, end];
}

export function DatePicker({
  range = false,
  defaultOpen = false,
  value,
  defaultValue = null,
  onValueChange,
  disabled = false,
  locale = "zh-CN",
  className,
  "data-preview-state": previewState,
}: DatePickerProps) {
  const isEn = locale === "en";
  const today = shift(new Date(), 0);
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const currentDay = useRef<HTMLButtonElement>(null);
  const focusDay = useRef(false);
  const [open, setOpen] = useState(defaultOpen && !disabled);
  const { ref: themeRef, theme } = usePortalTheme<HTMLDivElement>(open);
  const [draft, setDraft] = useState(defaultValue);
  const [start, end] = selection(value === undefined ? draft : value, range);
  const [cursor, setCursor] = useState(() => start ?? today);
  const first = month(cursor);
  const leadingDays = (first.getDay() + 6) % 7;
  const base = shift(first, -leadingDays);
  const daysInMonth = shift(month(first, 1), -1).getDate();
  const cellCount = Math.ceil((leadingDays + daysInMonth) / 7) * 7;
  const label = range
    ? isEn
      ? "Select date range"
      : "选择日期范围"
    : isEn
    ? "Select date"
    : "选择日期";
  const display = start
    ? format(start) +
      (range ? (isEn ? " to " : " 至 ") + (end ? format(end) : isEn ? "End date" : "结束日期") : "")
    : label;

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    if (open && focusDay.current) {
      currentDay.current?.focus();
      focusDay.current = false;
    }
  }, [cursor, open]);

  function move(d: Date) {
    if (disabled) return;
    focusDay.current = true;
    setCursor(new Date(d));
    setOpen(true);
  }

  function navigationButton(offset: -12 | -1 | 1 | 12) {
    const item = calendarNavigation[offset];
    const navLabel = isEn ? item.enLabel : item.label;
    return (
      <button
        type="button"
        aria-label={navLabel}
        title={navLabel}
        onClick={() => setCursor(changeMonth(offset))}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d={item.path} />
        </svg>
      </button>
    );
  }
  function changeMonth(n: number) {
    const next = month(cursor, n);
    return shift(next, Math.min(cursor.getDate(), shift(month(next, 1), -1).getDate()) - 1);
  }
  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  function update(a: Date | null, b: Date | null) {
    const from = a ? format(a) : null;
    const to = b ? format(b) : null;
    if (value === undefined) setDraft(range ? [from, to] : from);
    onValueChange?.(from, to);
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
  const delta: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -7,
    ArrowDown: 7,
  };
  return (
    <div
      ref={themeRef}
      data-slot="date-picker"
      data-odui-component="date-picker"
      data-weeks={open ? cellCount / 7 : undefined}
      data-preview-state={previewState}
      data-disabled={disabled ? "" : undefined}
      className={cn("odui-date", className)}
    >
      <Popover.Root
        open={open && !disabled}
        onOpenChange={(next) => {
          if (next) setCursor(start ?? today);
          setOpen(next && !disabled);
        }}
      >
        <div
          className="odui-date-field"
          ref={field}
          data-slot="date-picker-field"
          data-preview-state={previewState}
        >
          <Popover.Trigger
            ref={trigger}
            disabled={disabled}
            data-slot="date-picker-trigger"
            data-preview-state={previewState}
            aria-label={start ? label + (isEn ? ", " : "，") + display : label}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                move(start ?? today);
              }
            }}
          >
            {/* Remix Icon v4.9.1 | Copyright RemixIcon.com | Remix Icon License 1.0 */}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M9 1V3H15V1H17V3H21C21.5523 3 22 3.44772 22 4V20C22 20.5523 21.5523 21 21 21H3C2.44772 21 2 20.5523 2 20V4C2 3.44772 2.44772 3 3 3H7V1H9ZM20 11H4V19H20V11ZM7 5H4V9H20V5H17V7H15V5H9V7H7V5Z" />
            </svg>
            <span data-empty={!start}>{display}</span>
          </Popover.Trigger>
          {start && !disabled && (
            <button
              type="button"
              data-slot="date-picker-clear"
              aria-label={isEn ? "Clear date" : "清空日期"}
              onClick={() => {
                update(null, null);
                move(today);
              }}
            >
              ×
            </button>
          )}
        </div>
        <Popover.Portal>
          <Popover.Positioner
            anchor={field}
            align="start"
            sideOffset={8}
            collisionPadding={8}
            data-theme={theme}
            data-slot="date-picker-positioner"
            className="odui-date-positioner"
          >
            <Popover.Popup
              data-slot="date-picker-sheet"
              aria-label={label}
              className="odui-date-sheet"
              initialFocus={currentDay}
            >
              <div className="odui-date-row">
                {navigationButton(-12)}
                {navigationButton(-1)}
                <strong aria-live="polite">
                  {isEn
                    ? `${EN_MONTHS[first.getMonth()]} ${first.getFullYear()}`
                    : `${first.getFullYear()} 年 ${first.getMonth() + 1} 月`}
                </strong>
                {navigationButton(1)}
                {navigationButton(12)}
              </div>
              <div className="odui-date-grid">
                {(isEn ? EN_WEEKDAYS_MON : Array.from("一二三四五六日")).map((x) => (
                  <span key={x}>{x}</span>
                ))}
                {Array.from({ length: cellCount }, (_, i) => {
                  const d = shift(base, i);
                  const hasRange = start && end && start < end;
                  const edge =
                    hasRange && +d === +start
                      ? "start"
                      : hasRange && +d === +end
                      ? "end"
                      : undefined;
                  return (
                    <div key={format(d)} className="odui-date-cell" data-range-edge={edge}>
                      <button
                        type="button"
                        ref={+d === +cursor ? currentDay : undefined}
                        data-day=""
                        tabIndex={+d === +cursor ? 0 : -1}
                        aria-label={format(d)}
                        aria-pressed={+d === start?.getTime() || +d === end?.getTime()}
                        aria-current={+d === +today ? "date" : undefined}
                        data-other={d.getMonth() !== first.getMonth()}
                        data-between={!!(start && end && d > start && d < end)}
                        onClick={() => pick(d)}
                        onKeyDown={(e) => {
                          if (delta[e.key]) move(shift(d, delta[e.key]!));
                          else if (e.key === "Home") move(shift(d, -(i % 7)));
                          else if (e.key === "End") move(shift(d, 6 - (i % 7)));
                          else if (e.key === "PageUp" || e.key === "PageDown")
                            move(
                              changeMonth((e.key === "PageUp" ? -1 : 1) * (e.shiftKey ? 12 : 1))
                            );
                          else return;
                          e.preventDefault();
                        }}
                      >
                        {d.getDate()}
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="odui-date-row">
                {(range
                  ? isEn
                    ? ["Last 7d", "Last 30d", "This month"]
                    : ["近 7 天", "近 30 天", "本月"]
                  : isEn
                  ? ["Today", "Tomorrow", "In 1 week"]
                  : ["今天", "明天", "一周后"]
                ).map(
                  (x, i) => (
                    <button
                      type="button"
                      key={x}
                      onClick={() => {
                        if (!range) return pick(shift(today, [0, 1, 7][i]!));
                        update(
                          i === 2 ? month(today) : shift(today, i === 0 ? -6 : -29),
                          i === 2 ? shift(month(today, 1), -1) : today
                        );
                        close();
                      }}
                    >
                      {x}
                    </button>
                  )
                )}
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      <output>
        {!start
          ? range
            ? isEn
              ? "Select a start date"
              : "请先选择开始日期"
            : isEn
            ? "Dot marks today"
            : "圆点标记今天"
          : !range
          ? isEn
            ? `Selected ${format(start)} · ${EN_WEEKDAYS_SUN[start.getDay()]}`
            : "已选 " + format(start) + " 星期" + "日一二三四五六"[start.getDay()]
          : !end
          ? isEn
            ? "Select an end date"
            : "请选择结束日期"
          : isEn
          ? (() => {
              const days = 1 + Math.round((+end - +start) / 86400000);
              return `Selected ${days} ${days === 1 ? "day" : "days"}`;
            })()
          : "已选 " + (1 + Math.round((+end - +start) / 86400000)) + " 天"}
      </output>
    </div>
  );
}
