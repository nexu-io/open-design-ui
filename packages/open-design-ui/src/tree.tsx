import {
  forwardRef,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export interface TreeNode {
  /** Unique across the entire tree, including collapsed branches. */
  value: string;
  label: ReactNode;
  children?: readonly TreeNode[];
  "data-preview-state"?: PreviewState;
}

export interface TreeProps extends Omit<HTMLAttributes<HTMLUListElement>, "children" | "defaultValue"> {
  items: readonly TreeNode[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  expandedValues?: readonly string[];
  defaultExpandedValues?: readonly string[];
  onExpandedValuesChange?: (values: string[]) => void;
  /** Draw connecting lines between nested nodes. Defaults to true. */
  showLine?: boolean;
}

function visibleValues(items: readonly TreeNode[], expanded: Set<string>, result: string[] = []) {
  for (const item of items) {
    result.push(item.value);
    if (item.children && expanded.has(item.value)) visibleValues(item.children, expanded, result);
  }
  return result;
}

/** Single-select tree. Moving focus, expanding a branch and selecting a label are independent. */
export const Tree = forwardRef<HTMLUListElement, TreeProps>(function Tree(
  {
    items, value, defaultValue = null, onValueChange,
    expandedValues, defaultExpandedValues = [], onExpandedValuesChange,
    showLine = true, className, ...props
  },
  ref,
) {
  const id = useId();
  const nodes = useRef(new Map<string, HTMLLIElement>());
  const [selection, setSelection] = useState(defaultValue);
  const [open, setOpen] = useState(defaultExpandedValues);
  const [focused, setFocused] = useState<string | null>(null);
  const selected = value === undefined ? selection : value;
  const expanded = new Set(expandedValues ?? open);
  const visible = visibleValues(items, expanded);
  const tabStop = [focused, selected].find((key) => key !== null && visible.includes(key)) ?? visible[0];

  function select(key: string) {
    if (key === selected) return;
    if (value === undefined) setSelection(key);
    onValueChange?.(key);
  }

  function toggle(key: string) {
    const next = new Set(expanded);
    if (!next.delete(key)) next.add(key);
    const values = [...next];
    if (expandedValues === undefined) setOpen(values);
    onExpandedValuesChange?.(values);
  }

  function navigate(event: KeyboardEvent<HTMLLIElement>, item: TreeNode, parent?: string) {
    // A nested treeitem handles its own key events before they bubble to its ancestors.
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = item.value;
    const branch = !!item.children?.length;
    let target: string | undefined;
    switch (event.key) {
      case "ArrowDown": target = visible[visible.indexOf(key) + 1]; break;
      case "ArrowUp": target = visible[visible.indexOf(key) - 1]; break;
      case "Home": target = visible[0]; break;
      case "End": target = visible.at(-1); break;
      case "ArrowRight":
        if (branch && !expanded.has(key)) toggle(key);
        else target = item.children?.[0]?.value;
        break;
      case "ArrowLeft":
        if (branch && expanded.has(key)) toggle(key);
        else target = parent;
        break;
      case "Enter":
      case " ":
        select(key);
        break;
      default: return;
    }
    event.preventDefault();
    if (target !== undefined) nodes.current.get(target)?.focus();
  }

  function renderNodes(siblings: readonly TreeNode[], prefix: string, parent?: string): ReactNode {
    return siblings.map((item, index) => {
      const key = item.value;
      const labelId = `${prefix}-${index}`;
      const branch = !!item.children?.length;
      const isOpen = branch && expanded.has(key);
      const last = index === siblings.length - 1;
      const preview = item["data-preview-state"];
      return (
        <li
          role="treeitem"
          key={key}
          ref={(element) => {
            if (element) nodes.current.set(key, element);
            else nodes.current.delete(key);
          }}
          data-slot="tree-item"
          data-value={key}
          data-preview-state={preview}
          aria-labelledby={labelId}
          aria-expanded={branch ? isOpen : undefined}
          aria-selected={key === selected}
          tabIndex={key === tabStop ? 0 : -1}
          className={cn(
            "m-0 min-w-0 p-0 outline-none",
            "focus-visible:[&>div>[data-slot=tree-label]]:outline-2 focus-visible:[&>div>[data-slot=tree-label]]:outline-ring",
            "data-[preview-state=focus]:[&>div>[data-slot=tree-label]]:outline-2 data-[preview-state=focus]:[&>div>[data-slot=tree-label]]:outline-ring",
          )}
          onFocus={(event) => {
            if (event.target === event.currentTarget) setFocused(key);
          }}
          onKeyDown={(event) => navigate(event, item, parent)}
          onClick={(event) => {
            const target = event.target as Element;
            if (target.closest('[role="treeitem"]') !== event.currentTarget) return;
            const isToggle = branch && target.closest('[data-slot="tree-toggle"]');
            if (!isToggle && target !== event.currentTarget && !target.closest('[data-slot="tree-label"]')) return;
            event.currentTarget.focus();
            if (isToggle) toggle(key);
            else select(key);
          }}
        >
          <div data-slot="tree-row" className="flex h-7 min-w-0 items-start gap-1">
            {branch ? (
              <span
                data-slot="tree-toggle"
                data-preview-state={preview}
                aria-hidden="true"
                className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-md hover:bg-hover data-[preview-state=hover]:bg-hover active:bg-press data-[preview-state=active]:bg-press"
              >
                <svg
                  viewBox="0 0 12 12"
                  width="12"
                  height="12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  className={cn("motion-safe:transition-transform duration-press", !isOpen && "-rotate-90")}
                >
                  <path d="M.75 2.75 6 9.25l5.25-6.5" />
                </svg>
              </span>
            ) : (
              <span aria-hidden="true" className="relative h-full w-6 shrink-0">
                {showLine && parent !== undefined && (
                  <span
                    data-slot="tree-line"
                    className={cn(
                      "absolute start-[11px] top-0 w-2.5 border-s border-border",
                      "after:absolute after:inset-x-0 after:top-3 after:border-t after:border-border",
                      last ? "h-[13px]" : "h-full",
                    )}
                  />
                )}
              </span>
            )}
            <span
              id={labelId}
              data-slot="tree-label"
              data-preview-state={preview}
              className={cn(
                "h-6 min-w-0 cursor-pointer truncate rounded-[6px] px-2 leading-6",
                key === selected
                  ? "bg-(--od-tree-selected-bg) font-medium"
                  : "hover:bg-hover data-[preview-state=hover]:bg-hover",
                "active:bg-press data-[preview-state=active]:bg-press",
              )}
            >
              {item.label}
            </span>
          </div>
          {isOpen && item.children && (
            <ul
              role="group"
              className={cn(
                "relative m-0 list-none p-0 ps-6",
                showLine && !last && "before:absolute before:inset-y-0 before:start-[11px] before:border-s before:border-border",
              )}
            >
              {renderNodes(item.children, labelId, key)}
            </ul>
          )}
        </li>
      );
    });
  }

  return (
    <ul
      {...props}
      ref={ref}
      role="tree"
      data-slot="tree"
      data-odui-component="tree"
      className={cn("m-0 w-fit min-w-0 max-w-full list-none p-0 font-sans text-step-13 font-normal text-text-0", className)}
    >
      {renderNodes(items, id)}
    </ul>
  );
});
