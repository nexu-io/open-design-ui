import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "./cn.js";
import type { PreviewState } from "./button.js";

export type SwitchSize = "md" | "lg";

export interface SwitchProps extends Omit<ComponentPropsWithoutRef<"input">, "type" | "role" | "size"> {
  /** Decorative text or icon shown inside the track while on. */
  checkedChildren?: ReactNode;
  /** Decorative text or icon shown inside the track while off. */
  uncheckedChildren?: ReactNode;
  /** Track height: md is 24px (default), lg is 28px. */
  size?: SwitchSize;
  "data-preview-state"?: PreviewState;
}

// Both states share one grid cell, so the track fits the wider one and never resizes on toggle.
const contentClasses =
  "col-start-1 row-start-1 inline-flex items-center justify-center gap-1 whitespace-nowrap text-step-12 leading-none transition-opacity duration-hover ease-out-quint motion-reduce:transition-none";

// Thumb sits 2px inside the track; content keeps clear of the thumb by its width plus 4px.
const switchSizes: Record<
  SwitchSize,
  { track: string; thumb: string; rail: string; checked: string; unchecked: string }
> = {
  md: {
    track: "h-6 min-w-12",
    thumb: "size-5",
    rail: "right-5.5",
    checked: "pr-6.5 pl-2",
    unchecked: "pr-2 pl-6.5",
  },
  lg: {
    track: "h-7 min-w-14",
    thumb: "size-6",
    rail: "right-6.5",
    checked: "pr-7.5 pl-2.5",
    unchecked: "pr-2.5 pl-7.5",
  },
};

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      children,
      className,
      disabled,
      checkedChildren,
      uncheckedChildren,
      size = "md",
      "data-preview-state": state,
      ...props
    },
    ref
  ) => {
    const sizes = switchSizes[size];
    return (
    <label
      data-slot="switch"
      data-odui-component="switch"
      data-size={size}
      data-preview-state={disabled ? undefined : state}
      className={cn(
        "group/switch relative inline-flex items-center gap-2 text-step-14 text-text-0",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        className
      )}
    >
      <input
        {...props}
        ref={ref}
        type="checkbox"
        role="switch"
        disabled={disabled}
        data-preview-state={disabled ? undefined : state}
        className="peer absolute inset-0 m-0 size-full cursor-[inherit] opacity-0"
      />
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-grid shrink-0 rounded-full bg-(--od-border-strong)",
          sizes.track,
          "transition-colors duration-hover ease-out-quint motion-reduce:transition-none",
          "peer-checked:bg-accent",
          "peer-enabled:peer-active:scale-95 peer-data-[preview-state=active]:scale-95",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
          "peer-data-[preview-state=focus]:outline-2 peer-data-[preview-state=focus]:outline-offset-2 peer-data-[preview-state=focus]:outline-ring"
        )}
      >
        {checkedChildren != null && (
          <span
            data-slot="switch-checked-content"
            className={cn(
              contentClasses,
              sizes.checked,
              "text-bg-0 opacity-0 group-has-checked/switch:opacity-100"
            )}
          >
            {checkedChildren}
          </span>
        )}
        {uncheckedChildren != null && (
          <span
            data-slot="switch-unchecked-content"
            className={cn(
              contentClasses,
              sizes.unchecked,
              "text-(--od-on-brand) group-has-checked/switch:opacity-0"
            )}
          >
            {uncheckedChildren}
          </span>
        )}
        {/* The rail is the track minus the thumb, so 100% of its width is the exact travel. */}
        <span
          className={cn(
            "absolute inset-y-0.5 left-0.5 transition-transform duration-hover ease-out-quint group-has-checked/switch:translate-x-full motion-reduce:transition-none",
            sizes.rail
          )}
        >
          <span className={cn("block rounded-full bg-bg-0", sizes.thumb)} />
        </span>
      </span>
      {children}
    </label>
    );
  }
);
Switch.displayName = "Switch";
