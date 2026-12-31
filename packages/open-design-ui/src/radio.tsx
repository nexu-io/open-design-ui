import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { cn } from "./cn.js";
import type { PreviewState } from "./button.js";

export interface RadioProps extends Omit<ComponentPropsWithoutRef<"input">, "type"> {
  "data-preview-state"?: PreviewState;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ children, className, disabled, "data-preview-state": state, ...props }, ref) => (
    <label
      data-slot="radio"
      data-odui-component="radio"
      data-preview-state={disabled ? undefined : state}
      className={cn(
        "relative inline-flex items-center gap-2 text-step-14",
        disabled ? "cursor-not-allowed text-foreground-disabled" : "cursor-pointer text-text-0",
        className
      )}
    >
      <input
        {...props}
        ref={ref}
        type="radio"
        disabled={disabled}
        data-preview-state={disabled ? undefined : state}
        className="peer absolute inset-0 m-0 size-full cursor-[inherit] opacity-0"
      />
      <span
        aria-hidden="true"
        className={cn(
          "grid size-4 shrink-0 place-items-center rounded-full border text-transparent",
          disabled
            ? "border-transparent bg-disabled peer-checked:text-foreground-disabled"
            : [
                "border-outline-border",
                "peer-checked:border-(--od-brand) peer-checked:bg-(--od-brand) peer-checked:text-(--od-on-brand)",
                "peer-enabled:peer-active:scale-95 peer-data-[preview-state=active]:scale-95",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-data-[preview-state=focus]:outline-2 peer-data-[preview-state=focus]:outline-ring",
              ]
        )}
      >
        <span className="size-1.5 rounded-full bg-current" />
      </span>
      {children}
    </label>
  )
);
Radio.displayName = "Radio";
