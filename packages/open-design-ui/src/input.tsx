import { Input as BaseInput } from "@base-ui/react/input";
import {
  forwardRef,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";
import {
  fieldStyles,
  useFieldRequired,
  useFormReset,
  useInputSize,
  type InputSize,
  type InputStatus,
} from "./input-shared.js";

export { fieldHeights as inputHeights, type InputSize, type InputStatus } from "./input-shared.js";

export interface InputProps extends Omit<ComponentPropsWithoutRef<"input">, "size" | "prefix" | "children"> {
  /** Inherits the enclosing Form size, defaulting to 32px. */
  size?: InputSize;
  status?: InputStatus;
  prefix?: ReactNode;
  suffix?: ReactNode;
  /** Outer sections separated from the editing area by a vertical rule. */
  addonBefore?: ReactNode;
  addonAfter?: ReactNode;
  showCount?: boolean;
  /** Allow additional text and mark the field invalid instead of truncating at maxLength. */
  allowOverflow?: boolean;
  onValueChange?: (value: string) => void;
  /** className styles the wrapper. This class applies to the native input. */
  inputClassName?: string;
  "data-preview-state"?: PreviewState;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    size, status = "default", prefix, suffix, addonBefore, addonAfter, showCount, maxLength,
    allowOverflow, value, defaultValue, onValueChange, onBlur, className, inputClassName, disabled,
    required, form, style, "data-preview-state": preview, "aria-describedby": describedBy,
    "aria-invalid": invalid, ...props
  },
  ref,
) {
  const resolvedSize = useInputSize(size);
  const isRequired = useFieldRequired(required);
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);
  const countId = useId();
  const controlled = value !== undefined;
  const [length, setLength] = useState(() => String(defaultValue ?? "").length);
  const count = controlled ? String(value).length : length;
  const overLimit = maxLength !== undefined && count > maxLength;
  const state = overLimit || invalid === true || invalid === "true" ? "error" : status;
  const decorated = prefix != null || suffix != null || addonBefore != null || addonAfter != null;

  // Native reset restores defaultValue without dispatching an input event.
  useFormReset(input, form, controlled ? undefined : (field) => setLength(field.value.length));

  return (
    <span
      data-slot="input"
      data-odui-component="input"
      data-size={resolvedSize}
      data-status={state}
      data-preview-state={disabled ? undefined : preview}
      style={style}
      className={cn(
        fieldStyles(resolvedSize, state, disabled),
        state === "warning" && "border-(color:--od-input-warning-border) ring-(color:--od-input-warning-border)",
        "inline-flex w-full items-center overflow-hidden align-middle",
        decorated && !disabled && "has-[:placeholder-shown]:text-(color:--od-placeholder)",
        className,
      )}
    >
      {addonBefore != null && (
        <span data-slot="input-addon-before" className="inline-flex h-full shrink-0 items-center after:h-4 after:w-px after:bg-(--od-outline-border)">
          {addonBefore}
        </span>
      )}
      {prefix != null && (
        <span data-slot="input-prefix" className="inline-flex shrink-0 items-center pl-3">{prefix}</span>
      )}
      <BaseInput
        {...props}
        ref={input}
        form={form}
        required={isRequired}
        disabled={disabled}
        data-preview-state={disabled ? undefined : preview}
        value={value}
        defaultValue={defaultValue}
        maxLength={allowOverflow ? undefined : maxLength}
        aria-invalid={state === "error" ? true : invalid}
        aria-describedby={showCount ? [describedBy, countId].filter(Boolean).join(" ") : describedBy}
        onBlur={(event) => {
          // Firefox may scroll to the caret after blur, hiding the trailing ellipsis.
          const field = event.currentTarget;
          requestAnimationFrame(() => {
            if (field.isConnected && !field.matches(":focus")) field.scrollLeft = 0;
          });
          onBlur?.(event);
        }}
        onValueChange={(next) => {
          if (!controlled) setLength(next.length);
          onValueChange?.(next);
        }}
        className={cn(
          "m-0 h-[inherit] min-w-0 flex-1 border-0 bg-transparent px-3 py-0 [font:inherit] text-inherit outline-none",
          "text-ellipsis focus:text-clip data-[preview-state=focus]:text-clip",
          "placeholder:text-(color:--od-placeholder) disabled:cursor-not-allowed",
          prefix != null && "pl-2",
          (suffix != null || showCount) && "pr-2",
          inputClassName,
        )}
      />
      {suffix != null && (
        <span data-slot="input-suffix" className="inline-flex shrink-0 items-center pr-3">{suffix}</span>
      )}
      {showCount && (
        <span
          id={countId}
          data-slot="input-count"
          className={cn("shrink-0 pr-3 text-step-12 tabular-nums", overLimit ? "text-(color:--od-danger-ink)" : "text-(color:--od-dim)")}
        >
          {maxLength === undefined ? count : `${count}/${maxLength}`}
        </span>
      )}
      {addonAfter != null && (
        <span data-slot="input-addon-after" className="inline-flex h-full shrink-0 items-center before:h-4 before:w-px before:bg-(--od-outline-border)">
          {addonAfter}
        </span>
      )}
    </span>
  );
});
Input.displayName = "Input";
