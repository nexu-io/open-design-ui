/**
 * Button — a native `<button>` wearing Open Design UI's semantic tokens.
 *
 * Aligned with the Open Design pill geometry, four text-button heights,
 * semantic surface/outline/ghost variants, wide CTA mode, and
 * reduced-motion-safe press and spinner animations.
 *
 * Two conventions: classes merge through `cn`, so a caller's `className`
 * always wins within its group; and every interactive look is written twice,
 * once as the real state and once as `data-[preview-state=…]` (CSS-only, for
 * visual review). `tests/button.test.tsx` asserts the two stay in sync.
 */

import { Children, forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "./cn.js";

/**
 * Canonical Open Design v33 variants are `primary`, `secondary`, `outline`, and
 * `ghost`. `danger` is retained as a legacy compatibility variant for existing
 * downstream consumers; `plain` keeps only the shared focus ring.
 */
export type ButtonVariant = "primary" | "secondary" | "outline" | "danger" | "ghost" | "plain";
export type ButtonSize = "xxs" | "xs" | "sm" | "md" | "lg";

/** Forces one interactive look for visual inspection. CSS-only; see header. */
export type PreviewState = "hover" | "active" | "focus";

export interface ButtonBaseProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Use plain when the surrounding control supplies its own layout and surface. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  "data-preview-state"?: PreviewState;
}

export interface ButtonProps extends ButtonBaseProps {
  /** Shows a spinning indicator, disables activation, and sets `aria-busy="true"`. */
  loading?: boolean;
  /** Leading icon element (`ReactNode`); sized to 16px (or 18px in `wide` mode). */
  icon?: ReactNode;
  /** Wide auth/CTA button preset (224px max-w-full, 48px height, 18px icon). */
  wide?: boolean;
}

const buttonFocus = cn(
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-ring",
);

const buttonLabel = cn(
  "font-normal aria-pressed:font-medium aria-selected:font-medium",
  "enabled:hover:font-medium data-[preview-state=hover]:font-medium",
  "enabled:active:font-medium data-[preview-state=active]:font-medium",
);

const labelWidth = cn(
  "pointer-events-none inline-grid grid-rows-[0_auto_0] justify-items-center",
  "before:invisible before:overflow-clip before:font-normal before:content-[attr(data-label)]",
  "after:invisible after:overflow-clip after:font-medium after:content-[attr(data-label)]",
);

function isText(value: ReactNode): value is string | number {
  return typeof value === "string" || typeof value === "number";
}

// The two invisible rows reserve the wider of the regular and medium text
// metrics without duplicating accessible text or mounting custom children twice.
function stableLabel(label: ReactNode): ReactNode {
  if (Array.isArray(label)) {
    // Keep adjacent interpolations in one flex item, including next to an icon.
    const parts: ReactNode[] = [];
    Children.forEach(label, (child) => {
      if (child == null) return;
      const last = parts[parts.length - 1];
      if (isText(last) && isText(child)) parts[parts.length - 1] = String(last) + child;
      else parts.push(child);
    });
    return Children.map(parts, stableLabel);
  }
  if (!isText(label) || label === "") return label;
  return <span data-label={label} className={labelWidth}>{label}</span>;
}

/**
 * Shared by Button and IconButton. `disabled:` keeps pointer events alive so a
 * wrapping Tooltip can still explain why the control is disabled.
 */
export const buttonBase = cn(
  "inline-flex items-center justify-center rounded-full select-none cursor-pointer whitespace-nowrap",
  "transition-[background-color,border-color,color,filter,transform,translate] ease-out-quint duration-press",
  "enabled:active:translate-y-px data-[preview-state=active]:translate-y-px",
  "disabled:bg-disabled disabled:text-foreground-disabled disabled:border-transparent disabled:cursor-not-allowed",
  "[&>svg]:size-4 [&>svg]:shrink-0",
  "outline-hidden",
  buttonFocus,
);

/**
 * One entry per variant. The `data-[preview-state=…]` half of each string
 * repeats the `hover:` and `active:` half exactly; tests assert parity.
 */
