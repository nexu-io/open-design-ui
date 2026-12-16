import { forwardRef, useId, useMemo, useRef, useState, type ReactNode } from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export interface CascaderOption {
  value: string;
  label: string;
  disabled?: boolean;
  children?: readonly CascaderOption[];
}

export interface CascaderProps {
  label: string;
  options?: readonly CascaderOption[];
  defaultValue?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  value?: string;
  onValueChange?: (value: string) => void;
  onPathChange?: (values: readonly string[], labels: readonly string[]) => void;
  suggestions?: (text: string) => readonly string[];
  mode?: "input" | "select" | "search" | "compact" | "clear";
  separator?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  icon?: ReactNode;
  "data-preview-state"?: PreviewState;
}

interface FlattenedLeaf {
  values: string[];
  labels: string[];
  text: string;
  disabled: boolean;
}

function flattenTree(
  nodes: readonly CascaderOption[],
  separator: string,
  prefixValues: string[] = [],
  prefixLabels: string[] = [],
  parentDisabled = false
): FlattenedLeaf[] {
  const result: FlattenedLeaf[] = [];
  for (const node of nodes) {
    const nextValues = [...prefixValues, node.value];
    const nextLabels = [...prefixLabels, node.label];
    const isDisabled = parentDisabled || Boolean(node.disabled);
    if (node.children && node.children.length > 0) {
      result.push(...flattenTree(node.children, separator, nextValues, nextLabels, isDisabled));
    } else {
      result.push({
        values: nextValues,
        labels: nextLabels,
        text: nextLabels.join(separator),
        disabled: isDisabled,
      });
    }
  }
  return result;
}

