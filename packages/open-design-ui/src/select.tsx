/**
 * Select — single and multi-select combobox built with Open Design UI semantic tokens.
 *
 * Supports removable tags in multiple mode, inline search filtering, custom option
 * rendering (`optionRender`), keyboard navigation, click-outside dismissal,
 * controlled/uncontrolled value and open states, and `data-preview-state` parity.
 */

import {
  forwardRef,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export type SelectMode = "single" | "multiple";
export const selectHeights = { mini: 24, small: 28, default: 32, large: 38 } as const;
export type SelectSize = keyof typeof selectHeights;

export interface SelectOption {
  /** Unique option value stored in selection state. */
  value: string;
  /** Concise label shown inside the trigger or selected tag chip. */
  label: string;
  /** Prevents selecting or toggling this option. */
  disabled?: boolean;
  /** Optional leading emoji or short glyph metadata for custom renderers. */
  emoji?: string;
  /** Optional descriptive text matched by default search and available in `optionRender`. */
  desc?: string;
  [key: string]: unknown;
}

export interface SelectLabels {
  /** Accessible combobox name (default `"选择器"`). */
  combobox?: string;
  /** Accessible listbox name (default `"选项列表"`). */
  listbox?: string;
  /** Accessible remove-tag button label (default `(label) => \`移除 ${label}\``). */
  removeTag?: (label: string) => string;
  /** Accessible clear-all button label (default `"清空选择"`). */
  clear?: string;
  /** Empty state message when search matches no options (default `"无匹配项"`). */
  empty?: string;
}

export interface SelectProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Single-choice (`"single"`) or multi-tag (`"multiple"`) selection mode. */
  mode?: SelectMode;
  /** Control height preset matching Input (`24 / 28 / 32 / 38px`, default `"large"` 38px). */
  size?: SelectSize;
  /** Available options rendered in the dropdown listbox. */
  options: readonly SelectOption[];
  /** Controlled selection (`string` for single, `string[]` for multiple). */
  value?: string | string[];
  /** Initial uncontrolled selection. */
  defaultValue?: string | string[];
  /** Called whenever the selection changes. */
  onChange?: (value: string | string[]) => void;
  /** Controlled open state of the dropdown panel. */
  open?: boolean;
  /** Initial open state of the dropdown panel (default `false`). */
  defaultOpen?: boolean;
  /** Called when the dropdown opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Placeholder shown when no value is selected. */
  placeholder?: string;
  /** Enable inline search input (defaults to `true` in `"multiple"` mode, `false` in `"single"` mode). */
  showSearch?: boolean;
  /** Custom option filter predicate, or `false` to disable built-in filtering. */
  filterOption?: boolean | ((input: string, option: SelectOption) => boolean);
  /** Show a clear button when there is a selection (default `false`). */
  allowClear?: boolean;
  /** Show a loading spinner in the trailing indicator slot (default `false`). */
  loading?: boolean;
  /** Disables interaction on the field, tags, and dropdown. */
  disabled?: boolean;
  /** Custom renderer for each dropdown option row. */
  optionRender?: (option: SelectOption) => ReactNode;
  /** Custom renderer for each selected tag chip in `"multiple"` mode. */
  tagRender?: (props: {
    option: SelectOption;
    closable: boolean;
    onClose: () => void;
  }) => ReactNode;
  /** Text rendered when no options match the search query. */
  emptyText?: ReactNode;
  /** Optional localized accessible labels. */
  labels?: SelectLabels;
  "data-preview-state"?: PreviewState;
}

function SearchGlyph() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3 3" />
    </svg>
  );
}

function ChevronDownGlyph({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("transition-transform ease-out-quint duration-press", open && "rotate-180")}
    >
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}

function CloseGlyph({ size = 12 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d="m3 3 6 6M9 3 3 9" />
    </svg>
  );
}

function CheckGlyph() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m3.25 8.5 3 3 6.5-7" />
    </svg>
  );
}

