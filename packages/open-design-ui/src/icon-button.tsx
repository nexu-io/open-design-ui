/**
 * IconButton — Button's circular icon-only sibling; shares its base/variant
 * classes so the two never drift. `aria-label` is required for screen readers.
 *
 * @deprecated Use `<Button icon={...} aria-label="..." />` from
 * `"open-design-ui/button"` instead. Open Design v33 unifies icon-only actions
 * into `Button`. Retained for backward compatibility with existing consumers
 * and scheduled for removal in the next major release.
 */

import { forwardRef, type ReactNode } from "react";
import { buttonClasses, type ButtonBaseProps, type ButtonSize } from "./button.js";

/** @deprecated Use `ButtonProps` from `"open-design-ui/button"` with `icon` and `aria-label`. */
export interface IconButtonProps extends ButtonBaseProps {
  icon: ReactNode;
  "aria-label": string;
}

/**
 * Circular icon-only dimensions (24 / 28 / 32 / 36 / 40 px).
 *
 * @deprecated Use `buttonIconSizes` from `"open-design-ui/button"` instead.
 */
export const iconSizeStyles: Record<ButtonSize, string> = {
  xxs: "size-ctl-sm p-0 [&>svg]:size-3.5",
  xs: "size-ctl p-0",
  sm: "size-8 p-0",
  md: "size-9 p-0",
  lg: "size-10 p-0",
};

/**
 * Alias of `iconSizeStyles` matching `buttonSizes` naming.
 *
 * @deprecated Use `buttonIconSizes` from `"open-design-ui/button"` instead.
 */
export const iconSizes: Record<ButtonSize, string> = iconSizeStyles;

/** @deprecated Use `<Button icon={...} aria-label="..." />` from `"open-design-ui/button"` instead. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ icon, size = "md", variant = "ghost", className, disabled, ...props }, ref) => {
    const classes = buttonClasses(variant, iconSizeStyles[size], className);
    return (
      <button
        ref={ref}
        disabled={disabled}
        aria-disabled={disabled || undefined}
        className={classes}
        data-size={size}
        data-slot="icon-button"
        {...props}
        data-odui-component="icon-button"
      >
        {icon}
      </button>
    );
  },
);
IconButton.displayName = "IconButton";
