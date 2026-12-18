import { Field } from "@base-ui/react/field";
import { Form as BaseForm } from "@base-ui/react/form";
import {
  createContext,
  forwardRef,
  startTransition,
  useContext,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
} from "react";
import { cn } from "./cn.js";
import { FieldRequiredContext, FieldSizeContext, fieldHeights, useFormReset, type InputSize } from "./input-shared.js";

type Layout = "vertical" | "horizontal";
const LayoutContext = createContext<Layout>("vertical");

export interface FormProps<Values extends BaseForm.Values = Record<string, unknown>>
  extends Omit<BaseForm.Props<Values>, "className" | "style" | "render" | "ref"> {
  /** Applied to nested controls that do not specify their own size. */
  size?: InputSize;
  /** Horizontal labels stack above their controls on narrow screens. */
  layout?: Layout;
  /** Horizontal label column width. Numbers are in CSS pixels. */
  labelWidth?: number | string;
  className?: string;
  style?: CSSProperties;
}

const formSizes: Record<InputSize, string> = {
  mini: "gap-y-4 text-step-12",
  small: "gap-y-4 text-step-13",
  default: "gap-y-(--Spacing-7) text-step-14",
  large: "gap-y-5 text-step-14",
};

export const Form = forwardRef<HTMLFormElement, FormProps>(function Form(
  { size = "default", layout = "vertical", labelWidth = 144, className, style, ...props },
  ref,
) {
  return (
    <FieldSizeContext.Provider value={size}>
      <LayoutContext.Provider value={layout}>
        <BaseForm
          {...props}
          ref={ref}
          data-slot="form"
          data-odui-component="form"
          data-layout={layout}
          data-size={size}
          className={cn(
            "grid w-full min-w-0 grid-cols-1 font-sans text-(color:--od-strong)",
            formSizes[size],
            layout === "horizontal" && "gap-x-4 sm:grid-cols-[var(--od-form-label-width)_minmax(0,1fr)]",
            className,
          )}
          style={{
            "--od-form-height": `${fieldHeights[size]}px`,
            "--od-form-label-width": typeof labelWidth === "number" ? `${labelWidth}px` : labelWidth,
            ...style,
          } as CSSProperties}
        />
      </LayoutContext.Provider>
    </FieldSizeContext.Provider>
  );
}) as <Values extends BaseForm.Values = Record<string, unknown>>(
  props: FormProps<Values> & RefAttributes<HTMLFormElement>,
) => ReactElement;

export interface FormItemProps extends Omit<Field.Root.Props, "className" | "render" | "ref"> {
  label?: ReactNode;
  /** Displays a required mark and forwards the constraint to the nested control. */
  required?: boolean;
  description?: ReactNode;
  /** An external error to show immediately. The caller clears it, including on reset. */
  error?: ReactNode;
  /** Optional replacement for the built-in validation message. */
  errorMessage?: ReactNode;
  className?: string;
  labelClassName?: string;
  errorClassName?: string;
}

export const FormItem = forwardRef<HTMLDivElement, FormItemProps>(function FormItem(
  {
    label, required = false, description, error, errorMessage, invalid,
    className, labelClassName, errorClassName, children, ...props
  },
  ref,
) {
  const horizontal = useContext(LayoutContext) === "horizontal";
  const id = useId();
  const hasLabel = label != null;
  const hasError = Boolean(error);
  const message = hasError ? error : errorMessage;
  const field = useRef<HTMLDivElement>(null);
  const [revision, setRevision] = useState(0);
  useImperativeHandle(ref, () => field.current!, [revision]);

  // Base UI keeps the validation result and dirty baseline on Field.Root. Its public
  // validate() would immediately flag empty required defaults, so renew only affected fields.
  useFormReset(field, undefined, (root) => {
    const dirty = props.dirty === undefined && root.hasAttribute("data-dirty");
    const touched = props.touched === undefined && root.hasAttribute("data-touched");
    const validated = !hasError && !invalid && root.matches("[data-invalid], [data-valid]");
    if (dirty || touched || validated) {
      // Let the controls restore their own values before replacing the validation state.
      startTransition(() => setRevision((previous) => previous + 1));
    }
  });

  return (
    <Field.Root
      key={revision}
      role={hasLabel ? "group" : undefined}
      aria-labelledby={hasLabel ? `${id}-label` : undefined}
      aria-describedby={hasError ? `${id}-error` : undefined}
      {...props}
      ref={field}
      invalid={hasError || invalid}
      data-slot="form-item"
      className={cn(
        "grid min-w-0 gap-y-1",
        horizontal && "sm:col-span-2 sm:grid-cols-subgrid",
        className,
      )}
    >
      {hasLabel && (
        <Field.Label
          id={`${id}-label`}
          data-slot="form-label"
          className={cn(
            "flex min-h-5 items-center gap-1 text-(color:--od-text)",
            horizontal && "sm:min-h-(--od-form-height) sm:self-start sm:justify-end",
            labelClassName,
          )}
        >
          {required && <span aria-hidden="true" className="text-(color:--od-error)">*</span>}
          {label}
        </Field.Label>
      )}
      <div
        data-slot="form-control"
        className={cn("flex min-w-0 flex-col justify-center", horizontal && "min-h-(--od-form-height) sm:col-start-2")}
      >
        <FieldRequiredContext.Provider value={required}>{children}</FieldRequiredContext.Provider>
        {description != null && (
          <Field.Description className="m-0 text-step-13 text-(color:--od-muted)">{description}</Field.Description>
        )}
        <Field.Error
          id={`${id}-error`}
          data-slot="form-error"
          match={hasError || (invalid && message != null) || undefined}
          className={cn("text-step-13 leading-4 font-medium text-(color:--od-error)", errorClassName)}
          {...(message != null && { children: message })}
        />
      </div>
    </Field.Root>
  );
});
