import { useState, type ReactNode } from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export interface CanvasDockProps {
  tools: readonly {
    id: string;
    label: string;
    icon: ReactNode;
    divider?: boolean;
    disabled?: boolean;
  }[];
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  className?: string;
  "aria-label"?: string;
  "data-preview-state"?: PreviewState;
}

export function CanvasDock({
  tools,
  defaultValue = null,
  onValueChange,
  className,
  "aria-label": ariaLabel = "画布工具栏",
  "data-preview-state": previewState,
}: CanvasDockProps) {
  const [selected, setSelected] = useState(defaultValue);
  const [focused, setFocused] = useState(defaultValue);
  // Resolve by ID so reordering, disabling or removing a tool never strands the tab stop.
  const enabled = tools.filter((tool) => !tool.disabled);
  const tabStop = enabled.find((tool) => tool.id === focused) ?? enabled[0];
  const active = tools.findIndex((tool) => !tool.disabled && tool.id === selected);

  function select(id: string | null) {
    setSelected(id);
    onValueChange?.(id);
  }

  return (
    <div
      role="toolbar"
      aria-label={ariaLabel}
      data-slot="canvas-dock"
      data-odui-component="canvas-dock"
      className={cn(
        "relative flex max-w-full items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-full bg-(--od-tooltip-bg) p-1 text-(--od-tooltip-fg) shadow-lg",
        className
      )}
      onKeyDown={(e) => {
        if (!tabStop) return;
        if (e.key === "Escape") {
          select(null);
          return;
        }
        const index = enabled.indexOf(tabStop);
        const count = enabled.length;
        const next: Record<string, number> = {
          Home: 0,
          End: count - 1,
          ArrowLeft: (index + count - 1) % count,
          ArrowRight: (index + 1) % count,
        };
        const tool = enabled[next[e.key]];
        if (!tool) return;
        e.preventDefault();
        const button =
          e.currentTarget.querySelectorAll<HTMLButtonElement>(":scope > button")[
            tools.indexOf(tool)
          ];
        button?.focus();
        select(tool.id);
      }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute left-1 size-9 rounded-full bg-current/20 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(.34,1.56,.64,1)]"
        style={{
          transform: "translateX(" + active * 100 + "%)",
          visibility: active < 0 ? "hidden" : "visible",
        }}
      />
      {tools.map(({ id, label, icon, divider, disabled }, i) => (
        <button
          key={id}
          type="button"
          title={label}
          aria-label={label}
          aria-pressed={active === i}
          disabled={disabled}
          data-preview-state={disabled ? undefined : previewState}
          tabIndex={id === tabStop?.id ? 0 : -1}
          onFocus={() => setFocused(id)}
          onClick={() => select(id === selected ? null : id)}
          className={cn(
            "relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-transparent text-inherit [&>svg]:size-[18px]",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "enabled:hover:bg-current/10 data-[preview-state=hover]:bg-current/10",
            "enabled:active:scale-95 data-[preview-state=active]:scale-95",
            "focus-visible:outline-2 data-[preview-state=focus]:outline-2",
            divider && "before:absolute before:left-0 before:h-4 before:border-l before:opacity-25"
          )}
        >
          {icon}
        </button>
      ))}
    </div>
  );
}