function SpinnerGlyph() {
  return (
    <span
      aria-hidden="true"
      data-slot="select-spinner"
      className="inline-block size-3.5 shrink-0 rounded-full border-2 border-current border-r-transparent animate-spin motion-reduce:animate-none"
    />
  );
}

function toArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : value ? [value] : [];
}

function defaultFilterOption(input: string, option: SelectOption): boolean {
  const query = input.trim().toLowerCase();
  if (!query) return true;
  const haystacks = [
    option.label,
    option.value,
    typeof option.desc === "string" ? option.desc : "",
  ];
  return haystacks.some((text) => text.toLowerCase().includes(query));
}

const controlBox = cn(
  "group/select relative flex w-full flex-wrap items-center gap-1 border border-outline-border bg-(--od-bg) text-text-0 outline-hidden",
  "ring-outline-border focus-within:ring-1 data-[preview-state=focus]:ring-1",
);

const selectControlSizes: Record<SelectSize, string> = {
  mini: "min-h-ctl-sm rounded-(--r2) py-0.5 pr-[22px] pl-2 text-step-12",
  small: "min-h-ctl rounded-(--r3) py-0.5 pr-[26px] pl-2 text-step-12",
  default: "min-h-ctl-lg rounded-(--r3) py-0.5 pr-[30px] pl-2 text-step-13",
  large: "min-h-[38px] rounded-(--r4) py-0.5 pr-9 pl-2 text-step-14",
};

const selectTagControlPadding: Record<SelectSize, string> = {
  mini: "py-0.5 pl-0.5",
  small: "py-[3px] pl-[3px]",
  default: "py-1 pl-1",
  large: "py-1.5 pl-1.5",
};

const selectTagSizes: Record<SelectSize, string> = {
  mini: "h-[18px] rounded-(--r1) px-1.5 text-step-11",
  small: "h-5 rounded-(--r2) px-2 text-step-12",
  default: "h-[22px] rounded-(--r2) px-2 text-step-12",
  large: "h-6 rounded-(--r2) px-2 text-step-13",
};

const selectInputSizes: Record<SelectSize, string> = {
  mini: "h-[18px] text-step-12",
  small: "h-5 text-step-12",
  default: "h-[22px] text-step-13",
  large: "h-6 text-step-14",
};

const selectSuffixSizes: Record<SelectSize, string> = {
  mini: "size-[18px]",
  small: "size-[22px]",
  default: "size-[26px]",
  large: "size-8",
};

const clearCircleButton = cn(
  "inline-grid size-full shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-hover p-0 text-text-muted outline-hidden",
  "transition-[background-color,color,opacity,transform] ease-out-quint duration-press",
  "enabled:hover:bg-(--od-border) enabled:hover:text-text-0 data-[preview-state=hover]:bg-(--od-border) data-[preview-state=hover]:text-text-0",
  "enabled:active:scale-95 data-[preview-state=active]:scale-95",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-ring",
  "disabled:cursor-not-allowed",
);

const tagRemoveButton = cn(
  "inline-grid size-4 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-text-muted outline-hidden",
  "transition-colors ease-out-quint duration-press",
  "enabled:hover:bg-(--od-border) enabled:hover:text-text-0 data-[preview-state=hover]:bg-(--od-border) data-[preview-state=hover]:text-text-0",
  "enabled:active:scale-95 data-[preview-state=active]:scale-95",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-ring",
  "disabled:cursor-not-allowed",
);

