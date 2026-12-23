import { NumberField } from "@base-ui/react/number-field";
import { forwardRef, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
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

export interface InputNumberProps
  extends Omit<
    ComponentPropsWithoutRef<"input">,
    "children" | "type" | "size" | "prefix" | "value" | "defaultValue" | "min" | "max" | "step"
  > {
  value?: number | null;
  defaultValue?: number | null;
  /** Clearing the input emits null. Prefixes, suffixes and grouping never affect this value. */
  onValueChange?: (value: number | null) => void;
  /** Called once a change settles on blur, clear, keyboard step, or stepper button release. */
  onValueCommitted?: NumberField.Root.Props["onValueCommitted"];
  /** Locale used for formatting and parsing numbers. Defaults to the runtime locale when omitted. */
  locale?: Intl.LocalesArgument;
  min?: number;
  max?: number;
  /** Buttons and arrows default to increments of one. An explicit step also constrains form submission. */
  step?: number;
  /** Maximum fraction digits, raised as needed to represent a fractional step. */
  precision?: number;
  /** Use thousands separators while typing or on blur. Omit for ungrouped digits. */
  grouping?: "live" | "blur";
  size?: InputSize;
  status?: InputStatus;
  mode?: "stepper" | "buttons";
  /** Show increment/decrement controls. Set to `false` for compact inspector fields without steppers. */
  controls?: boolean;
  separateControls?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
  inputClassName?: string;
  labels?: {
    increase?: string;
    decrease?: string;
  };
  "data-preview-state"?: PreviewState;
}

const paths = {
  buttons: { increase: "M2 8h12M8 2v12", decrease: "M2 8h12" },
  stepper: { increase: "m4 10 4-4 4 4", decrease: "m4 6 4 4 4-4" },
};

const control = cn(
  "m-0 grid shrink-0 cursor-pointer appearance-none place-items-center border-0 bg-transparent p-0 text-(color:--od-text)",
  "aria-disabled:cursor-not-allowed aria-disabled:text-(color:--od-foreground-disabled)",
  "not-aria-disabled:hover:bg-(--od-hover) data-[preview-state=hover]:bg-(--od-hover)",
  "not-aria-disabled:active:bg-(--od-border) data-[preview-state=active]:bg-(--od-border)"
);

function fractionDigits(step: number, precision: number) {
  const [mantissa, exponent = 0] = String(step).split("e");
  const places = (mantissa.split(".")[1]?.length ?? 0) - Number(exponent);
  return Math.min(20, Math.max(0, places, Number.isFinite(precision) ? Math.trunc(precision) : 0));
}

function getNumberSeparators(locale?: Intl.LocalesArgument) {
  // Sample 5+ integer digits so CLDR `min2` locales (es-ES, pl-PL, pt-PT, …) emit their group separator.
  const parts = new Intl.NumberFormat(locale, { useGrouping: true }).formatToParts(12345.5);
  return {
    group: parts.find((part) => part.type === "group")?.value ?? "",
    decimal: parts.find((part) => part.type === "decimal")?.value ?? ".",
  };
}

// Keep the same number of digits after the caret, including when editing in the middle.
function groupDigits(input: HTMLInputElement, locale?: Intl.LocalesArgument) {
  const { group, decimal } = getNumberSeparators(locale);
  if (group.length !== 1 || group === decimal) return;
  const raw = input.value;
  const digits = raw.replaceAll(group, "");
  const escapedDecimal = decimal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (!new RegExp(`^-?\\d+(?:${escapedDecimal}\\d*)?$`).test(digits)) return;
  const [integerPart, fracPart] = digits.split(decimal);
  const sign = integerPart.startsWith("-") ? "-" : "";
  const absInt = sign ? integerPart.slice(1) : integerPart;
  const leadZeros = absInt.match(/^0+(?=\d)/)?.[0] ?? "";
  const significantInt = absInt.slice(leadZeros.length);
  const groupedAbs =
    leadZeros +
    new Intl.NumberFormat(locale, { useGrouping: true, maximumFractionDigits: 0 }).format(
      BigInt(significantInt || "0"),
    );
  const groupedInt = sign + groupedAbs;
  const formatted = fracPart !== undefined ? `${groupedInt}${decimal}${fracPart}` : groupedInt;
  if (formatted === raw) return;
  const remaining = raw.slice(input.selectionStart ?? raw.length).replaceAll(group, "").length;
  let position = formatted.length;
  for (let n = 0; position && n < remaining; ) {
    if (formatted[--position] !== group) n++;
  }
  input.value = formatted;
  input.setSelectionRange(position, position);
}

/** Native input attributes and ref target the editable text, while className sizes the wrapper. */
export const InputNumber = forwardRef<HTMLInputElement, InputNumberProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      onValueCommitted,
      locale,
      min,
      max,
      step,
      precision = 0,
      grouping,
      size: sizeProp,
      status,
      mode = "stepper",
      controls = true,
      separateControls,
      prefix,
      suffix,
      disabled,
      required,
      readOnly,
      id,
      name,
      form,
      className,
      style,
      inputClassName,
      labels,
      onChangeCapture,
      onFocus,
      onBlur,
      "data-preview-state": preview,
      "aria-invalid": invalid,
      ...inputProps
    },
    ref
  ) => {
    const size = useInputSize(sizeProp);
    const isRequired = useFieldRequired(required);
    const [editing, setEditing] = useState(false);
    const [revision, setRevision] = useState(0);
    const formInput = useRef<HTMLInputElement>(null);
    const controlled = value !== undefined;

    // Base UI keeps both a formatted draft and a numeric value. A native reset must clear both.
    useFormReset(formInput, form, controlled ? undefined : () => {
      setEditing(false);
      setRevision((current) => current + 1);
    });

    const state = invalid === true || invalid === "true" ? "error" : status ?? "default";
    const increment = step ?? 1;
    const maximumFractionDigits = fractionDigits(increment, precision);
    // Base UI keeps unit increments for "any" while allowing typed decimals through native validation.
    const fieldStep = step ?? (maximumFractionDigits > 0 ? "any" : 1);
    const buttons = mode === "buttons";
    const showControls = controls && (buttons || !disabled);
    const controlPreview = disabled || readOnly ? undefined : preview;
    const separator = separateControls && (
      <span
        data-slot="input-number-divider"
        aria-hidden="true"
        className="-mx-1 h-4 w-px shrink-0 bg-(--od-outline-border)"
      />
    );
    const iconSize = buttons ? 16 : size === "mini" ? 10 : 14;
    const renderControl = (increase: boolean) => {
      const Control = increase ? NumberField.Increment : NumberField.Decrement;
      return (
        <Control
          type="button"
          aria-label={increase ? (labels?.increase ?? "增加") : (labels?.decrease ?? "减少")}
          data-preview-state={controlPreview}
          className={cn(
            control,
            buttons
              ? "aspect-square h-[calc(100%-4px)] rounded-full"
              : increase
              ? "rounded-t-md"
              : "rounded-b-md"
          )}
        >
          <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            aria-hidden="true"
          >
            <path d={paths[mode][increase ? "increase" : "decrease"]} />
          </svg>
        </Control>
      );
    };
    return (
      <NumberField.Root
        key={revision}
        inputRef={formInput}
        data-odui-component="input-number"
        data-slot="input-number"
        data-preview-state={disabled ? undefined : preview}
        data-size={size}
        data-status={state}
        id={id}
        name={name}
        form={form}
        value={value}
        defaultValue={defaultValue ?? undefined}
        onValueChange={(next) => onValueChange?.(next)}
        onValueCommitted={onValueCommitted}
        min={min}
        max={max}
        step={fieldStep}
        smallStep={increment}
        largeStep={increment * 10}
        disabled={disabled}
        readOnly={readOnly}
        required={isRequired}
        locale={locale}
        format={{
          useGrouping: grouping === "live" || (grouping === "blur" && !editing),
          maximumFractionDigits,
        }}
        className={cn("min-w-0 font-sans", className)}
        style={style}
      >
        <NumberField.Group
          data-slot="input-number-group"
          data-controls={controls ? "true" : "false"}
          data-preview-state={disabled ? undefined : preview}
          className={cn(
            fieldStyles(size, state, disabled),
            "flex min-w-0 items-center overflow-hidden",
            controls ? "gap-2" : "gap-1",
            !controls ? "px-2" : buttons ? "px-0.5" : "pl-3 pr-2"
          )}
        >
          {buttons && showControls && renderControl(false)}
          {buttons && showControls && separator}
          {prefix != null && <span className="text-(color:--od-dim)">{prefix}</span>}
          <NumberField.Input
            ref={ref}
            form={form}
            {...inputProps}
            aria-invalid={state === "error" ? true : invalid}
            onFocus={(event) => {
              if (grouping === "blur" && !readOnly) setEditing(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setEditing(false);
              onBlur?.(event);
            }}
            onChangeCapture={(event) => {
              onChangeCapture?.(event);
              if (grouping === "live" && !(event.nativeEvent as InputEvent).isComposing) {
                groupDigits(event.currentTarget, locale);
              }
            }}
            className={cn(
              "m-0 h-full min-w-0 flex-1 border-0 bg-transparent p-0 [font:inherit] text-inherit tabular-nums outline-none disabled:cursor-not-allowed",
              "placeholder:text-(color:--od-placeholder)",
              buttons && showControls && "text-center",
              inputClassName
            )}
          />
          {suffix != null && <span className="text-(color:--od-dim)">{suffix}</span>}
          {showControls && separator}
          {showControls &&
            (buttons ? (
              renderControl(true)
            ) : (
              <div className="grid h-full w-5 grid-rows-2 py-px">
                {renderControl(true)}
                {renderControl(false)}
              </div>
            ))}
        </NumberField.Group>
      </NumberField.Root>
    );
  }
);
InputNumber.displayName = "InputNumber";
