import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { cn } from "./cn.js";
import type { PreviewState } from "./button.js";

export interface CheckboxProps extends Omit<ComponentPropsWithoutRef<"input">, "type"> {
  "data-preview-state"?: PreviewState;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ children, className, disabled, "data-preview-state": state, ...props }, ref) => (
    <label
      data-slot="checkbox"
      data-odui-component="checkbox"
      data-preview-state={state}
      className={cn(
        "relative inline-flex items-center gap-2 text-step-14 text-text-0",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        className
      )}
    >
      <input
        {...props}
        ref={ref}
        type="checkbox"
        disabled={disabled}
        data-preview-state={state}
        className="peer absolute inset-0 m-0 size-full cursor-[inherit] opacity-0"
      />
      <span
        aria-hidden
        className={cn(
          "grid size-4 shrink-0 place-items-center rounded-(--r1) border border-(--od-border-subtle) text-transparent",
          "peer-checked:border-(--B5) peer-checked:bg-(--B5) peer-checked:text-black",
          "peer-enabled:peer-hover:border-(--od-border-strong) peer-data-[preview-state=hover]:border-(--od-border-strong)",
          "peer-active:scale-95 peer-data-[preview-state=active]:scale-95",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-data-[preview-state=focus]:outline-2 peer-data-[preview-state=focus]:outline-ring"
        )}
      >
        <svg
          viewBox="0 0 16 16"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
        >
          <path d="m2 8 4 4 8-8" />
        </svg>
      </span>
      {children}
    </label>
  )
);
Checkbox.displayName = "Checkbox";