export const Select = forwardRef<HTMLDivElement, SelectProps>(
  (
    {
      mode = "single",
      size = "large",
      options,
      value,
      defaultValue,
      onChange,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      placeholder = "请选择",
      showSearch: showSearchProp,
      filterOption = true,
      allowClear = false,
      loading = false,
      disabled = false,
      optionRender,
      tagRender,
      emptyText,
      labels,
      className,
      onBlur,
      "aria-label": ariaLabel,
      "data-preview-state": preview,
      ...props
    },
    ref,
  ) => {
    const isMultiple = mode === "multiple";
    const searchable = showSearchProp ?? isMultiple;
    const listboxId = useId();
    const inputRef = useRef<HTMLInputElement>(null);

    const isValueControlled = value !== undefined;
    const [uncontrolledSelected, setUncontrolledSelected] = useState<string[]>(() =>
      toArray(defaultValue),
    );
    const selectedValues = isValueControlled ? toArray(value) : uncontrolledSelected;
    const selectedSet = useMemo(() => new Set(selectedValues), [selectedValues]);

    const isOpenControlled = openProp !== undefined;
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const isOpen = !disabled && (isOpenControlled ? openProp : uncontrolledOpen);

    const [search, setSearch] = useState("");
    const [activeIndex, setActiveIndex] = useState(-1);

    const optionByValue = useMemo(
      () => new Map(options.map((opt) => [opt.value, opt])),
      [options],
    );

    const filteredOptions = useMemo(() => {
      if (!searchable || filterOption === false || !search.trim()) return options;
      const predicate = typeof filterOption === "function" ? filterOption : defaultFilterOption;
      return options.filter((opt) => predicate(search, opt));
    }, [options, searchable, filterOption, search]);

    const resolvedActiveIndex =
      activeIndex >= 0 && activeIndex < filteredOptions.length ? activeIndex : -1;

    function setOpen(next: boolean) {
      if (disabled) return;
      if (!isOpenControlled) setUncontrolledOpen(next);
      if (next !== isOpen) onOpenChange?.(next);
      if (!next) {
        setSearch("");
        setActiveIndex(-1);
      }
    }

    function commitValues(nextValues: string[]) {
      if (disabled) return;
      if (!isValueControlled) setUncontrolledSelected(nextValues);
      onChange?.(isMultiple ? nextValues : (nextValues[0] ?? ""));
    }

    function toggleOption(option: SelectOption) {
      if (disabled || option.disabled) return;
      if (isMultiple) {
        const exists = selectedSet.has(option.value);
        const next = exists
          ? selectedValues.filter((item) => item !== option.value)
          : [...selectedValues, option.value];
        commitValues(next);
        setSearch("");
        inputRef.current?.focus();
      } else {
        commitValues([option.value]);
        setOpen(false);
        inputRef.current?.focus();
      }
    }

    function removeValue(target: string) {
      if (disabled) return;
      commitValues(selectedValues.filter((item) => item !== target));
      inputRef.current?.focus();
    }

    function moveActive(direction: 1 | -1) {
      if (!filteredOptions.length) return;
      const total = filteredOptions.length;
      let cursor = resolvedActiveIndex;
      for (let step = 0; step < total; step++) {
        cursor =
          cursor < 0
            ? direction === 1
              ? 0
              : total - 1
            : (cursor + direction + total) % total;
        if (!filteredOptions[cursor].disabled) {
          setActiveIndex(cursor);
          return;
        }
      }
    }

    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
      if (disabled) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (!isOpen) setOpen(true);
        moveActive(1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (!isOpen) setOpen(true);
        moveActive(-1);
      } else if (event.key === "Enter") {
        if (isOpen && resolvedActiveIndex >= 0) {
          event.preventDefault();
          toggleOption(filteredOptions[resolvedActiveIndex]);
        } else if (!isOpen) {
          event.preventDefault();
          setOpen(true);
        }
      } else if (event.key === "Escape") {
        if (isOpen) {
          event.preventDefault();
          setOpen(false);
        }
      } else if (
        event.key === "Backspace" &&
        isMultiple &&
        !search &&
        selectedValues.length > 0
      ) {
        removeValue(selectedValues[selectedValues.length - 1]);
      }
    }

    const singleSelected = !isMultiple && selectedValues[0] ? optionByValue.get(selectedValues[0]) : undefined;
    const inputDisplayValue = searchable ? search : (singleSelected?.label ?? "");
    const inputPlaceholder =
      isMultiple && selectedValues.length > 0
        ? ""
        : !isMultiple && singleSelected && searchable
          ? singleSelected.label
          : placeholder;
    const hasTags = isMultiple && selectedValues.length > 0;
    const showClearButton = allowClear && !disabled && selectedValues.length > 0;
    const comboboxLabel = ariaLabel ?? labels?.combobox ?? "选择器";

    return (
      <div
        {...props}
        ref={ref}
        data-slot="select"
        data-odui-component="select"
        data-mode={mode}
        data-size={size}
        data-open={isOpen ? "true" : undefined}
        data-loading={loading ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
        data-preview-state={disabled ? undefined : preview}
        className={cn("relative w-full font-sans", className)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setOpen(false);
          }
          onBlur?.(event);
        }}
      >
        <div
          data-slot="select-control"
          data-preview-state={disabled ? undefined : preview}
          className={cn(
            controlBox,
            selectControlSizes[size],
            hasTags && selectTagControlPadding[size],
            isOpen && "ring-1",
            disabled ? "cursor-not-allowed opacity-50" : "cursor-text",
          )}
          onMouseDown={(event) => {
            if (disabled) return;
            const target = event.target as HTMLElement;
            if (target.closest("button")) return;
            if (target !== inputRef.current) {
              event.preventDefault();
              inputRef.current?.focus();
            }
            setOpen(searchable ? true : !isOpen);
          }}
        >
          {isMultiple
            ? selectedValues.map((val) => {
                const option = optionByValue.get(val) ?? { value: val, label: val };
                const onClose = () => removeValue(val);
                if (tagRender) {
                  return (
                    <span key={val} data-slot="select-tag">
                      {tagRender({ option, closable: !disabled, onClose })}
                    </span>
                  );
                }
                return (
                  <span
                    key={val}
                    data-slot="select-tag"
                    className={cn(
                      "inline-flex max-w-full items-center gap-1 bg-hover font-normal text-text-0",
                      selectTagSizes[size],
                    )}
                  >
                    <span className="truncate">{option.label}</span>
                    {!disabled ? (
                      <button
                        type="button"
                        aria-label={labels?.removeTag?.(option.label) ?? `移除 ${option.label}`}
                        data-slot="select-tag-remove"
                        data-preview-state={preview}
                        className={tagRemoveButton}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={(event) => {
                          event.stopPropagation();
                          onClose();
                        }}
                      >
                        <CloseGlyph />
                      </button>
                    ) : null}
                  </span>
                );
              })
            : null}

          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-label={comboboxLabel}
            aria-expanded={isOpen}
            aria-busy={loading || undefined}
            aria-controls={isOpen ? listboxId : undefined}
            aria-autocomplete={searchable ? "list" : "none"}
            aria-activedescendant={
              isOpen && resolvedActiveIndex >= 0 ? `${listboxId}-${resolvedActiveIndex}` : undefined
            }
            autoComplete="off"
            readOnly={!searchable}
            disabled={disabled}
            value={inputDisplayValue}
            placeholder={inputPlaceholder}
            className={cn(
              "min-w-8 flex-1 bg-transparent py-0 leading-tight placeholder:text-text-muted outline-hidden",
              selectInputSizes[size],
              !isMultiple && isOpen && !searchable ? "text-text-muted" : "text-text-0",
              !searchable && !disabled && "cursor-pointer",
              disabled && "cursor-not-allowed text-text-muted",
            )}
            onChange={(event) => {
              if (!searchable) return;
              setSearch(event.target.value);
              setActiveIndex(0);
              if (!isOpen) setOpen(true);
            }}
            onKeyDown={handleKeyDown}
          />

          <span
            className={cn(
              "absolute top-1/2 right-0.5 grid -translate-y-1/2 place-items-center text-text-muted",
              selectSuffixSizes[size],
            )}
          >
            {loading ? (
              <SpinnerGlyph />
            ) : (
              <>
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none col-start-1 row-start-1 inline-flex transition-opacity ease-out-quint duration-press",
                    showClearButton &&
                      "group-hover/select:opacity-0 group-focus-within/select:opacity-0 group-data-[preview-state=hover]/select:opacity-0 group-data-[preview-state=focus]/select:opacity-0",
                  )}
                >
                  {searchable && isOpen ? <SearchGlyph /> : <ChevronDownGlyph open={isOpen} />}
                </span>
                {showClearButton ? (
                  <button
                    type="button"
                    aria-label={labels?.clear ?? "清空选择"}
                    data-slot="select-clear"
                    data-preview-state={preview}
                    className={cn(
                      clearCircleButton,
                      "col-start-1 row-start-1 opacity-0 group-hover/select:opacity-100 group-focus-within/select:opacity-100 group-data-[preview-state=hover]/select:opacity-100 group-data-[preview-state=focus]/select:opacity-100 focus-visible:opacity-100",
                    )}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={(event) => {
                      event.stopPropagation();
                      commitValues([]);
                      setSearch("");
                      inputRef.current?.focus();
                    }}
                  >
                    <CloseGlyph size={size === "mini" ? 12 : 14} />
                  </button>
                ) : null}
              </>
            )}
          </span>
        </div>

        {isOpen ? (
          <div
            id={listboxId}
            role="listbox"
            aria-multiselectable={isMultiple || undefined}
            aria-label={labels?.listbox ?? "选项列表"}
            data-slot="select-listbox"
            className="absolute inset-x-0 top-full z-30 mt-1 flex max-h-64 flex-col gap-px overflow-auto rounded-(--r4) border border-outline-border bg-(--od-raised) p-1 shadow-none"
          >
            {filteredOptions.length === 0 ? (
              <div
                data-slot="select-empty"
                className="px-2 py-2 text-center text-step-13 text-text-muted"
              >
                {emptyText ?? labels?.empty ?? "无匹配项"}
              </div>
            ) : (
              filteredOptions.map((option, index) => {
                const selected = selectedSet.has(option.value);
                const highlighted = index === resolvedActiveIndex;
                return (
                  <div
                    key={option.value}
                    id={`${listboxId}-${index}`}
                    role="option"
                    aria-selected={selected}
                    aria-disabled={option.disabled || undefined}
                    data-slot="select-option"
                    data-selected={selected ? "true" : undefined}
                    data-highlighted={highlighted ? "true" : undefined}
                    className={cn(
                      "flex h-(--od-option-height) shrink-0 items-center justify-between gap-2 rounded-(--r3) px-2 text-step-14 select-none",
                      "transition-colors ease-out-quint duration-press",
                      option.disabled
                        ? "cursor-not-allowed text-foreground-disabled opacity-60"
                        : "cursor-pointer text-text-0",
                      selected
                        ? "bg-hover font-medium"
                        : highlighted
                          ? "bg-hover font-normal"
                          : "font-normal",
                      !option.disabled && !selected && "hover:bg-hover",
                    )}
                    onMouseEnter={() => {
                      if (!option.disabled) setActiveIndex(index);
                    }}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => toggleOption(option)}
                  >
                    <span className="min-w-0 flex-1 truncate">
                      {optionRender ? optionRender(option) : option.label}
                    </span>
                    {isMultiple && selected ? (
                      <span
                        aria-hidden="true"
                        data-slot="select-check"
                        className="inline-flex shrink-0 text-text-0"
                      >
                        <CheckGlyph />
                      </span>
                    ) : null}
                  </div>
                );
              })
            )}
          </div>
        ) : null}
      </div>
    );
  },
);
Select.displayName = "Select";
