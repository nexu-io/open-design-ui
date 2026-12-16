import { forwardRef, useEffect, useRef, type ComponentPropsWithoutRef } from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export interface CheckboxProps extends Omit<ComponentPropsWithoutRef<"input">, "type"> {
  indeterminate?: boolean;
  "data-preview-state"?: PreviewState;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ children, className, disabled, indeterminate = false, "data-preview-state": state, ...props }, ref) => {
    const innerRef = useRef<HTMLInputElement>(null);

    function setRefs(node: HTMLInputElement | null) {
      innerRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }

    useEffect(() => {
      if (innerRef.current) innerRef.current.indeterminate = indeterminate;
    }, [indeterminate]);

    return (
      <label
        data-slot="checkbox"
        data-odui-component="checkbox"
        data-indeterminate={indeterminate ? "" : undefined}
        data-preview-state={state}
        className={cn(
          "relative inline-flex items-center gap-2 text-step-14 text-text-0",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          className
        )}
      >
        <input
          {...props}
          ref={setRefs}
          type="checkbox"
          disabled={disabled}
          aria-checked={indeterminate ? "mixed" : undefined}
          data-preview-state={state}
          className="peer absolute inset-0 m-0 size-full cursor-[inherit] opacity-0"
        />
        <span
          aria-hidden="true"
          className={cn(
            "grid size-4 shrink-0 place-items-center rounded-(--r1) border border-border-strong text-transparent transition-colors ease-out-quint duration-press",
            "peer-checked:border-(--od-brand) peer-checked:bg-(--od-brand) peer-checked:text-(--od-on-brand)",
            indeterminate && "border-(--od-brand) bg-(--od-brand) text-(--od-on-brand)",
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
            {indeterminate ? (
              <path d="M3 8h10" strokeLinecap="round" />
            ) : (
              <path d="m2 8 4 4 8-8" />
            )}
          </svg>
        </span>
        {children}
      </label>
    );
  }
);
Checkbox.displayName = "Checkbox";
