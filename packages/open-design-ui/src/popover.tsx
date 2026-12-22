/**
 * Popover — anchored floating card and dark hint bubble built on Base UI Popover
 * with Open Design UI semantic tokens, 12-way placement mapping, optional
 * directional arrow, hover/click trigger modes, and reduced-motion transitions.
 */

import { Popover as BasePopover } from "@base-ui/react/popover";
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ComponentProps,
  type ReactElement,
} from "react";
import { buttonSizes, type PreviewState } from "./button.js";
import { cn } from "./cn.js";

const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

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

export type PopoverVariant = "card" | "hint";
export type PopoverSize = "default" | "mini";
export type PopoverTriggerMode = "click" | "hover";

export interface PopoverProps<Payload = unknown> extends BasePopover.Root.Props<Payload> {
  /** Opens on click (default) or on hover/focus with click-to-pin via Base UI `openOnHover`. */
  triggerMode?: PopoverTriggerMode;
}

export interface PopoverTriggerProps extends Omit<BasePopover.Trigger.Props, "ref"> {
  /** Per-trigger override for click vs hover preview + click-to-pin mode. */
  triggerMode?: PopoverTriggerMode;
  "data-preview-state"?: PreviewState;
}

export interface PopoverContentProps extends Omit<BasePopover.Popup.Props, "ref"> {
  /** Surface variant: soft-shadow `"card"` (default) or dark tooltip-style `"hint"`. */
  variant?: PopoverVariant;
  /** Minimum height for `"hint"` popovers (`"default"` 38px or `"mini"` 30px). */
  size?: PopoverSize;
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

export interface PopoverArrowProps extends Omit<BasePopover.Arrow.Props, "ref"> {
  /** Overrides inherited content variant when rendering a standalone arrow. */
  variant?: PopoverVariant;
}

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

interface PopoverRootContextValue {
  triggerMode: PopoverTriggerMode;
  componentName: "popover" | "tooltip";
}

const PopoverRootContext = createContext<PopoverRootContextValue>({
  triggerMode: "click",
  componentName: "popover",
});

const PopoverContentContext = createContext<{ variant: PopoverVariant; pill: boolean }>({
  variant: "card",
  pill: false,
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

const popoverInteractiveFocus = cn(
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-ring",
);

const popoverTriggerBase = cn(
  "font-sans inline-flex items-center justify-center gap-1.5 min-h-9 px-3 py-2 rounded-full text-step-12 font-medium whitespace-nowrap select-none cursor-pointer",
  "bg-hover text-text-2 border border-transparent",
  "transition-[background-color,border-color,color,transform] ease-out-quint duration-press",
  "disabled:bg-disabled disabled:text-foreground-disabled disabled:cursor-not-allowed",
  "data-[popup-open]:bg-(--od-border) data-[popup-open]:text-text-0",
  "enabled:hover:bg-(--od-border) enabled:hover:text-text-0 data-[preview-state=hover]:bg-(--od-border) data-[preview-state=hover]:text-text-0",
  "enabled:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
  "outline-hidden",
  popoverInteractiveFocus,
);

const popoverCloseBase = cn(
  "font-sans m-0 border border-transparent appearance-none inline-flex items-center justify-center rounded-full font-normal whitespace-nowrap select-none cursor-pointer",
  buttonSizes.xs,
  "bg-transparent text-text-2",
  "transition-[background-color,color,transform] ease-out-quint duration-press",
  "disabled:opacity-40 disabled:cursor-not-allowed",
  "enabled:hover:bg-hover enabled:hover:text-text-0 data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
  "enabled:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
  "outline-hidden",
  popoverInteractiveFocus,
);

const popoverCloseHint = cn(
  "font-sans m-0 border-0 appearance-none inline-flex items-center justify-center gap-1 h-ctl-sm px-2 rounded-full text-step-11 font-normal whitespace-nowrap select-none cursor-pointer",
  "bg-transparent text-(--od-hint-ink)",
  "transition-[background-color,color,transform] ease-out-quint duration-press",
  "disabled:opacity-40 disabled:cursor-not-allowed",
  "enabled:hover:bg-current/15 enabled:hover:text-(--od-hint-ink) data-[preview-state=hover]:bg-current/15 data-[preview-state=hover]:text-(--od-hint-ink)",
  "enabled:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
  "outline-hidden",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-current",
);

const popoverSurfaceBase = cn(
  "relative isolate max-w-[calc(100vw-16px)] px-2 shadow-popover-v33 font-sans text-step-12 outline-hidden",
  "transition-[opacity,transform] ease-out-quint duration-open data-[ending-style]:duration-close",
  "data-[starting-style]:opacity-0 data-[starting-style]:scale-[0.97]",
  "data-[ending-style]:opacity-0 data-[ending-style]:scale-[0.97]",
);

const popoverCardBase = cn(
  popoverSurfaceBase,
  "py-2 rounded-(--r4) bg-raised text-text-0 font-normal leading-relaxed",
);

const popoverHintBase = cn(
  popoverSurfaceBase,
  "py-0.5 content-center bg-(--od-hint-bg) text-(--od-hint-ink) font-medium leading-[22px]",
);

const popoverHintSizes: Record<PopoverSize, string> = {
  default: "min-h-[38px]",
  mini: "min-h-[30px]",
};

const popoverArrowBase = cn(
  "pointer-events-none -z-10 size-2 rotate-45",
  "data-[side=bottom]:-top-1",
  "data-[side=top]:-bottom-1",
  "data-[side=left]:-right-1",
  "data-[side=right]:-left-1",
  "data-[side=inline-start]:-right-1",
  "data-[side=inline-end]:-left-1",
);

const popoverPillHorizontalArrow = cn(
  "data-[side=left]:right-0 data-[side=left]:scale-150",
  "data-[side=right]:left-0 data-[side=right]:scale-150",
  "data-[side=inline-start]:right-0 data-[side=inline-start]:scale-150",
  "data-[side=inline-end]:left-0 data-[side=inline-end]:scale-150",
);

/** @internal Shared root provider for Popover-backed overlay primitives such as Tooltip. */
export function PopoverRootProvider<Payload = unknown>({
  triggerMode = "click",
  componentName = "popover",
  children,
  ...props
}: PopoverProps<Payload> & { componentName?: "popover" | "tooltip" }): ReactElement {
  const rootContext = useMemo(
    () => ({ triggerMode, componentName }),
    [triggerMode, componentName],
  );
  return (
    <PopoverRootContext.Provider value={rootContext}>
      <BasePopover.Root {...props}>{children}</BasePopover.Root>
    </PopoverRootContext.Provider>
  );
}

export function Popover<Payload = unknown>({
  triggerMode = "click",
  children,
  ...props
}: PopoverProps<Payload>): ReactElement {
  return (
    <PopoverRootProvider triggerMode={triggerMode} componentName="popover" {...props}>
      {children}
    </PopoverRootProvider>
  );
}
Popover.displayName = "Popover";

export const PopoverTrigger = forwardRef<HTMLButtonElement, PopoverTriggerProps>(
  ({ className, render, triggerMode: triggerModeProp, openOnHover, delay, closeDelay, ...props }, ref) => {
    const { triggerMode: rootTriggerMode, componentName } = useContext(PopoverRootContext);
    const resolvedTriggerMode = triggerModeProp ?? rootTriggerMode;
    const resolvedOpenOnHover = openOnHover ?? (resolvedTriggerMode === "hover" ? true : undefined);
    const resolvedDelay = delay ?? (resolvedOpenOnHover ? 0 : undefined);
    const resolvedCloseDelay = closeDelay ?? (resolvedOpenOnHover ? 140 : undefined);

    return (
      <BasePopover.Trigger
        ref={ref as ComponentProps<typeof BasePopover.Trigger>["ref"]}
        render={render}
        openOnHover={resolvedOpenOnHover}
        delay={resolvedDelay}
        closeDelay={resolvedCloseDelay}
        className={render ? className : mergeClassName(popoverTriggerBase, className)}
        data-slot={`${componentName}-trigger`}
        {...props}
        data-odui-component={componentName}
      />
    );
  },
);
PopoverTrigger.displayName = "PopoverTrigger";

export const PopoverArrow = forwardRef<HTMLDivElement, PopoverArrowProps>(
  ({ variant: variantProp, className, ...props }, ref) => {
    const { componentName } = useContext(PopoverRootContext);
    const content = useContext(PopoverContentContext);
    const variant = variantProp ?? content.variant;
    const surfaceClass = variant === "hint" ? "bg-(--od-hint-bg)" : "bg-raised";

    return (
      <BasePopover.Arrow
        ref={ref}
        className={mergeClassName(
          cn(popoverArrowBase, content.pill && popoverPillHorizontalArrow, surfaceClass),
          className,
        )}
        data-variant={variant}
        data-slot={`${componentName}-arrow`}
        {...props}
      />
    );
  },
);
PopoverArrow.displayName = "PopoverArrow";

export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(
  (
    {
      variant = "card",
      size = "default",
      placement,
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
    const [popupElement, setPopupElement] = useState<HTMLDivElement | null>(null);
    const [isMultilineHint, setIsMultilineHint] = useState(false);

    const handlePopupRef = useCallback(
      (node: HTMLDivElement | null) => {
        setPopupElement(node);
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    useClientLayoutEffect(() => {
      if (variant !== "hint" || !popupElement) {
        setIsMultilineHint(false);
        return;
      }

      const measure = () => {
        const height = popupElement.clientHeight;
        if (!height) {
          setIsMultilineHint(false);
          return;
        }
        const style = getComputedStyle(popupElement);
        const lineHeight = parseFloat(style.lineHeight) || 22;
        const minHeight = parseFloat(style.minHeight) || 0;
        const paddingY =
          (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0);
        setIsMultilineHint(height > Math.max(minHeight, paddingY + lineHeight * 1.45));
      };

      measure();
      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(measure);
      observer.observe(popupElement);
      return () => observer.disconnect();
    }, [variant, size, popupElement, children]);

    const { componentName } = useContext(PopoverRootContext);
    const resolvedPlacement = placement ? resolvePopoverPlacement(placement) : undefined;
    const resolvedSide = side ?? resolvedPlacement?.side ?? "bottom";
    const resolvedAlign = align ?? resolvedPlacement?.align ?? "center";
    const isPillHint = variant === "hint" && !isMultilineHint;
    const isHorizontalSide = resolvedSide === "left" || resolvedSide === "right";
    const resolvedSideOffset =
      sideOffset ?? (arrow ? (variant === "hint" ? (isPillHint && isHorizontalSide ? 8.5 : 9.5) : 8) : 4);
    const resolvedArrowPadding =
      arrowPadding ?? (isPillHint ? (size === "mini" ? 17 : 21) : 18);
    const contentContext = useMemo(() => ({ variant, pill: isPillHint }), [variant, isPillHint]);

    const surfaceClasses = variant === "hint"
      ? cn(popoverHintBase, popoverHintSizes[size], isPillHint ? "rounded-full" : "rounded-(--r4)")
      : popoverCardBase;

    return (
      <PopoverContentContext.Provider value={contentContext}>
        <BasePopover.Portal container={container} keepMounted={keepMounted}>
          <BasePopover.Positioner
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
            className={mergeClassName("z-50 outline-hidden", positionerClassName)}
            data-slot={`${componentName}-positioner`}
          >
            <BasePopover.Popup
              ref={handlePopupRef}
              className={mergeClassName(surfaceClasses, className)}
              data-variant={variant}
              data-size={size}
              data-slot={componentName}
              {...popupProps}
              data-odui-component={componentName}
            >
              {arrow ? <PopoverArrow variant={variant} /> : null}
              {children}
            </BasePopover.Popup>
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </PopoverContentContext.Provider>
    );
  },
);
PopoverContent.displayName = "PopoverContent";

export const PopoverTitle = forwardRef<HTMLHeadingElement, PopoverTitleProps>(
  ({ className, ...props }, ref) => {
    const { variant } = useContext(PopoverContentContext);
    return (
      <BasePopover.Title
        ref={ref}
        className={mergeClassName(
          cn(
            "m-0 text-step-12 font-medium leading-relaxed",
            variant === "hint" ? "text-(--od-hint-ink)" : "text-text-0",
          ),
          className,
        )}
        data-slot="popover-title"
        {...props}
      />
    );
  },
);
PopoverTitle.displayName = "PopoverTitle";

export const PopoverDescription = forwardRef<HTMLParagraphElement, PopoverDescriptionProps>(
  ({ className, ...props }, ref) => {
    const { variant } = useContext(PopoverContentContext);
    return (
      <BasePopover.Description
        ref={ref}
        className={mergeClassName(
          cn(
            "m-0 mt-0.5 text-step-12 font-normal leading-relaxed",
            variant === "hint" ? "text-(--od-hint-ink)" : "text-text-1",
          ),
          className,
        )}
        data-slot="popover-description"
        {...props}
      />
    );
  },
);
PopoverDescription.displayName = "PopoverDescription";

export const PopoverClose = forwardRef<HTMLButtonElement, PopoverCloseProps>(
  ({ className, render, ...props }, ref) => {
    const { variant } = useContext(PopoverContentContext);
    const closeClasses = variant === "hint" ? popoverCloseHint : popoverCloseBase;
    return (
      <BasePopover.Close
        ref={ref}
        render={render}
        className={render ? className : mergeClassName(closeClasses, className)}
        data-slot="popover-close"
        {...props}
      />
    );
  },
);
PopoverClose.displayName = "PopoverClose";
