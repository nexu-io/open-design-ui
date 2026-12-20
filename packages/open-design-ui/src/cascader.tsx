import { useId, useState, useRef, type ReactNode } from "react";
import { cn } from "./cn.js";
import type { PreviewState } from "./button.js";

export interface CascaderProps {
  label: string;
  defaultValue?: string;
  defaultOpen?: boolean;
  value?: string;
  onValueChange?: (value: string) => void;
  suggestions?: (text: string) => readonly string[];
  mode?: "input" | "select" | "search" | "compact" | "clear";
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  icon?: ReactNode;
  labels?: {
    expand?: string;
    clear?: string;
    toggle?: string;
    search?: string;
    suggestions?: string;
  };
  "data-preview-state"?: PreviewState;
}

/** Editable suggestion field matching the catalogue's keyword cascader. */
export function Cascader({
  label,
  defaultValue = "",
  defaultOpen = false,
  value,
  onValueChange,
  suggestions,
  mode = "select",
  placeholder = "请输入关键词",
  disabled,
  className,
  icon,
  labels,
  "data-preview-state": preview,
}: CascaderProps) {
  const [draft, setDraft] = useState(defaultValue);
  const [expanded, setExpanded] = useState(mode !== "compact");
  const [open, setOpen] = useState(defaultOpen && expanded);
  const [active, setActive] = useState(open ? 0 : -1);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const text = value ?? draft;
  const options =
    text.trim() && mode !== "input" ? suggestions?.(text) ?? [0, 1, 2].map((i) => text + "_" + i) : [];
  const visible = open && options.length > 0 && !disabled;
  const change = (next: string) => {
    if (value === undefined) setDraft(next);
    onValueChange?.(next);
    setActive(-1);
  };
  function choose(option: string) {
    change(option);
    setOpen(false);
    input.current?.focus();
  }
  const action = !expanded
    ? (labels?.expand ?? "展开搜索")
    : mode === "clear"
    ? (labels?.clear ?? "清空输入")
    : mode === "select"
    ? (labels?.toggle ?? "切换输入建议")
    : (labels?.search ?? "搜索");
  return (
    <div
      data-slot="cascader"
      data-odui-component="cascader"
      data-preview-state={preview}
      className={cn(
        "relative flex h-[38px] max-w-full items-center rounded-(--r4) border border-outline-border bg-(--od-bg) text-step-14 text-text-0 motion-safe:transition-[width]",
        "ring-outline-border focus-within:ring-1 data-[preview-state=focus]:ring-1",
        expanded ? "w-60 pr-0.5 pl-2" : "w-[38px] justify-center",
        disabled && "opacity-50",
        className
      )}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setOpen(false);
          if (mode === "compact" && !text) setExpanded(false);
        }
      }}
    >
      <input
        hidden={!expanded}
        ref={input}
        aria-label={label}
        autoComplete="off"
        disabled={disabled}
        value={text}
        placeholder={placeholder}
        {...(mode !== "input"
          ? {
              role: "combobox",
              "aria-expanded": visible,
              "aria-controls": visible ? id : undefined,
              "aria-autocomplete": "list" as const,
              "aria-activedescendant": visible && options[active] ? id + active : undefined,
            }
          : {})}
        className="min-w-0 flex-1 bg-transparent outline-none"
        onClick={() => setOpen(true)}
        onChange={(e) => {
          change(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            if (!visible && mode === "compact") setExpanded(false);
            setOpen(false);
          }
          if (e.key === "Enter" && visible && options[active]) {
            e.preventDefault();
            choose(options[active]);
          }
          if (options.length && ["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            setOpen(true);
            setActive(
              !visible || active < 0
                ? e.key === "ArrowDown"
                  ? 0
                  : options.length - 1
                : (active + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length
            );
          }
        }}
      />
      {mode !== "input" && (mode !== "clear" || text) && (
        <button
          type="button"
          disabled={disabled}
          aria-label={action}
          className={cn(
            "grid size-8 cursor-pointer place-items-center rounded-(--r3) bg-transparent disabled:cursor-not-allowed",
            "enabled:hover:bg-hover data-[preview-state=hover]:bg-hover",
            "enabled:active:scale-95 data-[preview-state=active]:scale-95"
          )}
          data-preview-state={disabled ? undefined : preview}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (!expanded) setExpanded(true);
            if (mode === "clear") choose("");
            else setOpen(!open);
            requestAnimationFrame(() => input.current?.focus());
          }}
        >
          {icon ?? (
            <svg
              aria-hidden
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              {mode === "clear" ? (
                <path d="m4 4 8 8M4 12l8-8" />
              ) : mode === "select" ? (
                <path d="m3 6 5 5 5-5" />
              ) : (
                <>
                  <circle cx="7" cy="7" r="5" />
                  <path d="m11 11 4 4" />
                </>
              )}
            </svg>
          )}
        </button>
      )}
      {visible && (
        <div
          role="listbox"
          aria-label={labels?.suggestions ?? "输入建议"}
          id={id}
          className="absolute inset-x-0 top-full z-30 mt-1 flex flex-col gap-px rounded-(--r4) border border-outline-border bg-(--od-raised) p-1 shadow-none"
        >
          {options.map((option, i) => (
            <div
              role="option"
              key={i}
              id={id + i}
              aria-selected={i === active}
              className="h-(--od-option-height) shrink-0 cursor-pointer truncate rounded-(--r3) px-2 leading-(--od-option-height) hover:bg-hover data-[preview-state=hover]:bg-hover aria-selected:bg-hover"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(option)}
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
