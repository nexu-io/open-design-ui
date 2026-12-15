/**
 * Alert — an inline feedback banner for informational, success, warning,
 * error, and neutral messages.
 *
 * Follows Open Design's pill/card geometry: single-line alerts without a title
 * use a pill radius, while alerts with a title switch to a rounded card radius.
 * Every color resolves through semantic tokens so both light and dark themes
 * preserve WCAG AA contrast.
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
  info: "bg-info text-(--od-on-action)",
  success: "bg-success text-(--od-on-action)",
  warning: "bg-warning-ink text-(--od-on-action)",
  error: "bg-danger text-on-danger",
  neutral: "bg-surface text-text-0 border border-border",
};

const alertCloseClasses = cn(
  "ml-2 -my-1 inline-flex size-ctl shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0 text-current appearance-none cursor-pointer outline-hidden",
  "transition-[background-color,transform] ease-out-quint duration-press",
  "hover:bg-current/15 data-[preview-state=hover]:bg-current/15",
  "active:scale-[0.95] data-[preview-state=active]:scale-[0.95]",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-current",
);

function AlertStatusGlyph({ variant }: { variant: AlertVariant }) {
  return (
    <svg
      className="size-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="9" />
      {variant === "success" ? (
        <path d="M8.5 12.25 10.75 14.5 15.5 9.75" />
      ) : variant === "warning" ? (
        <>
          <path d="M12 8v4.5" />
          <circle cx="12" cy="16" r="0.85" fill="currentColor" stroke="none" />
        </>
      ) : variant === "error" ? (
        <path d="m9.5 9.5 5 5m0-5-5 5" />
      ) : (
        <>
          <path d="M12 11.5v4.5" />
          <circle cx="12" cy="8" r="0.85" fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  );
}

function AlertCloseGlyph() {
  return (
    <svg
      className="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m7 7 10 10M17 7 7 17" />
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
    const resolvedRole = role ?? (variant === "warning" || variant === "error" ? "alert" : "status");
    const resolvedIcon = showIcon
      ? icon !== undefined
        ? icon
        : <AlertStatusGlyph variant={variant} />
      : null;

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
        data-preview-state={previewState}
        className={cn(
          "font-sans flex items-start min-w-0 w-fit max-w-full leading-normal",
          hasTitle ? "rounded-xl p-3" : "rounded-full px-4 py-3",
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
            className="mr-1.5 mt-0.5 inline-flex size-[18px] shrink-0 items-center justify-center [&>svg]:size-[18px]"
          >
            {resolvedIcon}
          </span>
        ) : null}

        <div data-slot="alert-content" className="min-w-0 flex-1 break-words">
          {hasTitle ? (
            <div data-slot="alert-title" className="text-step-14 font-medium leading-normal">
              {title}
            </div>
          ) : null}
          {hasDescription ? (
            <div
              data-slot="alert-description"
              className={cn(hasTitle ? "mt-0.5 text-step-12" : "text-step-13", "leading-normal")}
            >
              {description}
            </div>
          ) : null}
          {hasChildren ? (
            <div
              data-slot={hasDescription ? "alert-body" : "alert-description"}
              className={cn(hasTitle ? "mt-0.5 text-step-12" : "text-step-13", "leading-normal")}
            >
              {children}
            </div>
          ) : null}
        </div>

        {action ? (
          <div data-slot="alert-action" className="ml-2 -my-1 flex shrink-0 items-center">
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
