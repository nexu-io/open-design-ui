/**
 * Popover — anchored floating card built on Base UI Popover with Open Design UI
 * semantic tokens, 12-way placement mapping, optional directional arrow, and
 * reduced-motion transitions.
 *
 * Interactive trigger and close controls pair real `hover`, `active`, and
 * `focus-visible` states with CSS-only `data-[preview-state=hover|active|focus]`.
 */

import { Popover as BasePopover } from "@base-ui/react/popover";
import { forwardRef, type ComponentProps, type ReactElement } from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export type PopoverPlacement =
  | "top"
  | "top-start"
  | "top-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "left-start"
  | "left-end"
  | "right"
  | "right-start"
  | "right-end";

export type PopoverProps<Payload = unknown> = BasePopover.Root.Props<Payload>;

export interface PopoverTriggerProps extends Omit<BasePopover.Trigger.Props, "ref"> {
  "data-preview-state"?: PreviewState;
}

export interface PopoverContentProps extends Omit<BasePopover.Popup.Props, "ref"> {
  /** Shorthand placement across all 12 positions, mapped to Base UI `side` and `align`. */
  placement?: PopoverPlacement;
  side?: BasePopover.Positioner.Props["side"];
  align?: BasePopover.Positioner.Props["align"];
  sideOffset?: BasePopover.Positioner.Props["sideOffset"];
  alignOffset?: BasePopover.Positioner.Props["alignOffset"];
  arrow?: boolean;
  arrowPadding?: BasePopover.Positioner.Props["arrowPadding"];
  collisionBoundary?: BasePopover.Positioner.Props["collisionBoundary"];
  collisionPadding?: BasePopover.Positioner.Props["collisionPadding"];
  collisionAvoidance?: BasePopover.Positioner.Props["collisionAvoidance"];
  sticky?: BasePopover.Positioner.Props["sticky"];
  anchor?: BasePopover.Positioner.Props["anchor"];
  positionMethod?: BasePopover.Positioner.Props["positionMethod"];
  positionerClassName?: BasePopover.Positioner.Props["className"];
  container?: BasePopover.Portal.Props["container"];
  keepMounted?: BasePopover.Portal.Props["keepMounted"];
}

export type PopoverTitleProps = Omit<BasePopover.Title.Props, "ref">;
export type PopoverDescriptionProps = Omit<BasePopover.Description.Props, "ref">;

export interface PopoverCloseProps extends Omit<BasePopover.Close.Props, "ref"> {
  "data-preview-state"?: PreviewState;
}

export type PopoverArrowProps = Omit<BasePopover.Arrow.Props, "ref">;

type PhysicalSide = "top" | "bottom" | "left" | "right";
type Alignment = "start" | "center" | "end";

/** Maps any of the 12 popover placements to Base UI's `side` and `align` props. */
export function resolvePopoverPlacement(placement: PopoverPlacement): {
  side: PhysicalSide;
  align: Alignment;
} {
  const [side, align] = placement.split("-") as [PhysicalSide, "start" | "end" | undefined];
  return { side, align: align ?? "center" };
}

function mergeClassName<State>(
  base: string,
  className?: string | ((state: State) => string | undefined),
): string | ((state: State) => string | undefined) {
  if (typeof className === "function") {
    return (state) => cn(base, className(state));
  }
  return cn(base, className);
}

const popoverInteractiveFocus = cn(
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-1 data-[preview-state=focus]:outline-accent",
);

const popoverTriggerBase = cn(
  "font-sans inline-flex items-center justify-center gap-1.5 h-ctl px-3 rounded-md text-step-12 font-medium whitespace-nowrap select-none cursor-pointer",
  "bg-bg-0 text-text-1 border border-border-strong",
  "transition-[background-color,border-color,color,transform] ease-out-quint duration-press",
  "disabled:opacity-40 disabled:cursor-not-allowed",
  "data-[popup-open]:bg-hover data-[popup-open]:text-text-0",
  "enabled:hover:bg-hover enabled:hover:text-text-0 data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
  "enabled:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
  "outline-hidden",
  popoverInteractiveFocus,
);

const popoverCloseBase = cn(
  "font-sans m-0 border-0 appearance-none inline-flex items-center justify-center gap-1 h-ctl-sm px-2 rounded-sm text-step-11 font-medium whitespace-nowrap select-none cursor-pointer",
  "bg-transparent text-text-2",
  "transition-[background-color,color,transform] ease-out-quint duration-press",
  "disabled:opacity-40 disabled:cursor-not-allowed",
  "enabled:hover:bg-hover enabled:hover:text-text-0 data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
  "enabled:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
  "outline-hidden",
  popoverInteractiveFocus,
);

const popoverContentBase = cn(
  "relative max-w-[calc(100vw-16px)] p-3 rounded-lg bg-raised border border-border shadow-popover text-text-1 font-sans text-step-12 leading-relaxed outline-hidden",
  "transition-[opacity,transform] ease-out-quint duration-open data-[ending-style]:duration-close",
  "data-[starting-style]:opacity-0 data-[starting-style]:scale-[0.97]",
  "data-[ending-style]:opacity-0 data-[ending-style]:scale-[0.97]",
);

