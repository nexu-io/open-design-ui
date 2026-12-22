/**
 * Tooltip — single-line text hint bubble reusing Popover's positioning,
 * trigger modes, directional arrow, and dark pill hint surface.
 */

import { forwardRef, type ReactElement } from "react";
import { cn } from "./cn.js";
import {
  PopoverArrow,
  PopoverContent,
  PopoverRootProvider,
  PopoverTrigger,
  resolvePopoverPlacement,
  type PopoverArrowProps,
  type PopoverContentProps,
  type PopoverPlacement,
  type PopoverProps,
  type PopoverSize,
  type PopoverTriggerMode,
  type PopoverTriggerProps,
} from "./popover.js";

export type TooltipPlacement = PopoverPlacement;
/** `standard` (30px) and `large` (38px). Explicit `mini` and `default` retain their previous sizes. */
export type TooltipSize = "standard" | "large" | PopoverSize;
export type TooltipTriggerMode = PopoverTriggerMode;

export type TooltipProps<Payload = unknown> = PopoverProps<Payload>;
export type TooltipTriggerProps = PopoverTriggerProps;
export interface TooltipContentProps extends Omit<PopoverContentProps, "variant" | "size"> {
  size?: TooltipSize;
}
export type TooltipArrowProps = Omit<PopoverArrowProps, "variant">;

export const resolveTooltipPlacement = resolvePopoverPlacement;

function mergeClassName<State>(
  base: string,
  className?: string | ((state: State) => string | undefined),
): string | ((state: State) => string | undefined) {
  if (typeof className === "function") {
    return (state) => cn(base, className(state));
  }
  return cn(base, className);
}

export function Tooltip<Payload = unknown>({
  triggerMode = "hover",
  children,
  ...props
}: TooltipProps<Payload>): ReactElement {
  return (
    <PopoverRootProvider triggerMode={triggerMode} componentName="tooltip" {...props}>
      {children}
    </PopoverRootProvider>
  );
}
Tooltip.displayName = "Tooltip";

export const TooltipTrigger = forwardRef<HTMLButtonElement, TooltipTriggerProps>((props, ref) => (
  <PopoverTrigger ref={ref} {...props} />
));
TooltipTrigger.displayName = "TooltipTrigger";

export const TooltipArrow = forwardRef<HTMLDivElement, TooltipArrowProps>((props, ref) => (
  <PopoverArrow ref={ref} variant="hint" {...props} />
));
TooltipArrow.displayName = "TooltipArrow";

export const TooltipContent = forwardRef<HTMLDivElement, TooltipContentProps>(
  ({ size = "standard", placement = "top", className, ...props }, ref) => (
    <PopoverContent
      ref={ref}
      variant="hint"
      size={size === "large" || size === "default" ? "default" : "mini"}
      data-size={size}
      placement={placement}
      className={mergeClassName("whitespace-nowrap font-normal", className)}
      {...props}
    />
  ),
);
TooltipContent.displayName = "TooltipContent";