/** Cascading option selector supporting multi-level tree menus and keyword filtering. */
export const Cascader = forwardRef<HTMLInputElement, CascaderProps>(function Cascader(
  {
    label,
    options: treeOptions,
    defaultValue = "",
    defaultOpen = false,
    open: controlledOpen,
    onOpenChange,
    value,
    onValueChange,
    onPathChange,
    suggestions,
    mode = "select",
    separator = " / ",
    placeholder = "请输入关键词",
    disabled,
    className,
    icon,
    "data-preview-state": preview,
  },
  ref
) {
  const [draft, setDraft] = useState(defaultValue);
  const [expanded, setExpanded] = useState(mode !== "compact");
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen && expanded);
  const open = disabled ? false : controlledOpen ?? uncontrolledOpen;
  const [active, setActive] = useState(open ? 0 : -1);
  const [activePath, setActivePath] = useState<string[]>([]);
  const innerInput = useRef<HTMLInputElement>(null);
  const id = useId();
  const text = value ?? draft;

  function setInputRef(node: HTMLInputElement | null) {
    innerInput.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  }

  function setOpenState(next: boolean) {
    if (disabled && next) return;
    if (controlledOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  const hasTree = Boolean(treeOptions && treeOptions.length > 0 && mode !== "input");
  const flattenedTree = useMemo(
    () => (hasTree && treeOptions ? flattenTree(treeOptions, separator) : []),
    [hasTree, treeOptions, separator]
  );

  const isTreeSearch = hasTree && mode !== "select" && text.trim().length > 0;
  const filteredTreeLeaves = useMemo(() => {
    if (!isTreeSearch) return [];
    const q = text.trim().toLowerCase();
    return flattenedTree.filter((leaf) => !leaf.disabled && leaf.text.toLowerCase().includes(q));
  }, [isTreeSearch, flattenedTree, text]);

  const flatOptions =
    !hasTree && text.trim() && mode !== "input"
      ? suggestions?.(text) ?? [0, 1, 2].map((i) => text + "_" + i)
      : [];

  // Build visible columns for multi-level tree options when not in filtered search list.
  const columns: (readonly CascaderOption[])[] = [];
  if (hasTree && !isTreeSearch && treeOptions) {
    columns.push(treeOptions);
    let currentLevel: readonly CascaderOption[] = treeOptions;
    for (const seg of activePath) {
      const matched = currentLevel.find((opt) => opt.value === seg);
      if (matched?.children && matched.children.length > 0) {
        columns.push(matched.children);
        currentLevel = matched.children;
      } else {
        break;
      }
    }
  }

  const listItemsCount = isTreeSearch ? filteredTreeLeaves.length : flatOptions.length;
  const showFlatList = isTreeSearch || (!hasTree && flatOptions.length > 0);
  const visible = open && !disabled && (showFlatList ? listItemsCount > 0 : hasTree);

  const change = (next: string) => {
    if (value === undefined) setDraft(next);
    onValueChange?.(next);
    setActive(-1);
  };

  function chooseFlat(option: string) {
    change(option);
    setOpenState(false);
    innerInput.current?.focus();
  }

  function chooseLeaf(leaf: FlattenedLeaf) {
    setActivePath(leaf.values);
    change(leaf.text);
    onPathChange?.(leaf.values, leaf.labels);
    setOpenState(false);
    innerInput.current?.focus();
  }

  function chooseTreeOption(level: number, option: CascaderOption) {
    if (option.disabled || !treeOptions) return;
    const nextPath = [...activePath.slice(0, level), option.value];
    setActivePath(nextPath);
    if (option.children && option.children.length > 0) {
      return;
    }
    const labels: string[] = [];
    let levelNodes: readonly CascaderOption[] = treeOptions;
    for (const seg of nextPath) {
      const found = levelNodes.find((item) => item.value === seg);
      if (!found) break;
      labels.push(found.label);
      levelNodes = found.children ?? [];
    }
    change(labels.join(separator));
    onPathChange?.(nextPath, labels);
    setOpenState(false);
    innerInput.current?.focus();
  }

  const action = !expanded
    ? "展开搜索"
    : mode === "clear"
    ? "清空输入"
    : mode === "select"
    ? "切换输入建议"
    : "搜索";

  return (
    <div
      data-slot="cascader"
      data-odui-component="cascader"
      data-preview-state={preview}
      className={cn(
        "relative flex h-[38px] max-w-full items-center rounded-(--r4) border border-border bg-(--od-bg) font-sans text-step-14 text-text-0 motion-safe:transition-[width]",
        "hover:border-border-strong data-[preview-state=hover]:border-border-strong",
        "focus-within:border-border-strong data-[preview-state=focus]:border-border-strong",
        expanded ? "w-60 pr-0.5 pl-2" : "w-[38px] justify-center",
        disabled && "opacity-50",
        className
      )}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setOpenState(false);
          if (mode === "compact" && !text) setExpanded(false);
        }
      }}
    >
      <input
        hidden={!expanded}
        ref={setInputRef}
        aria-label={label}
        autoComplete="off"
        disabled={disabled}
        readOnly={hasTree && mode === "select"}
        value={text}
        placeholder={placeholder}
        {...(mode !== "input"
          ? {
              role: "combobox",
              "aria-expanded": visible,
              "aria-controls": visible ? id : undefined,
              "aria-autocomplete":
                hasTree && mode === "select" ? ("none" as const) : ("list" as const),
              "aria-activedescendant":
                showFlatList && visible && active >= 0 && active < listItemsCount
                  ? id + active
                  : undefined,
            }
          : {})}
        className="min-w-0 flex-1 border-0 bg-transparent p-0 font-sans text-step-14 text-inherit placeholder:text-text-muted outline-hidden"
        onClick={() => setOpenState(true)}
        onChange={(e) => {
          change(e.target.value);
          setOpenState(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            if (!visible && mode === "compact") setExpanded(false);
            setOpenState(false);
            return;
          }
          if (showFlatList) {
            if (e.key === "Enter" && visible && active >= 0 && active < listItemsCount) {
              e.preventDefault();
              if (isTreeSearch) chooseLeaf(filteredTreeLeaves[active]!);
              else chooseFlat(flatOptions[active]!);
            }
            if (listItemsCount > 0 && ["ArrowDown", "ArrowUp"].includes(e.key)) {
              e.preventDefault();
              setOpenState(true);
              setActive(
                !visible || active < 0
                  ? e.key === "ArrowDown"
                    ? 0
                    : listItemsCount - 1
                  : (active + (e.key === "ArrowDown" ? 1 : -1) + listItemsCount) % listItemsCount
              );
            }
          } else if (hasTree && (e.key === "ArrowDown" || e.key === "Enter")) {
            e.preventDefault();
            setOpenState(true);
          }
        }}
      />
      {mode !== "input" && (mode !== "clear" || text) && (
        <button
          type="button"
          disabled={disabled}
          aria-label={action}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-(--r3) border-0 bg-transparent p-0 text-inherit hover:bg-hover data-[preview-state=hover]:bg-hover active:scale-95 data-[preview-state=active]:scale-95 focus-visible:outline-2 focus-visible:outline-ring data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-ring"
          data-preview-state={preview}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (!expanded) setExpanded(true);
            if (mode === "clear") {
              setActivePath([]);
              onPathChange?.([], []);
              chooseFlat("");
            } else {
              setOpenState(!open);
            }
            requestAnimationFrame(() => innerInput.current?.focus());
          }}
        >
          {icon ?? (
            <svg
              aria-hidden="true"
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
      {visible && hasTree && !isTreeSearch && (
        <div
          id={id}
          role="group"
          aria-label={label}
          data-slot="cascader-menu"
          className="absolute left-0 top-full z-30 mt-1 flex rounded-(--r3) border border-border bg-raised p-1 shadow-(--od-shadow-popover-v33)"
        >
          {columns.map((col, level) => (
            <ul
              key={level}
              role="listbox"
              aria-label={`${label} 第 ${level + 1} 级`}
              className={cn(
                "m-0 flex min-w-32 list-none flex-col gap-0.5 p-0",
                level > 0 && "ms-1 border-l border-(--od-border-subtle) ps-1"
              )}
            >
              {col.map((opt) => {
                const selected = activePath[level] === opt.value;
                const hasChildren = Boolean(opt.children && opt.children.length > 0);
                return (
                  <li key={opt.value} role="none">
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      disabled={opt.disabled}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => chooseTreeOption(level, opt)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-(--r2) border-0 bg-transparent px-2 py-1 text-left font-sans text-step-13 text-text-0 cursor-pointer",
                        "hover:bg-hover aria-selected:bg-hover aria-selected:font-medium",
                        "disabled:cursor-not-allowed disabled:opacity-40"
                      )}
                    >
                      <span className="truncate">{opt.label}</span>
                      {hasChildren && (
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          aria-hidden="true"
                          className="shrink-0 text-text-muted"
                        >
                          <path d="m6 3 5 5-5 5" />
                        </svg>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      )}
      {visible && showFlatList && (
        <div
          role="listbox"
          aria-label="输入建议"
          id={id}
          className="absolute inset-x-0 top-full z-30 mt-1 rounded-(--r3) border border-border bg-raised p-1 shadow-none"
        >
          {isTreeSearch
            ? filteredTreeLeaves.map((leaf, i) => (
                <div
                  role="option"
                  key={leaf.values.join("/")}
                  id={id + i}
                  aria-selected={i === active}
                  className="cursor-pointer truncate rounded-(--r2) px-2 py-1 hover:bg-hover aria-selected:bg-hover"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => chooseLeaf(leaf)}
                >
                  {leaf.text}
                </div>
              ))
            : flatOptions.map((option, i) => (
                <div
                  role="option"
                  key={i}
                  id={id + i}
                  aria-selected={i === active}
                  className="cursor-pointer truncate rounded-(--r2) px-2 py-1 hover:bg-hover aria-selected:bg-hover"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => chooseFlat(option)}
                >
                  {option}
                </div>
              ))}
        </div>
      )}
    </div>
  );
});
Cascader.displayName = "Cascader";