const popoverArrowBase = cn(
  "pointer-events-none size-2 rotate-45 bg-raised border-border",
  "data-[side=bottom]:-top-[4.5px] data-[side=bottom]:border-t data-[side=bottom]:border-l",
  "data-[side=top]:-bottom-[4.5px] data-[side=top]:border-b data-[side=top]:border-r",
  "data-[side=left]:-right-[4.5px] data-[side=left]:border-t data-[side=left]:border-r",
  "data-[side=right]:-left-[4.5px] data-[side=right]:border-b data-[side=right]:border-l",
  "data-[side=inline-start]:-right-[4.5px] data-[side=inline-start]:border-t data-[side=inline-start]:border-r",
  "data-[side=inline-end]:-left-[4.5px] data-[side=inline-end]:border-b data-[side=inline-end]:border-l",
);

export function Popover<Payload = unknown>(props: PopoverProps<Payload>): ReactElement {
  return <BasePopover.Root {...props} />;
}
Popover.displayName = "Popover";

export const PopoverTrigger = forwardRef<HTMLButtonElement, PopoverTriggerProps>(
  ({ className, render, ...props }, ref) => (
    <BasePopover.Trigger
      ref={ref as ComponentProps<typeof BasePopover.Trigger>["ref"]}
      render={render}
      className={render ? className : mergeClassName(popoverTriggerBase, className)}
      data-slot="popover-trigger"
      {...props}
      data-odui-component="popover"
    />
  ),
);
PopoverTrigger.displayName = "PopoverTrigger";

export const PopoverArrow = forwardRef<HTMLDivElement, PopoverArrowProps>(
  ({ className, ...props }, ref) => (
    <BasePopover.Arrow
      ref={ref}
      className={mergeClassName(popoverArrowBase, className)}
      data-slot="popover-arrow"
      {...props}
    />
  ),
);
PopoverArrow.displayName = "PopoverArrow";

export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(
  (
    {
      placement,
      side,
      align,
      sideOffset,
      alignOffset = 0,
      arrow = true,
      arrowPadding = 12,
      collisionBoundary,
      collisionPadding,
      collisionAvoidance,
      sticky,
      anchor,
      positionMethod,
      positionerClassName,
      container,
      keepMounted,
      className,
      children,
      ...popupProps
    },
    ref,
  ) => {
    const resolvedPlacement = placement ? resolvePopoverPlacement(placement) : undefined;
    const resolvedSide = side ?? resolvedPlacement?.side ?? "bottom";
    const resolvedAlign = align ?? resolvedPlacement?.align ?? "center";
    const resolvedSideOffset = sideOffset ?? (arrow ? 8 : 4);

    return (
      <BasePopover.Portal container={container} keepMounted={keepMounted}>
        <BasePopover.Positioner
          side={resolvedSide}
          align={resolvedAlign}
          sideOffset={resolvedSideOffset}
          alignOffset={alignOffset}
          arrowPadding={arrowPadding}
          collisionBoundary={collisionBoundary}
          collisionPadding={collisionPadding}
          collisionAvoidance={collisionAvoidance}
          sticky={sticky}
          anchor={anchor}
          positionMethod={positionMethod}
          className={mergeClassName("z-50 outline-hidden", positionerClassName)}
          data-slot="popover-positioner"
        >
          <BasePopover.Popup
            ref={ref}
            className={mergeClassName(popoverContentBase, className)}
            data-slot="popover"
            {...popupProps}
            data-odui-component="popover"
          >
            {arrow ? <PopoverArrow /> : null}
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    );
  },
);
PopoverContent.displayName = "PopoverContent";

export const PopoverTitle = forwardRef<HTMLHeadingElement, PopoverTitleProps>(
  ({ className, ...props }, ref) => (
    <BasePopover.Title
      ref={ref}
      className={mergeClassName("m-0 text-step-13 font-semibold leading-tight text-text-0", className)}
      data-slot="popover-title"
      {...props}
    />
  ),
);
PopoverTitle.displayName = "PopoverTitle";

export const PopoverDescription = forwardRef<HTMLParagraphElement, PopoverDescriptionProps>(
  ({ className, ...props }, ref) => (
    <BasePopover.Description
      ref={ref}
      className={mergeClassName("m-0 mt-1 text-step-12 leading-normal text-text-2", className)}
      data-slot="popover-description"
      {...props}
    />
  ),
);
PopoverDescription.displayName = "PopoverDescription";

export const PopoverClose = forwardRef<HTMLButtonElement, PopoverCloseProps>(
  ({ className, render, ...props }, ref) => (
    <BasePopover.Close
      ref={ref}
      render={render}
      className={render ? className : mergeClassName(popoverCloseBase, className)}
      data-slot="popover-close"
      {...props}
    />
  ),
);
PopoverClose.displayName = "PopoverClose";
