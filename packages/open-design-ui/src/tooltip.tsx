/**
 * Tooltip — single-line text hint bubble built on Base UI Tooltip with
 * shared-delay TooltipProvider, 12-way placement mapping, optional directional
 * arrow, dark pill hint surface, pointer-events-none, and portal theme sync.
 */

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ComponentProps,
  type MutableRefObject,
  type ReactElement,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";
import { usePortalTheme } from "./use-portal-theme.js";

export type TooltipPlacement =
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

/** `standard` (30px) and `large` (38px). Explicit `mini` and `default` retain their previous sizes. */
export type TooltipSize = "standard" | "large" | "mini" | "default";

export type TooltipProviderProps = BaseTooltip.Provider.Props;
export type TooltipProps<Payload = unknown> = BaseTooltip.Root.Props<Payload>;

export interface TooltipTriggerProps extends Omit<BaseTooltip.Trigger.Props, "ref"> {
  "data-preview-state"?: PreviewState;
}

export interface TooltipContentProps extends Omit<BaseTooltip.Popup.Props, "ref"> {
  /** Single-line pill height: `"standard"` / `"mini"` (30px) or `"large"` / `"default"` (38px). */
  size?: TooltipSize;
  /** Shorthand placement across all 12 positions, mapped to Base UI `side` and `align`. */
  placement?: TooltipPlacement;
  side?: BaseTooltip.Positioner.Props["side"];
  align?: BaseTooltip.Positioner.Props["align"];
  sideOffset?: BaseTooltip.Positioner.Props["sideOffset"];
  alignOffset?: BaseTooltip.Positioner.Props["alignOffset"];
  arrow?: boolean;
  arrowPadding?: BaseTooltip.Positioner.Props["arrowPadding"];
  collisionBoundary?: BaseTooltip.Positioner.Props["collisionBoundary"];
  collisionPadding?: BaseTooltip.Positioner.Props["collisionPadding"];
  collisionAvoidance?: BaseTooltip.Positioner.Props["collisionAvoidance"];
  sticky?: BaseTooltip.Positioner.Props["sticky"];
  anchor?: BaseTooltip.Positioner.Props["anchor"];
  positionMethod?: BaseTooltip.Positioner.Props["positionMethod"];
  positionerClassName?: BaseTooltip.Positioner.Props["className"];
  container?: BaseTooltip.Portal.Props["container"];
  keepMounted?: BaseTooltip.Portal.Props["keepMounted"];
}

export type TooltipArrowProps = Omit<BaseTooltip.Arrow.Props, "ref">;

type PhysicalSide = "top" | "bottom" | "left" | "right";
type Alignment = "start" | "center" | "end";

/** Maps any of the 12 tooltip placements to Base UI's `side` and `align` props. */
export function resolveTooltipPlacement(placement: TooltipPlacement): {
  side: PhysicalSide;
  align: Alignment;
} {
  const [side, align] = placement.split("-") as [PhysicalSide, "start" | "end" | undefined];
  return { side, align: align ?? "center" };
}

interface TooltipRootContextValue {
  theme: string | undefined;
  portalAnchorRef: MutableRefObject<HTMLElement | null> | null;
}

const TooltipRootContext = createContext<TooltipRootContextValue>({
  theme: undefined,
  portalAnchorRef: null,
});

function mergeClassName<State>(
  base: string,
  className?: string | ((state: State) => string | undefined),
): string | ((state: State) => string | undefined) {
  if (typeof className === "function") {
    return (state) => cn(base, className(state));
  }
  return cn(base, className);
}

const tooltipInteractiveFocus = cn(
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-ring",
);

const tooltipTriggerBase = cn(
  "font-sans inline-flex items-center justify-center gap-1.5 min-h-9 px-3 py-2 rounded-full text-step-12 font-medium whitespace-nowrap select-none cursor-pointer",
  "bg-hover text-text-2 border border-transparent",
  "transition-[background-color,border-color,color,transform] ease-out-quint duration-press",
  "disabled:bg-disabled disabled:text-foreground-disabled disabled:cursor-not-allowed",
  "data-[popup-open]:bg-(--od-border) data-[popup-open]:text-text-0",
  "enabled:hover:bg-(--od-border) enabled:hover:text-text-0 data-[preview-state=hover]:bg-(--od-border) data-[preview-state=hover]:text-text-0",
  "enabled:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
  "outline-hidden",
  tooltipInteractiveFocus,
);

const tooltipPopupBase = cn(
  "relative isolate max-w-[calc(100vw-16px)] px-2 py-0.5 content-center rounded-full whitespace-nowrap pointer-events-none",
  "bg-(--od-hint-bg) text-(--od-hint-ink) shadow-popover-v33 font-sans text-step-12 font-normal leading-[22px] outline-hidden",
  "transition-[opacity,transform] ease-out-quint duration-open data-[ending-style]:duration-close",
  "data-[starting-style]:opacity-0 data-[starting-style]:scale-[0.97]",
  "data-[ending-style]:opacity-0 data-[ending-style]:scale-[0.97]",
);

const tooltipSizes: Record<TooltipSize, string> = {
  standard: "min-h-[30px]",
  mini: "min-h-[30px]",
  large: "min-h-[38px]",
  default: "min-h-[38px]",
};

