import { createContext, useContext, useEffect, useRef, type RefObject } from "react";
import { cn } from "./cn.js";

export const fieldHeights = { mini: 24, small: 28, default: 32, large: 38 } as const;
export type InputSize = keyof typeof fieldHeights;
export type InputStatus = "default" | "warning" | "error";

export const FieldSizeContext = createContext<InputSize>("default");
export const FieldRequiredContext = createContext(false);

export function useInputSize(size?: InputSize) {
  const inherited = useContext(FieldSizeContext);
  return size ?? inherited;
}

export function useFieldRequired(required?: boolean) {
  const inherited = useContext(FieldRequiredContext);
  return required ?? inherited;
}

function formOwner(element: HTMLInputElement | HTMLDivElement) {
  return "form" in element ? element.form : element.closest("form");
}

export function useFormReset<T extends HTMLInputElement | HTMLDivElement>(
  target: RefObject<T | null>,
  form: string | undefined,
  onReset: ((field: T) => void) | undefined,
) {
  const callback = useRef(onReset);
  useEffect(() => {
    callback.current = onReset;
  }, [onReset]);

  const enabled = onReset !== undefined;
  useEffect(() => {
    const owner = target.current && formOwner(target.current);
    if (!enabled || !owner) return;
    function reset(event: Event) {
      const field = target.current;
      // A microtask can run between native listeners, before cancellation or restoration of defaults.
      setTimeout(() => {
        if (!event.defaultPrevented && field && field === target.current && formOwner(field) === owner) {
          callback.current?.(field);
        }
      }, 0);
    }
    owner.addEventListener("reset", reset);
    return () => owner.removeEventListener("reset", reset);
  }, [target, form, enabled]);
}

const sizes: Record<InputSize, string> = {
  mini: "h-ctl-sm rounded-(--r2) text-step-12",
  small: "h-ctl rounded-(--r3) text-step-12",
  default: "h-ctl-lg rounded-(--r3) text-step-13",
  large: "h-[38px] rounded-(--r4) text-step-14",
};

// Resolve colors on each control so nested themes and portaled lists use their own palette.
// Base UI exposes validation on the native control, even when a group owns the border.
export function fieldStyles(size: InputSize, status: InputStatus = "default", disabled = false) {
  return cn(
    "min-w-0 border border-(color:--od-outline-border) bg-(--od-bg) font-sans font-normal leading-tight text-(color:--od-strong)",
    "ring-(color:--od-outline-border) outline-none focus-within:ring-1 data-[preview-state=focus]:ring-1",
    "aria-invalid:border-(color:--od-error) aria-invalid:ring-(color:--od-error)",
    "has-aria-invalid:border-(color:--od-error) has-aria-invalid:ring-(color:--od-error)",
    sizes[size],
    status === "warning" && "border-(color:--od-warning) ring-(color:--od-warning)",
    status === "error" && "border-(color:--od-error) ring-(color:--od-error)",
    disabled && "cursor-not-allowed bg-(--od-disabled) text-(color:--od-foreground-disabled)",
  );
}
