import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
} from "react";
import { cn } from "./cn.js";
import type { PreviewState } from "./button.js";

export interface CheckboxProps extends Omit<ComponentPropsWithoutRef<"input">, "type"> {
  /** Checked and mixed appearance. The default uses the brand color. */
  variant?: "brand" | "white";
  /** Renders the mixed/partial selection state and syncs the native input's `indeterminate` property. */
  indeterminate?: boolean;
  "data-preview-state"?: PreviewState;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      children,
      className,
      disabled,
      variant = "brand",
      indeterminate = false,
      onChange,
      "aria-checked": ariaChecked,
      "data-preview-state": state,
      ...props
    },
    ref,
  ) => {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const indeterminateRef = useRef(indeterminate);
    indeterminateRef.current = indeterminate;

    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (node) node.indeterminate = indeterminateRef.current;
        if (typeof ref === "function") return ref(node);
        if (ref) ref.current = node;
      },
      [ref],
    );

    useEffect(() => {
      if (inputRef.current) {
        inputRef.current.indeterminate = indeterminate;
      }
    });

    return (
      <label
        data-slot="checkbox"
        data-odui-component="checkbox"
        data-variant={variant}
        data-indeterminate={indeterminate ? "true" : undefined}
        data-preview-state={disabled ? undefined : state}
        className={cn(
          "relative inline-flex items-center gap-2 text-step-14 text-text-0",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          className,
        )}
      >
        <input
          {...props}
          ref={setRefs}
          type="checkbox"
          disabled={disabled}
          aria-checked={ariaChecked ?? (indeterminate ? "mixed" : undefined)}
          data-preview-state={disabled ? undefined : state}
          onChange={(event) => {
            onChange?.(event);
            // Native clicks always clear DOM `indeterminate`. Restore immediately when a
            // controlled parent keeps `indeterminate={true}` without triggering a re-render.
            if (inputRef.current) {
              inputRef.current.indeterminate = indeterminateRef.current;
            }
          }}
          className="peer absolute inset-0 m-0 size-full cursor-[inherit] opacity-0"
        />
        <span
          aria-hidden
          className={cn(
            "grid size-4 shrink-0 place-items-center rounded-(--r1) border border-outline-border text-transparent",
            variant === "white"
              ? [
                  "peer-checked:border-(--od-strong) peer-checked:bg-(--od-neutral-n0) peer-checked:text-(--od-neutral-n11)",
                  "peer-indeterminate:border-(--od-strong) peer-indeterminate:bg-(--od-neutral-n0) peer-indeterminate:text-(--od-neutral-n11)",
                  indeterminate && "border-(--od-strong) bg-(--od-neutral-n0) text-(--od-neutral-n11)",
                ]
              : [
                  "peer-checked:border-(--od-brand) peer-checked:bg-(--od-brand) peer-checked:text-(--od-on-brand)",
                  "peer-indeterminate:border-(--od-brand) peer-indeterminate:bg-(--od-brand) peer-indeterminate:text-(--od-on-brand)",
                  indeterminate && "border-(--od-brand) bg-(--od-brand) text-(--od-on-brand)",
                ],
            "peer-enabled:peer-active:scale-95 peer-data-[preview-state=active]:scale-95",
            "peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-data-[preview-state=focus]:outline-2 peer-data-[preview-state=focus]:outline-ring",
          )}
        >
          <svg
            viewBox="0 0 16 16"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
          >
            {indeterminate ? <path d="M3.5 8h9" /> : <path d="m2 8 4 4 8-8" />}
          </svg>
        </span>
        {children}
      </label>
    );
  },
);
Checkbox.displayName = "Checkbox";