export const buttonVariants: Record<ButtonVariant, string> = {
  plain: buttonFocus,
  primary: cn(
    "hf-od-primary bg-accent text-on-accent font-medium border border-transparent",
    "enabled:hover:bg-accent-hover data-[preview-state=hover]:bg-accent-hover",
  ),
  secondary: cn(
    "bg-hover text-text-0 font-medium border border-transparent",
    "enabled:hover:bg-(--od-chrome-active) data-[preview-state=hover]:bg-(--od-chrome-active)",
  ),
  outline: cn(
    "bg-transparent text-text-0 font-medium border border-outline-border",
    "enabled:hover:bg-hover enabled:hover:border-outline-border data-[preview-state=hover]:bg-hover data-[preview-state=hover]:border-outline-border",
  ),
  /**
   * Legacy compatibility variant retained for existing consumers (`opentv`, `opengame`).
   * Open Design v33 defines `primary`, `secondary`, `outline`, and `ghost`.
   */
  danger: cn(
    "bg-danger text-on-danger font-medium border border-transparent",
    "enabled:hover:brightness-95 data-[preview-state=hover]:brightness-95",
  ),
  ghost: cn(
    "bg-transparent text-text-0 font-medium border border-transparent",
    "enabled:hover:bg-hover data-[preview-state=hover]:bg-hover",
  ),
};

/**
 * Text buttons are 24px (xxs / xs), 28px (sm), 32px (md) and 38px (lg) at all breakpoints.
 * Exported so link controls (`<a href>`) can wear the same recipe as a Button.
 */
export const buttonSizes: Record<ButtonSize, string> = {
  xxs: "h-ctl-sm px-1.5 gap-1 text-step-11 [&>svg]:size-3.5",
  xs: "h-ctl-sm px-2 gap-1.5 text-step-12",
  sm: "h-ctl px-2 gap-(--Spacing-4) text-step-12",
  md: "h-ctl-lg px-3 gap-(--Spacing-4) text-step-14",
  lg: "h-[38px] px-4 gap-(--Spacing-4) text-step-16",
};

/** Circular icon-only button dimensions (24 / 28 / 32 / 36 / 40 px md+). */
export const buttonIconSizes: Record<ButtonSize, string> = {
  xxs: "size-ctl-sm p-0 [&>svg]:size-3.5",
  xs: "size-ctl p-0",
  sm: "size-9 md:size-8 p-0",
  md: "size-10 md:size-9 p-0",
  lg: "size-11 md:size-10 p-0",
};

/** Wide CTA / auth button preset (224px width, 48px height, 18px icon). */
export const buttonWide =
  "w-56 max-w-full h-12 px-(--Spacing-9) gap-(--Spacing-4) text-step-16 [&>svg]:size-(--T4) [&>span>svg]:size-(--T4)";

export function buttonClasses(variant: ButtonVariant, sizeClasses: string, className?: string) {
  return variant === "plain"
    ? cn(buttonVariants.plain, className)
    : cn(buttonBase, buttonVariants[variant], sizeClasses, className);
}

function Spinner({ compact }: { compact?: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-slot="button-spinner"
      className={cn(
        "inline-block shrink-0 rounded-full border-2 border-current border-r-transparent animate-spin motion-reduce:animate-none",
        compact ? "size-3" : "size-3.5",
      )}
    />
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "secondary",
      size = "md",
      loading,
      icon,
      wide = false,
      children,
      className,
      disabled,
      "aria-busy": ariaBusy,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;
    const hasChildren =
      children !== undefined &&
      children !== null &&
      typeof children !== "boolean" &&
      children !== "";
    const isIconOnly = Boolean((icon || loading) && !hasChildren && !wide);
    let leading: ReactNode = null;
    if (loading) leading = <Spinner compact={size === "xxs" && !wide} />;
    else if (icon) {
      leading = (
        <span
          className={cn(
            "inline-flex shrink-0 items-center justify-center",
            wide || (isIconOnly && size === "lg")
              ? "[&>svg]:size-(--T4)"
              : size === "xxs"
                ? "[&>svg]:size-3.5"
                : "[&>svg]:size-4",
          )}
        >
          {icon}
        </span>
      );
    }
    const sizeClasses = wide
      ? buttonWide
      : isIconOnly
        ? buttonIconSizes[size]
        : buttonSizes[size];
    const outlineLoadingClasses =
      loading && variant === "outline"
        ? "disabled:bg-bg-0 disabled:text-text-2 disabled:border-outline-border"
        : undefined;
    const classes = buttonClasses(
      variant,
      sizeClasses,
      cn(hasChildren && variant !== "plain" && buttonLabel, outlineLoadingClasses, className),
    );
    return (
      <button
        ref={ref}
        disabled={isDisabled}
        // `aria-disabled` alongside `disabled` ensures assistive tech announces
        // the state even where native attributes are filtered.
        aria-disabled={isDisabled || undefined}
        aria-busy={ariaBusy ?? (loading ? "true" : undefined)}
        className={classes}
        data-size={size}
        data-wide={wide ? "true" : undefined}
        data-icon-only={isIconOnly ? "true" : undefined}
        data-slot="button"
        {...props}
        data-odui-component="button"
      >
        {leading}
        {hasChildren && variant !== "plain" ? stableLabel(children) : children}
      </button>
    );
  },
);
Button.displayName = "Button";
