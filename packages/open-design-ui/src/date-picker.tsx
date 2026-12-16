import { useEffect, useId, useRef, useState } from "react";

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

export interface DatePickerProps {
  range?: boolean;
  defaultOpen?: boolean;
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
export function DatePicker({
  range = false,
  defaultOpen = false,
  onValueChange,
}: DatePickerProps) {
  const today = shift(new Date(), 0);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const focusDay = useRef(false);
  const [open, setOpen] = useState(defaultOpen);
  const [cursor, setCursor] = useState(today);
  const [start, setStart] = useState<Date | null>(null);
  const [end, setEnd] = useState<Date | null>(null);
  const first = month(cursor);
  const base = shift(first, -((first.getDay() + 6) % 7));
  const label = range ? "选择日期范围" : "选择日期";
  const value = start
    ? format(start) + (range ? " 至 " + (end ? format(end) : "结束日期") : "")
    : label;
  useEffect(() => {
    if (open && focusDay.current) {
      root.current
        ?.querySelector<HTMLButtonElement>('[data-day][tabindex="0"]')
        ?.focus({ preventScroll: true });
      focusDay.current = false;
    }
  }, [cursor, open]);
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  function move(d: Date) {
    focusDay.current = true;
    setCursor(new Date(d));
    setOpen(true);
  }
  function navigationButton(offset: -12 | -1 | 1 | 12) {
    const { label, path } = calendarNavigation[offset];
    return (
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={() => setCursor(changeMonth(offset))}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d={path} />
        </svg>
      </button>
    );
  }
  function changeMonth(n: number) {
    const next = month(cursor, n);
    return shift(
      next,
      Math.min(cursor.getDate(), shift(month(next, 1), -1).getDate()) - 1
    );
  }
  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  function update(a: Date | null, b: Date | null) {
    setStart(a);
    setEnd(b);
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
  const delta: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -7,
    ArrowDown: 7,
  };
  return (
    <div
      ref={root}
      data-odui-component="date-picker"
      className="odui-date"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          close();
        }
      }}
    >
      <div className="odui-date-field">
        <button
          type="button"
          ref={trigger}
          aria-expanded={open}
          aria-controls={id}
          aria-label={start ? label + "，" + value : label}
          onClick={() => (open ? close() : move(start ?? today))}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              move(start ?? today);
            }
          }}
        >
          {/* Remix Icon v4.9.1 | Copyright RemixIcon.com | Remix Icon License 1.0 */}
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M9 1V3H15V1H17V3H21C21.5523 3 22 3.44772 22 4V20C22 20.5523 21.5523 21 21 21H3C2.44772 21 2 20.5523 2 20V4C2 3.44772 2.44772 3 3 3H7V1H9ZM20 11H4V19H20V11ZM7 5H4V9H20V5H17V7H15V5H9V7H7V5Z" />
          </svg>
          <span data-empty={!start}>{value}</span>
        </button>
        {start && (
          <button
            type="button"
            aria-label="清空日期"
            onClick={() => {
              update(null, null);
              move(today);
            }}
          >
            ×
          </button>
        )}
      </div>
      <section
        id={id}
        className="odui-date-sheet"
        aria-label={label}
        hidden={!open}
      >
        <div className="odui-date-row">
          {navigationButton(-12)}
          {navigationButton(-1)}
          <strong aria-live="polite">
            {first.getFullYear()} 年 {first.getMonth() + 1} 月
          </strong>
          {navigationButton(1)}
          {navigationButton(12)}
        </div>
        <div className="odui-date-grid">
          {Array.from("一二三四五六日", (x) => (
            <span key={x}>{x}</span>
          ))}
          {Array.from({ length: 42 }, (_, i) => {
            const d = shift(base, i);
            const hasRange = start && end && start < end;
            const edge =
              hasRange && +d === +start
                ? "start"
                : hasRange && +d === +end
                ? "end"
                : undefined;
            return (
              <div
                key={format(d)}
                className="odui-date-cell"
                data-range-edge={edge}
              >
                <button
                  type="button"
                  data-day=""
                  tabIndex={+d === +cursor ? 0 : -1}
                  aria-label={format(d)}
                  aria-pressed={
                    +d === start?.getTime() || +d === end?.getTime()
                  }
                  aria-current={+d === +today ? "date" : undefined}
                  data-other={d.getMonth() !== first.getMonth()}
                  data-between={!!(start && end && d > start && d < end)}
                  onClick={() => pick(d)}
                  onKeyDown={(e) => {
                    if (delta[e.key]) move(shift(d, delta[e.key]!));
                    else if (e.key === "PageUp" || e.key === "PageDown")
                      move(changeMonth(e.key === "PageUp" ? -1 : 1));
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
            ? ["近 7 天", "近 30 天", "本月"]
            : ["今天", "明天", "一周后"]
          ).map((x, i) => (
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
          ))}
        </div>
      </section>
      <output>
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
    </div>
  );
}
