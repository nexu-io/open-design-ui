/**
 * Alert — an inline feedback banner for informational, success, warning,
 * error, and neutral messages.
 *
 * Alerts use 8px padding with a pill radius for short messages and a
 * 16px rounded card radius for messages with a title. Every color
 * resolves through semantic `--od-alert-*` tokens across light and dark themes.
 */

import { forwardRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "./cn.js";
import type { PreviewState } from "./button.js";

export type AlertVariant = "info" | "success" | "warning" | "error" | "neutral";

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Semantic tone of the alert. */
  variant?: AlertVariant;
  /** Optional heading rendered above the message body. */
  title?: ReactNode;
  /** Primary descriptive message text or node. */
  description?: ReactNode;
  /** Additional message content (rendered alongside or instead of `description`). */
  children?: ReactNode;
  /** Custom leading icon. Ignored when `showIcon` is `false`. */
  icon?: ReactNode;
  /** Whether to show a leading icon (custom `icon` or default geometric glyph). */
  showIcon?: boolean;
  /** Uses compact 12px (`--T0`) body copy on single-line alerts. */
  compact?: boolean;
  /** Renders a dismiss button on the trailing edge. */
  closable?: boolean;
  /** Called when the dismiss button is activated. */
  onClose?: () => void;
  /** Accessible name for the dismiss button. */
  closeLabel?: string;
  /** Optional trailing action slot (for example a button or link). */
  action?: ReactNode;
  /** Forces one interactive look on the dismiss button for visual inspection. */
  "data-preview-state"?: PreviewState;
}

export const alertVariants: Record<AlertVariant, string> = {
  info: "bg-(--od-alert-info-bg) text-(--od-alert-ink)",
  success: "bg-(--od-alert-success-bg) text-(--od-alert-ink)",
  warning: "bg-(--od-alert-warning-bg) text-(--od-alert-ink)",
  error: "bg-(--od-alert-error-bg) text-(--od-alert-ink)",
  neutral: "bg-surface text-text-0 border border-border",
};

/** Pill outline action button recipe matching Open Design v33 `.alert-action`. */
export const alertActionClasses = cn(
  "inline-flex min-h-7 shrink-0 items-center justify-center rounded-full border border-current bg-transparent px-(--Spacing-4) font-sans text-step-13 font-normal whitespace-nowrap text-current appearance-none cursor-pointer outline-hidden",
  "transition-[background-color,transform] ease-out-quint duration-press",
  "hover:bg-current/12 data-[preview-state=hover]:bg-current/12",
  "active:translate-y-px data-[preview-state=active]:translate-y-px",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-current",
);

const alertCloseClasses = cn(
  "ms-(--Spacing-4) -my-1 inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-transparent bg-transparent p-0 text-current appearance-none cursor-pointer outline-hidden",
  "transition-[background-color,transform] ease-out-quint duration-press",
  "hover:bg-current/12 data-[preview-state=hover]:bg-current/12",
  "active:translate-y-px data-[preview-state=active]:translate-y-px",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-current",
);

function AlertStatusGlyph({ variant }: { variant: AlertVariant }) {
  const path =
    variant === "success"
      ? "M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22ZM17.4571 9.45711L11 15.9142L6.79289 11.7071L8.20711 10.2929L11 13.0858L16.0429 8.04289L17.4571 9.45711Z"
      : variant === "warning"
        ? "M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM11 15V17H13V15H11ZM11 7V13H13V7H11Z"
        : variant === "error"
          ? "M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM12 10.5858L9.17157 7.75736L7.75736 9.17157L10.5858 12L7.75736 14.8284L9.17157 16.2426L12 13.4142L14.8284 16.2426L16.2426 14.8284L13.4142 12L16.2426 9.17157L14.8284 7.75736L12 10.5858Z"
          : "M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM11 11V17H13V11H11ZM11 7V9H13V7H11Z";

  // Align the visible circle with the padding edge (2 viewBox units at 18px).
  return (
    <svg
      className="relative -start-[1.5px] size-[18px]"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d={path} />
    </svg>
  );
}

