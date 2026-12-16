import { forwardRef, useRef, useState, type ReactNode } from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export interface CanvasDockTool {
  id: string;
  label: string;
  icon: ReactNode;
  divider?: boolean;
  disabled?: boolean;
}

export interface CanvasDockProps {
  tools: readonly CanvasDockTool[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  label?: string;
  className?: string;
  "data-preview-state"?: PreviewState;
}

export const CanvasDock = forwardRef<HTMLDivElement, CanvasDockProps>(function CanvasDock(
  {
    tools,
    value,
    defaultValue = null,
    onValueChange,
    label = "画布工具栏",
    className,
    "data-preview-state": previewState,
  },
  ref
) {
  const [uncontrolled, setUncontrolled] = useState<string | null>(defaultValue);
  const isControlled = value !== undefined;
  const selected = isControlled ? value : uncontrolled;
  const firstEnabled = tools.findIndex((t) => !t.disabled);
  const [index, setIndex] = useState(() => {
    const initial = tools.findIndex((t) => t.id === (value ?? defaultValue) && !t.disabled);
    return initial >= 0 ? initial : Math.max(0, firstEnabled);
  });
  const root = useRef<HTMLDivElement>(null);

  function setRootRef(node: HTMLDivElement | null) {
    root.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  }

  function select(id: string | null) {
    if (!isControlled) setUncontrolled(id);
    onValueChange?.(id);
  }

  const active = tools.findIndex((t) => t.id === selected);
  const tabStop =
    tools[index] && !tools[index]!.disabled ? index : firstEnabled;

  return (
    <div
      ref={setRootRef}
      role="toolbar"
      aria-label={label}
      data-slot="canvas-dock"
      data-odui-component="canvas-dock"
      data-preview-state={previewState}
      className={cn(
        "relative flex max-w-full items-center overflow-x-auto rounded-full bg-(--od-tooltip-bg) p-1 text-(--od-tooltip-fg) shadow-lg",
        className
      )}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          select(null);
          return;
        }
        const enabledIndices = tools
          .map((tool, i) => (tool.disabled ? -1 : i))
          .filter((i) => i >= 0);
        if (enabledIndices.length === 0) return;
        const pos = enabledIndices.indexOf(tabStop);
        const currentPos = pos >= 0 ? pos : 0;
        const nextMap: Record<string, number> = {
          Home: enabledIndices[0]!,
          End: enabledIndices[enabledIndices.length - 1]!,
          ArrowLeft:
            enabledIndices[(currentPos + enabledIndices.length - 1) % enabledIndices.length]!,
          ArrowRight: enabledIndices[(currentPos + 1) % enabledIndices.length]!,
        };
        if (e.key in nextMap) {
          e.preventDefault();
          const i = nextMap[e.key]!;
          setIndex(i);
          root.current?.querySelectorAll("button")[i]?.focus();
          select(tools[i]!.id);
        }
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1 size-9 rounded-full bg-current/20 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(.34,1.56,.64,1)]"
        style={{
          transform: "translateX(" + active * 100 + "%)",
          visibility: active < 0 ? "hidden" : "visible",
        }}
      />
      {tools.map(({ id, label: toolLabel, icon, divider, disabled }, i) => (
        <button
          key={id}
          type="button"
          title={toolLabel}
          aria-label={toolLabel}
          aria-pressed={selected === id}
          disabled={disabled}
          data-preview-state={previewState}
          tabIndex={!disabled && i === tabStop ? 0 : -1}
          onFocus={() => setIndex(i)}
          onClick={() => select(id === selected ? null : id)}
          className={cn(
            "relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-inherit",
            "hover:bg-current/10 data-[preview-state=hover]:bg-current/10",
            "active:scale-95 data-[preview-state=active]:scale-95",
            "focus-visible:outline-2 focus-visible:outline-ring data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-ring",
            "disabled:opacity-40 disabled:cursor-not-allowed [&>svg]:size-[18px]",
            divider && "before:absolute before:left-0 before:h-4 before:border-l before:opacity-25"
          )}
        >
          {icon}
        </button>
      ))}
    </div>
  );
});
CanvasDock.displayName = "CanvasDock";
