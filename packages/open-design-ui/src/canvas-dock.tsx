import { useRef, useState, type ReactNode } from "react";
import { cn } from "./cn.js";

export interface CanvasDockProps {
  tools: readonly { id: string; label: string; icon: ReactNode; divider?: boolean }[];
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  className?: string;
}
export function CanvasDock({ tools, defaultValue = null, onValueChange, className }: CanvasDockProps) {
  const [selected, setSelected] = useState(defaultValue);
  const [index, setIndex] = useState(
    Math.max(
      0,
      tools.findIndex((t) => t.id === defaultValue)
    )
  );
  const root = useRef<HTMLDivElement>(null);
  function select(id: string | null) {
    setSelected(id);
    onValueChange?.(id);
  }
  const active = tools.findIndex((t) => t.id === selected);
  return (
    <div
      ref={root}
      role="toolbar"
      aria-label="画布工具栏"
      data-slot="canvas-dock"
      data-odui-component="canvas-dock"
      className={cn(
        "relative flex max-w-full items-center overflow-x-auto rounded-full bg-(--od-tooltip-bg) p-1 text-(--od-tooltip-fg) shadow-lg",
        className
      )}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          select(null);
          return;
        }
        const count = tools.length;
        const next: Record<string, number> = {
          Home: 0,
          End: count - 1,
          ArrowLeft: (index + count - 1) % count,
          ArrowRight: (index + 1) % count,
        };
        if (e.key in next) {
          e.preventDefault();
          const i = next[e.key];
          root.current?.querySelectorAll("button")[i].focus();
          select(tools[i].id);
        }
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
      {tools.map(({ id, label, icon, divider }, i) => (
        <button
          key={id}
          type="button"
          title={label}
          aria-label={label}
          aria-pressed={selected === id}
          tabIndex={i === Math.min(index, tools.length - 1) ? 0 : -1}
          onFocus={() => setIndex(i)}
          onClick={() => select(id === selected ? null : id)}
          className={cn(
            "relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-transparent text-inherit hover:bg-current/10 data-[preview-state=hover]:bg-current/10 active:scale-95 data-[preview-state=active]:scale-95 focus-visible:outline-2 data-[preview-state=focus]:outline-2 [&>svg]:size-[18px]",
            divider && "before:absolute before:left-0 before:h-4 before:border-l before:opacity-25"
          )}
        >
          {icon}
        </button>
      ))}
    </div>
  );
}