function AlertCloseGlyph() {
  return (
    <svg
      className="size-4"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M11.9997 10.5865L16.9495 5.63672L18.3637 7.05093L13.4139 12.0007L18.3637 16.9504L16.9495 18.3646L11.9997 13.4149L7.04996 18.3646L5.63574 16.9504L10.5855 12.0007L5.63574 7.05093L7.04996 5.63672L11.9997 10.5865Z" />
    </svg>
  );
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      variant = "info",
      title,
      description,
      children,
      icon,
      showIcon = true,
      compact = false,
      closable = false,
      onClose,
      closeLabel = "Close alert",
      action,
      role,
      className,
      "data-preview-state": previewState,
      ...props
    },
    ref,
  ) => {
    const [dismissed, setDismissed] = useState(false);

    if (dismissed) return null;

    const hasTitle = title !== undefined && title !== null && title !== false;
    const hasDescription = description !== undefined && description !== null && description !== false;
    const hasChildren = children !== undefined && children !== null && children !== false;
    const hasBody = hasDescription || hasChildren;
    const resolvedRole = role ?? (variant === "warning" || variant === "error" ? "alert" : "status");
    const resolvedIcon = showIcon
      ? icon !== undefined
        ? icon
        : <AlertStatusGlyph variant={variant} />
      : null;

    const bodyTextSize = hasTitle || compact ? "text-step-12" : "text-step-13";
    const iconOffset = hasTitle ? "mt-[1.5px]" : compact ? "mt-0" : "mt-[1px]";

    const handleClose = () => {
      onClose?.();
      setDismissed(true);
    };

    return (
      <div
        ref={ref}
        role={resolvedRole}
        data-slot="alert"
        data-variant={variant}
        data-compact={compact ? "true" : undefined}
        data-preview-state={previewState}
        className={cn(
          "font-sans flex items-start min-w-0 w-fit max-w-full p-(--Spacing-4) leading-normal",
          closable && "pe-(--Spacing-2)",
          hasTitle ? "rounded-xl" : "rounded-full",
          alertVariants[variant],
          className,
        )}
        {...props}
        data-odui-component="alert"
      >
        {resolvedIcon ? (
          <span
            data-slot="alert-icon"
            aria-hidden="true"
            className={cn(
              "mr-(--Spacing-2) inline-flex size-[18px] shrink-0 items-center justify-center [&>svg]:size-[18px]",
              iconOffset,
            )}
          >
            {resolvedIcon}
          </span>
        ) : null}

        <div data-slot="alert-content" className="min-w-0 flex-1 wrap-anywhere">
          {hasTitle ? (
            <div
              data-slot="alert-title"
              className={cn(
                "text-step-14 font-medium leading-normal",
                hasBody ? "mb-(--Spacing-2)" : undefined,
              )}
            >
              {title}
            </div>
          ) : null}
          {hasDescription ? (
            <div data-slot="alert-description" className={cn(bodyTextSize, "leading-normal")}>
              {description}
            </div>
          ) : null}
          {hasChildren ? (
            <div
              data-slot={hasDescription ? "alert-body" : "alert-description"}
              className={cn(bodyTextSize, "leading-normal")}
            >
              {children}
            </div>
          ) : null}
        </div>

        {action ? (
          <div data-slot="alert-action" className="ms-(--Spacing-4) -my-1 flex shrink-0 items-center">
            {action}
          </div>
        ) : null}

        {closable ? (
          <button
            type="button"
            data-slot="alert-close"
            data-preview-state={previewState}
            aria-label={closeLabel}
            onClick={handleClose}
            className={alertCloseClasses}
          >
            <AlertCloseGlyph />
          </button>
        ) : null}
      </div>
    );
  },
);
Alert.displayName = "Alert";