const tooltipArrowBase = cn(
  "pointer-events-none -z-10 size-2 rotate-45 bg-(--od-hint-bg)",
  "data-[side=bottom]:-top-1",
  "data-[side=top]:-bottom-1",
  "data-[side=left]:right-0 data-[side=left]:scale-150",
  "data-[side=right]:left-0 data-[side=right]:scale-150",
  "data-[side=inline-start]:right-0 data-[side=inline-start]:scale-150",
  "data-[side=inline-end]:left-0 data-[side=inline-end]:scale-150",
);

export function TooltipProvider({
  delay = 300,
  closeDelay = 0,
  timeout = 400,
  ...props
}: TooltipProviderProps): ReactElement {
  return <BaseTooltip.Provider delay={delay} closeDelay={closeDelay} timeout={timeout} {...props} />;
}
TooltipProvider.displayName = "TooltipProvider";

export function Tooltip<Payload = unknown>({
  open,
  defaultOpen = false,
  onOpenChange,
  disableHoverablePopup = true,
  children,
  ...props
}: TooltipProps<Payload>): ReactElement {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
  const { ref: portalAnchorRef, theme } = usePortalTheme<HTMLElement>(isOpen);

  const handleOpenChange = useCallback(
    (next: boolean, eventDetails: BaseTooltip.Root.ChangeEventDetails) => {
      if (open === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next, eventDetails);
    },
    [open, onOpenChange],
  );

  const rootContext = useMemo<TooltipRootContextValue>(
    () => ({ theme, portalAnchorRef }),
    [theme, portalAnchorRef],
  );

  return (
    <TooltipRootContext.Provider value={rootContext}>
      <BaseTooltip.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={handleOpenChange}
        disableHoverablePopup={disableHoverablePopup}
        {...props}
      >
        {children}
      </BaseTooltip.Root>
    </TooltipRootContext.Provider>
  );
}
Tooltip.displayName = "Tooltip";

export const TooltipTrigger = forwardRef<HTMLButtonElement, TooltipTriggerProps>(
  ({ className, render, ...props }, ref) => {
    const { portalAnchorRef } = useContext(TooltipRootContext);

    const handleRef = useCallback(
      (node: HTMLElement | null) => {
        if (portalAnchorRef) portalAnchorRef.current = node;
        if (typeof ref === "function") ref(node as HTMLButtonElement | null);
        else if (ref) ref.current = node as HTMLButtonElement | null;
      },
      [portalAnchorRef, ref],
    );

    return (
      <BaseTooltip.Trigger
        ref={handleRef as ComponentProps<typeof BaseTooltip.Trigger>["ref"]}
        render={render}
        className={render ? className : mergeClassName(tooltipTriggerBase, className)}
        data-slot="tooltip-trigger"
        {...props}
        data-odui-component="tooltip"
      />
    );
  },
);
TooltipTrigger.displayName = "TooltipTrigger";

export const TooltipArrow = forwardRef<HTMLDivElement, TooltipArrowProps>(
  ({ className, ...props }, ref) => (
    <BaseTooltip.Arrow
      ref={ref}
      className={mergeClassName(tooltipArrowBase, className)}
      data-variant="hint"
      data-slot="tooltip-arrow"
      {...props}
    />
  ),
);
TooltipArrow.displayName = "TooltipArrow";

export const TooltipContent = forwardRef<HTMLDivElement, TooltipContentProps>(
  (
    {
      size = "standard",
      placement = "top",
      side,
      align,
      sideOffset,
      alignOffset = 0,
      arrow = true,
      arrowPadding,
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
    const { theme } = useContext(TooltipRootContext);
    const resolvedPlacement = resolveTooltipPlacement(placement);
    const resolvedSide = side ?? resolvedPlacement.side;
    const resolvedAlign = align ?? resolvedPlacement.align;
    const isLarge = size === "large" || size === "default";
    const isHorizontalSide = resolvedSide === "left" || resolvedSide === "right";
    const resolvedSideOffset = sideOffset ?? (arrow ? (isHorizontalSide ? 8.5 : 9.5) : 4);
    const resolvedArrowPadding = arrowPadding ?? (isLarge ? 21 : 17);

    return (
      <BaseTooltip.Portal container={container} keepMounted={keepMounted} data-theme={theme}>
        <BaseTooltip.Positioner
          side={resolvedSide}
          align={resolvedAlign}
          sideOffset={resolvedSideOffset}
          alignOffset={alignOffset}
          arrowPadding={resolvedArrowPadding}
          collisionBoundary={collisionBoundary}
          collisionPadding={collisionPadding}
          collisionAvoidance={collisionAvoidance}
          sticky={sticky}
          anchor={anchor}
          positionMethod={positionMethod}
          className={mergeClassName("z-50 pointer-events-none outline-hidden", positionerClassName)}
          data-slot="tooltip-positioner"
        >
          <BaseTooltip.Popup
            ref={ref}
            role="tooltip"
            className={mergeClassName(cn(tooltipPopupBase, tooltipSizes[size]), className)}
            data-variant="hint"
            data-size={size}
            data-slot="tooltip"
            {...popupProps}
            data-odui-component="tooltip"
          >
            {arrow ? <TooltipArrow /> : null}
            {children}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    );
  },
);
TooltipContent.displayName = "TooltipContent";
