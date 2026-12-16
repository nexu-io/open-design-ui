/**
 * Tabs — accessible tabbed navigation built on Base UI Tabs and aligned with
 * Open Design v33. Supports `line`, `text`, `rounded`, `capsule`, `sliding`,
 * `pill` (alias of `capsule`), and `card` variants, v33 sizes (`mini`, `small`,
 * `large`, plus `sm`/`md`), 4-edge positioning (`top`, `bottom`, `left`, `right`),
 * sticky headers, scrollable overflow controls with edge fade masks, editable
 * add/remove tabs, and pointer/keyboard drag reordering.
 */

import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import {
  Children,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export type TabsVariant = "line" | "text" | "rounded" | "capsule" | "sliding" | "pill" | "card";
export type TabsSize = "mini" | "small" | "large" | "sm" | "md";
export type TabsPosition = "top" | "bottom" | "left" | "right";
export type TabsOrientation = "horizontal" | "vertical";
export type TabsScrollAlign = "auto" | "start" | "center" | "end";

interface TabsContextValue {
  variant: TabsVariant;
  size: TabsSize;
  orientation: TabsOrientation;
  position: TabsPosition;
  sticky: boolean;
  scrollable: boolean;
  editable: boolean;
  onAdd?: () => void;
  onRemove?: (value: string) => void;
  addLabel: string;
  draggable: boolean;
  onReorder?: (fromIndex: number, toIndex: number) => void;
}

const TabsContext = createContext<TabsContextValue>({
  variant: "line",
  size: "md",
  orientation: "horizontal",
  position: "top",
  sticky: false,
  scrollable: false,
  editable: false,
  addLabel: "Add tab",
  draggable: false,
});

interface TabsListContextValue {
  hasIndicator: boolean;
  registerIndicator: () => () => void;
}

const TabsListContext = createContext<TabsListContextValue>({
  hasIndicator: false,
  registerIndicator: () => () => {},
});

function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("size-3 shrink-0", className)}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M10.8284 12.0007L15.7782 16.9504L14.364 18.3646L8 12.0007L14.364 5.63672L15.7782 7.05093L10.8284 12.0007Z" />
    </svg>
  );
}

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("size-3 shrink-0", className)}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M13.1717 12.0007L8.22192 7.05093L9.63614 5.63672L16.0001 12.0007L9.63614 18.3646L8.22192 16.9504L13.1717 12.0007Z" />
    </svg>
  );
}

const tabFocus = cn(
  "outline-hidden",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:-outline-offset-2 data-[preview-state=focus]:outline-ring",
);

const actionButtonFocus = cn(
  "outline-hidden",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
);

const triggerBase = cn(
  "relative z-10 inline-flex shrink-0 items-center justify-center select-none whitespace-nowrap",
  "font-sans m-0 border-0 appearance-none cursor-pointer",
  "transition-[background-color,border-color,color,transform] ease-out-quint duration-press",
  "disabled:bg-transparent disabled:text-(--od-tab-disabled) disabled:cursor-not-allowed",
  "data-[disabled]:bg-transparent data-[disabled]:text-(--od-tab-disabled) data-[disabled]:cursor-not-allowed",
  tabFocus,
);

const triggerSizes: Record<TabsSize, string> = {
  mini: "px-2 py-1 gap-1.5 text-step-12 leading-relaxed",
  sm: "h-ctl px-2.5 gap-1.5 text-step-12",
  small: "px-2 py-1 gap-1.5 text-step-14 leading-relaxed",
  md: "h-ctl-lg px-3 gap-1.5 text-step-14",
  large: "px-2.5 py-1 gap-1.5 text-step-16 leading-relaxed",
};

const slidingTriggerSizes: Record<TabsSize, string> = {
  mini: "h-7 px-2.5 py-1 gap-1.5 text-step-12",
  sm: "h-7 px-2.5 py-1 gap-1.5 text-step-12",
  small: "h-[30px] px-3 py-1 gap-1.5 text-step-14",
  md: "h-[30px] px-3 py-1 gap-1.5 text-step-14",
  large: "h-9 px-3.5 py-1 gap-1.5 text-step-16",
};

function isCapsuleLike(variant: TabsVariant): boolean {
  return variant === "capsule" || variant === "pill" || variant === "sliding";
}

function getListClasses(
  variant: TabsVariant,
  orientation: TabsOrientation,
  position: TabsPosition,
  scrollable: boolean,
): string {
  const isVertical = orientation === "vertical";
  const lineBorder =
    position === "bottom"
      ? "border-t border-(--od-border-subtle)"
      : position === "left"
        ? "border-r border-(--od-border-subtle)"
        : position === "right"
          ? "border-l border-(--od-border-subtle)"
          : "border-b border-(--od-border-subtle)";

  return cn(
    "relative inline-flex min-w-0 font-sans",
    isVertical ? "flex-col items-stretch" : "flex-row items-center",
    scrollable &&
      cn(
        "flex-1 overflow-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        isVertical ? "max-h-[200px]" : "w-full",
      ),
    !isVertical && !scrollable && (variant === "capsule" || variant === "pill") &&
      "w-fit max-w-full overflow-x-auto [scrollbar-width:none]",
    variant === "line" && cn("gap-1", lineBorder),
    variant === "text" && "gap-1",
    variant === "rounded" && "gap-1",
    isCapsuleLike(variant) &&
      (isVertical ? "gap-1 rounded-lg bg-hover p-1" : "gap-1 rounded-full bg-hover p-1"),
    variant === "card" &&
      (isVertical ? "gap-1 border-r border-border" : "gap-1 border-b border-border"),
  );
}

function getTriggerClasses(
  variant: TabsVariant,
  size: TabsSize,
  orientation: TabsOrientation,
  position: TabsPosition,
  hasIndicator: boolean,
  inEditableItem: boolean,
  draggable: boolean,
): string {
  const isVertical = orientation === "vertical";
  const dragClasses = draggable ? "cursor-grab touch-pan-y" : undefined;

  if (inEditableItem) {
    return cn(
      triggerBase,
      triggerSizes[size],
      "bg-transparent text-(--od-tab-idle) font-normal rounded-full py-0 pl-0 pr-1 h-auto",
      isVertical && "justify-start",
      "not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:text-text-0",
      "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
      "data-[active]:text-text-0 data-[active]:font-medium",
      dragClasses,
    );
  }

  if (variant === "sliding") {
    return cn(
      triggerBase,
      slidingTriggerSizes[size],
      "rounded-full bg-transparent text-(--od-tab-idle) font-normal",
      isVertical && "justify-start",
      "not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:text-text-0",
      "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
      "data-[active]:text-text-0 data-[active]:font-medium",
      dragClasses,
    );
  }

  if (variant === "capsule" || variant === "pill") {
    return cn(
      triggerBase,
      triggerSizes[size],
      "rounded-full bg-transparent text-(--od-tab-idle) font-normal",
      isVertical && "justify-start",
      "not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:text-text-0",
      "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
      "data-[active]:text-text-0 data-[active]:font-medium",
      !hasIndicator && "data-[active]:bg-bg-0",
      dragClasses,
    );
  }

  if (variant === "rounded") {
    return cn(
      triggerBase,
      triggerSizes[size],
      "rounded-full bg-transparent text-(--od-tab-idle) font-normal",
      isVertical && "justify-start",
      "not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:text-text-0",
      "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
      "data-[active]:text-text-0 data-[active]:font-medium",
      !hasIndicator && "data-[active]:bg-(--od-tab-selected-fill)",
      dragClasses,
    );
  }

  if (variant === "text") {
    return cn(
      triggerBase,
      triggerSizes[size],
      size === "md" && "text-step-13",
      "bg-transparent text-(--od-tab-idle) font-normal",
      isVertical && "justify-start",
      "not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:text-text-0",
      "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
      "data-[active]:text-text-0",
      size !== "md" && "data-[active]:font-medium",
      dragClasses,
    );
  }

  if (variant === "card") {
    return cn(
      triggerBase,
      triggerSizes[size],
      "bg-transparent text-(--od-tab-idle) font-normal border border-transparent",
      isVertical ? "justify-start rounded-l-md -mr-px" : "rounded-t-md -mb-px",
      "not-data-[disabled]:hover:bg-hover not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
      "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
      "data-[active]:bg-bg-0 data-[active]:text-text-0 data-[active]:font-medium data-[active]:border-border",
      isVertical ? "data-[active]:border-r-bg-0" : "data-[active]:border-b-bg-0",
      dragClasses,
    );
  }

  const lineActiveBorder =
    position === "bottom"
      ? cn("border-t-2 border-transparent -mt-px", !hasIndicator && "data-[active]:border-text-0")
      : position === "left"
        ? cn(
            "justify-start border-r-2 border-transparent -mr-px",
            !hasIndicator && "data-[active]:border-text-0",
          )
        : position === "right"
          ? cn(
              "justify-start border-l-2 border-transparent -ml-px",
              !hasIndicator && "data-[active]:border-text-0",
            )
          : cn("border-b-2 border-transparent -mb-px", !hasIndicator && "data-[active]:border-text-0");

  return cn(
    triggerBase,
    triggerSizes[size],
    "bg-transparent text-(--od-tab-idle) font-normal",
    lineActiveBorder,
    "not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:text-text-0",
    "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
    "data-[active]:text-text-0 data-[active]:font-medium",
    dragClasses,
  );
}

function getIndicatorClasses(
  variant: TabsVariant,
  orientation: TabsOrientation,
  position: TabsPosition,
  scrollable: boolean,
): string {
  const isVertical = orientation === "vertical";
  const base = cn(
    "pointer-events-none absolute",
    variant === "card" ? "z-20" : "z-0",
    "transition-[transform,width,height] ease-out-quint duration-hover",
  );

  if (variant === "sliding") {
    return cn(
      base,
      "top-0 left-0 rounded-full bg-bg-0 shadow-(--od-shadow-xs)",
      "translate-x-[var(--active-tab-left)] translate-y-[var(--active-tab-top)]",
      "w-[var(--active-tab-width)] h-[var(--active-tab-height)]",
    );
  }

  if (variant === "capsule" || variant === "pill") {
    return cn(
      base,
      "top-0 left-0 rounded-full bg-bg-0",
      "translate-x-[var(--active-tab-left)] translate-y-[var(--active-tab-top)]",
      "w-[var(--active-tab-width)] h-[var(--active-tab-height)]",
    );
  }

  if (variant === "rounded") {
    return cn(
      base,
      "top-0 left-0 rounded-full bg-(--od-tab-selected-fill)",
      "translate-x-[var(--active-tab-left)] translate-y-[var(--active-tab-top)]",
      "w-[var(--active-tab-width)] h-[var(--active-tab-height)]",
    );
  }

  if (variant === "text") {
    return cn(base, "hidden");
  }

  if (variant === "card") {
    return cn(
      base,
      "rounded-full bg-text-0",
      isVertical
        ? "left-0 top-0 w-0.5 translate-y-[var(--active-tab-top)] h-[var(--active-tab-height)]"
        : "top-0 left-0 h-0.5 translate-x-[var(--active-tab-left)] w-[var(--active-tab-width)]",
    );
  }

  if (position === "bottom") {
    return cn(
      base,
      "rounded-full bg-text-0 left-0 h-0.5 translate-x-[var(--active-tab-left)] w-[var(--active-tab-width)]",
      scrollable ? "top-0" : "-top-px",
    );
  }

  if (position === "right") {
    return cn(
      base,
      "rounded-full bg-text-0 top-0 w-0.5 translate-y-[var(--active-tab-top)] h-[var(--active-tab-height)]",
      scrollable ? "left-0" : "-left-px",
    );
  }

  return cn(
    base,
    "rounded-full bg-text-0",
    isVertical
      ? cn(
          "top-0 w-0.5 translate-y-[var(--active-tab-top)] h-[var(--active-tab-height)]",
          scrollable ? "right-0" : "-right-px",
        )
      : cn(
          "left-0 h-0.5 translate-x-[var(--active-tab-left)] w-[var(--active-tab-width)]",
          scrollable ? "bottom-0" : "-bottom-px",
        ),
  );
}

export interface TabsProps extends Omit<BaseTabs.Root.Props, "className" | "orientation"> {
  variant?: TabsVariant;
  size?: TabsSize;
  orientation?: TabsOrientation;
  /** Places the tab bar at the top (default), bottom, left, or right of the panel. */
  position?: TabsPosition;
  /** Keeps the tab bar sticky at the top of its scroll container. */
  sticky?: boolean;
  /** Enables horizontal/vertical overflow scrolling with arrow buttons and edge fade masks. */
  scrollable?: boolean;
  /** Enables dynamic add/remove buttons on the tab bar and individual tabs. */
  editable?: boolean;
  /** Callback fired when the `+` add-tab button is clicked. */
  onAdd?: () => void;
  /** Callback fired when a tab's `×` close button is clicked. */
  onRemove?: (value: string) => void;
  /** Accessible label for the `+` add-tab button. */
  addLabel?: string;
  /** Enables pointer drag and `Alt + Arrow` keyboard tab reordering. */
  draggable?: boolean;
  /** Callback fired with source and destination indices when tabs are reordered. */
  onReorder?: (fromIndex: number, toIndex: number) => void;
  className?: string;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(
  (
    {
      variant = "line",
      size = "md",
      orientation: orientationProp,
      position: positionProp,
      sticky = false,
      scrollable = false,
      editable = false,
      onAdd,
      onRemove,
      addLabel = "Add tab",
      draggable = false,
      onReorder,
      className,
      ...props
    },
    ref,
  ) => {
    const resolvedPosition: TabsPosition =
      positionProp ?? (orientationProp === "vertical" ? "left" : "top");
    const resolvedOrientation: TabsOrientation =
      resolvedPosition === "left" || resolvedPosition === "right" ? "vertical" : "horizontal";

    const contextValue = useMemo<TabsContextValue>(
      () => ({
        variant,
        size,
        orientation: resolvedOrientation,
        position: resolvedPosition,
        sticky,
        scrollable,
        editable,
        onAdd,
        onRemove,
        addLabel,
        draggable,
        onReorder,
      }),
      [
        variant,
        size,
        resolvedOrientation,
        resolvedPosition,
        sticky,
        scrollable,
        editable,
        onAdd,
        onRemove,
        addLabel,
        draggable,
        onReorder,
      ],
    );

    const layoutClasses =
      resolvedPosition === "bottom"
        ? "flex-col-reverse gap-5"
        : resolvedPosition === "left"
          ? "flex-row items-start gap-4"
          : resolvedPosition === "right"
            ? "flex-row-reverse items-start gap-4"
            : "flex-col gap-3";

    return (
      <TabsContext.Provider value={contextValue}>
        <BaseTabs.Root
          ref={ref}
          orientation={resolvedOrientation}
          className={cn("flex min-w-0 font-sans", layoutClasses, className)}
          data-variant={variant}
          data-size={size}
          data-position={resolvedPosition}
          data-sticky={sticky ? "" : undefined}
          data-scrollable={scrollable ? "" : undefined}
          data-editable={editable ? "" : undefined}
          data-draggable={draggable ? "" : undefined}
          data-slot="tabs"
          {...props}
          data-odui-component="tabs"
        />
      </TabsContext.Provider>
    );
  },
);
Tabs.displayName = "Tabs";

export interface TabsListProps extends Omit<BaseTabs.List.Props, "className"> {
  variant?: TabsVariant;
  size?: TabsSize;
  /** Keeps this tab bar sticky at the top of its scroll container. */
  sticky?: boolean;
  /** Enables scrollable overflow arrow controls and edge blur fade masks. */
  scrollable?: boolean;
  /** Alignment strategy when scrolling the active tab into view. */
  scrollAlign?: TabsScrollAlign;
  /** Enables add/remove controls on this tab bar. */
  editable?: boolean;
  /** Callback fired when the `+` add button is clicked. */
  onAdd?: () => void;
  /** Callback fired when a tab close button is clicked. */
  onRemove?: (value: string) => void;
  /** Accessible label for the `+` add button. */
  addLabel?: string;
  /** Enables pointer drag and `Alt + Arrow` keyboard reordering. */
  draggable?: boolean;
  /** Callback fired with `(fromIndex, toIndex)` when a tab is reordered. */
  onReorder?: (fromIndex: number, toIndex: number) => void;
  /** Optional trailing extra action rendered at the end of the tab header. */
  extra?: ReactNode;
  className?: string;
}

interface DragState {
  pointerId: number;
  tab: HTMLElement;
  item: HTMLElement;
  items: HTMLElement[];
  slots: DOMRect[];
  from: number;
  to: number;
  start: number;
  vertical: boolean;
  moving: boolean;
}

export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(
  (
    {
      variant: variantProp,
      size: sizeProp,
      sticky: stickyProp,
      scrollable: scrollableProp,
      scrollAlign = "auto",
      editable: editableProp,
      onAdd: onAddProp,
      onRemove: onRemoveProp,
      addLabel: addLabelProp,
      draggable: draggableProp,
      onReorder: onReorderProp,
      extra,
      className,
      children,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture,
      onClickCapture,
      onKeyDownCapture,
      ...props
    },
    ref,
  ) => {
    const parent = useContext(TabsContext);
    const variant = variantProp ?? parent.variant;
    const size = sizeProp ?? parent.size;
    const orientation = parent.orientation;
    const position = parent.position;
    const sticky = stickyProp ?? parent.sticky;
    const scrollable = scrollableProp ?? parent.scrollable;
    const editable = editableProp ?? parent.editable;
    const onAdd = onAddProp ?? parent.onAdd;
    const onRemove = onRemoveProp ?? parent.onRemove;
    const addLabel = addLabelProp ?? parent.addLabel;
    const draggable = draggableProp ?? parent.draggable;
    const onReorder = onReorderProp ?? parent.onReorder;
    const isVertical = orientation === "vertical";

    const listElRef = useRef<HTMLDivElement | null>(null);
    const dragRef = useRef<DragState | null>(null);
    const suppressClickRef = useRef<HTMLElement | null>(null);

    const [overflowStart, setOverflowStart] = useState(false);
    const [overflowEnd, setOverflowEnd] = useState(false);

    const setMergedRef = useCallback(
      (node: HTMLDivElement | null) => {
        listElRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    const hasDirectIndicator = Children.toArray(children).some(
      (child) => isValidElement(child) && child.type === TabsIndicator,
    );
    const autoSlidingIndicator = variant === "sliding" && !hasDirectIndicator && !editable;

    const [registeredCount, setRegisteredCount] = useState(0);
    const registerIndicator = useCallback(() => {
      setRegisteredCount((count) => count + 1);
      return () => setRegisteredCount((count) => Math.max(0, count - 1));
    }, []);

    const updateOverflow = useCallback(() => {
      const list = listElRef.current;
      if (!list || !scrollable) {
        setOverflowStart(false);
        setOverflowEnd(false);
        return;
      }
      const pos = isVertical ? list.scrollTop : list.scrollLeft;
      const max = isVertical
        ? list.scrollHeight - list.clientHeight
        : list.scrollWidth - list.clientWidth;
      setOverflowStart(pos > 1);
      setOverflowEnd(max > 1 && pos < max - 1);
    }, [isVertical, scrollable]);

    useEffect(() => {
      if (!scrollable) return;
      const list = listElRef.current;
      if (!list) return;
      updateOverflow();
      const handleScroll = () => updateOverflow();
      list.addEventListener("scroll", handleScroll, { passive: true });
      let observer: ResizeObserver | undefined;
      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(() => updateOverflow());
        observer.observe(list);
      }
      return () => {
        list.removeEventListener("scroll", handleScroll);
        observer?.disconnect();
      };
    }, [scrollable, updateOverflow]);

    useEffect(() => {
      if (scrollable) {
        updateOverflow();
      }
    }, [scrollable, updateOverflow, children]);

    const scrollByStep = (direction: -1 | 1) => {
      const list = listElRef.current;
      if (!list) return;
      const delta = direction * (isVertical ? 120 : 200);
      if (typeof list.scrollBy === "function") {
        list.scrollBy(isVertical ? { top: delta, behavior: "smooth" } : { left: delta, behavior: "smooth" });
      } else if (isVertical) {
        list.scrollTop += delta;
      } else {
        list.scrollLeft += delta;
      }
      updateOverflow();
    };

    const alignTabIntoView = (tab: HTMLElement) => {
      const list = listElRef.current;
      if (!list || !scrollable) return;
      const item = tab.closest<HTMLElement>('[data-slot="tabs-item"]') ?? tab;
      const start = isVertical ? item.offsetTop : item.offsetLeft;
      const itemSize = isVertical ? item.offsetHeight : item.offsetWidth;
      const viewport = isVertical ? list.clientHeight : list.clientWidth;
      const current = isVertical ? list.scrollTop : list.scrollLeft;
      const next =
        scrollAlign === "start"
          ? start
          : scrollAlign === "end"
            ? start + itemSize - viewport
            : scrollAlign === "center"
              ? start + (itemSize - viewport) / 2
              : start < current
                ? start
                : start + itemSize > current + viewport
                  ? start + itemSize - viewport
                  : current;
      if (typeof list.scrollTo === "function") {
        list.scrollTo(isVertical ? { top: next } : { left: next });
      } else if (isVertical) {
        list.scrollTop = next;
      } else {
        list.scrollLeft = next;
      }
      updateOverflow();
    };

    const getOwnedItems = (list: HTMLElement): HTMLElement[] => {
      const directItems = [...list.children].filter(
        (child): child is HTMLElement =>
          child instanceof HTMLElement &&
          (child.getAttribute("data-slot") === "tabs-item" || child.getAttribute("role") === "tab"),
      );
      return directItems;
    };

    const handlePointerDown: NonNullable<TabsListProps["onPointerDown"]> = (event) => {
      onPointerDown?.(event);
      if (!draggable || dragRef.current || event.button !== 0 || event.isPrimary === false) return;
      suppressClickRef.current = null;
      const list = listElRef.current;
      if (!list) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      const tab = target?.closest<HTMLElement>('[role="tab"]');
      if (!tab || tab.closest('[data-slot="tabs-list"]') !== list) return;
      const item = tab.closest<HTMLElement>('[data-slot="tabs-item"]') ?? tab;
      const items = getOwnedItems(list);
      const from = items.indexOf(item);
      if (from < 0) return;
      const slots = items.map((el) => el.getBoundingClientRect());
      try {
        tab.setPointerCapture?.(event.pointerId);
      } catch {
        // Ignore capture failures in synthetic pointer events.
      }
      dragRef.current = {
        pointerId: event.pointerId,
        tab,
        item,
        items,
        slots,
        from,
        to: from,
        start: isVertical ? event.clientY : event.clientX,
        vertical: isVertical,
        moving: false,
      };
    };

    const handlePointerMove: NonNullable<TabsListProps["onPointerMove"]> = (event) => {
      onPointerMove?.(event);
      const drag = dragRef.current;
      const list = listElRef.current;
      if (!drag || !list || drag.pointerId !== event.pointerId) return;
      const currentPos = drag.vertical ? event.clientY : event.clientX;
      const delta = currentPos - drag.start;
      if (!drag.moving) {
        if (Math.abs(delta) < 4) return;
        drag.moving = true;
        list.setAttribute("data-sorting", "");
        drag.item.setAttribute("data-moving", "");
      }
      const { item, items, slots, from, vertical } = drag;
      const firstStart = vertical ? slots[0].top : slots[0].left;
      const lastEnd = vertical ? slots[slots.length - 1].bottom : slots[slots.length - 1].right;
      const fromStart = vertical ? slots[from].top : slots[from].left;
      const fromSize = vertical ? slots[from].height : slots[from].width;
      const clampedStart = Math.max(firstStart, Math.min(lastEnd - fromSize, fromStart + delta));
      const offset = clampedStart - fromStart;
      item.style.transform = vertical ? `translateY(${offset}px)` : `translateX(${offset}px)`;

      const center = clampedStart + fromSize / 2;
      let to = from;
      while (to > 0 && center < (vertical ? slots[to].top : slots[to].left)) to -= 1;
      while (to < items.length - 1 && center > (vertical ? slots[to].bottom : slots[to].right)) to += 1;
      if (to === drag.to) return;
      drag.to = to;

      const gap =
        slots.length > 1
          ? (vertical ? slots[1].top - slots[0].bottom : slots[1].left - slots[0].right)
          : 0;
      const stride = fromSize + Math.max(0, gap);
      items.forEach((el, index) => {
        if (index === from) return;
        const shift = index > from && index <= to ? -stride : index < from && index >= to ? stride : 0;
        el.style.transform = vertical ? `translateY(${shift}px)` : `translateX(${shift}px)`;
      });
    };

    const finishDrag = (pointerId: number, commit: boolean) => {
      const drag = dragRef.current;
      const list = listElRef.current;
      if (!drag || !list || drag.pointerId !== pointerId) return;
      const { tab, item, items, moving, from, to } = drag;
      dragRef.current = null;
      if (!moving) return;
      suppressClickRef.current = tab;
      list.removeAttribute("data-sorting");
      item.removeAttribute("data-moving");
      items.forEach((el) => el.style.removeProperty("transform"));
      if (commit && from !== to) {
        onReorder?.(from, to);
        tab.focus({ preventScroll: true });
      }
    };

    const handlePointerUp: NonNullable<TabsListProps["onPointerUp"]> = (event) => {
      onPointerUp?.(event);
      finishDrag(event.pointerId, true);
    };

    const handlePointerCancel: NonNullable<TabsListProps["onPointerCancel"]> = (event) => {
      onPointerCancel?.(event);
      finishDrag(event.pointerId, false);
    };

    const handleLostPointerCapture: NonNullable<TabsListProps["onLostPointerCapture"]> = (event) => {
      onLostPointerCapture?.(event);
      finishDrag(event.pointerId, false);
    };

    const handleClickCapture: NonNullable<TabsListProps["onClickCapture"]> = (event) => {
      onClickCapture?.(event);
      if (
        event.detail &&
        suppressClickRef.current &&
        event.target instanceof Node &&
        suppressClickRef.current.contains(event.target)
      ) {
        event.preventDefault();
        event.stopPropagation();
      }
      suppressClickRef.current = null;
      if (scrollable && event.target instanceof HTMLElement) {
        const tab = event.target.closest<HTMLElement>('[role="tab"]');
        if (tab && tab.closest('[data-slot="tabs-list"]') === listElRef.current) {
          alignTabIntoView(tab);
        }
      }
    };

    const handleKeyDownCapture: NonNullable<TabsListProps["onKeyDownCapture"]> = (event) => {
      onKeyDownCapture?.(event);
      if (!draggable || !event.altKey) return;
      const prevKey = isVertical ? "ArrowUp" : "ArrowLeft";
      const nextKey = isVertical ? "ArrowDown" : "ArrowRight";
      if (event.key !== prevKey && event.key !== nextKey) return;
      const list = listElRef.current;
      if (!list || !(event.target instanceof HTMLElement)) return;
      const tab = event.target.closest<HTMLElement>('[role="tab"]');
      if (
        !tab ||
        tab.closest('[data-slot="tabs-list"]') !== list ||
        tab.hasAttribute("disabled") ||
        tab.getAttribute("aria-disabled") === "true"
      ) {
        return;
      }
      const item = tab.closest<HTMLElement>('[data-slot="tabs-item"]') ?? tab;
      const items = getOwnedItems(list);
      const from = items.indexOf(item);
      if (from < 0) return;
      const to = event.key === prevKey ? from - 1 : from + 1;
      if (to < 0 || to >= items.length) return;
      event.preventDefault();
      event.stopPropagation();
      onReorder?.(from, to);
    };

    const tabsContextValue = useMemo<TabsContextValue>(
      () => ({
        variant,
        size,
        orientation,
        position,
        sticky,
        scrollable,
        editable,
        onAdd,
        onRemove,
        addLabel,
        draggable,
        onReorder,
      }),
      [
        variant,
        size,
        orientation,
        position,
        sticky,
        scrollable,
        editable,
        onAdd,
        onRemove,
        addLabel,
        draggable,
        onReorder,
      ],
    );

    const listContextValue = useMemo<TabsListContextValue>(
      () => ({
        hasIndicator: hasDirectIndicator || autoSlidingIndicator || registeredCount > 0,
        registerIndicator,
      }),
      [hasDirectIndicator, autoSlidingIndicator, registeredCount, registerIndicator],
    );

    const hasHeaderWrapper = scrollable || editable || extra !== undefined;

    const listElement = (
      <BaseTabs.List
        ref={setMergedRef}
        onPointerDown={draggable ? handlePointerDown : onPointerDown}
        onPointerMove={draggable ? handlePointerMove : onPointerMove}
        onPointerUp={draggable ? handlePointerUp : onPointerUp}
        onPointerCancel={draggable ? handlePointerCancel : onPointerCancel}
        onLostPointerCapture={draggable ? handleLostPointerCapture : onLostPointerCapture}
        onClickCapture={draggable || scrollable ? handleClickCapture : onClickCapture}
        onKeyDownCapture={draggable ? handleKeyDownCapture : onKeyDownCapture}
        className={cn(
          getListClasses(variant, orientation, position, scrollable),
          !hasHeaderWrapper && sticky && "sticky top-0 z-20 bg-bg-0",
          className,
        )}
        data-variant={variant}
        data-size={size}
        data-position={position}
        data-sticky={!hasHeaderWrapper && sticky ? "" : undefined}
        data-scrollable={scrollable ? "" : undefined}
        data-overflow-start={scrollable && overflowStart ? "" : undefined}
        data-overflow-end={scrollable && overflowEnd ? "" : undefined}
        data-editable={editable ? "" : undefined}
        data-draggable={draggable ? "" : undefined}
        data-slot="tabs-list"
        {...props}
      >
        {children}
        {autoSlidingIndicator ? <TabsIndicator /> : null}
      </BaseTabs.List>
    );

    if (!hasHeaderWrapper) {
      return (
        <TabsContext.Provider value={tabsContextValue}>
          <TabsListContext.Provider value={listContextValue}>{listElement}</TabsListContext.Provider>
        </TabsContext.Provider>
      );
    }

    const headerButtonClasses = cn(
      "inline-flex size-7 shrink-0 items-center justify-center rounded-full border-0 p-0",
      "bg-hover text-text-0 font-sans text-step-14 font-medium cursor-pointer",
      "transition-colors ease-out-quint duration-press",
      "enabled:hover:bg-(--od-border)",
      "disabled:opacity-40 disabled:cursor-not-allowed",
      actionButtonFocus,
    );

    return (
      <TabsContext.Provider value={tabsContextValue}>
        <TabsListContext.Provider value={listContextValue}>
          <div
            data-slot="tabs-header"
            data-position={position}
            data-sticky={sticky ? "" : undefined}
            data-scrollable={scrollable ? "" : undefined}
            data-overflow-start={scrollable && overflowStart ? "" : undefined}
            data-overflow-end={scrollable && overflowEnd ? "" : undefined}
            className={cn(
              "relative flex min-w-0 items-center gap-2",
              isVertical ? "flex-col items-stretch" : "flex-row w-full",
              sticky && "sticky top-0 z-20 bg-bg-0",
            )}
          >
            {scrollable ? (
              <button
                type="button"
                aria-label="Scroll tabs backward"
                data-slot="tabs-scroll-prev"
                disabled={!overflowStart}
                onClick={() => scrollByStep(-1)}
                className={cn(headerButtonClasses, isVertical && "self-center")}
              >
                <ChevronLeftIcon className={isVertical ? "rotate-90" : undefined} />
              </button>
            ) : null}

            {scrollable ? (
              <div className="relative flex min-w-0 flex-1 overflow-hidden">
                <span
                  aria-hidden="true"
                  data-slot="tabs-fade-start"
                  className={cn(
                    "pointer-events-none absolute z-10 backdrop-blur-[2px] transition-opacity duration-press",
                    isVertical
                      ? "inset-x-0 top-0 h-6 bg-linear-to-b from-bg-0/80 to-transparent"
                      : "inset-y-0 left-0 w-6 bg-linear-to-r from-bg-0/80 to-transparent",
                    overflowStart ? "opacity-100" : "opacity-0",
                  )}
                />
                {listElement}
                <span
                  aria-hidden="true"
                  data-slot="tabs-fade-end"
                  className={cn(
                    "pointer-events-none absolute z-10 backdrop-blur-[2px] transition-opacity duration-press",
                    isVertical
                      ? "inset-x-0 bottom-0 h-6 bg-linear-to-t from-bg-0/80 to-transparent"
                      : "inset-y-0 right-0 w-6 bg-linear-to-l from-bg-0/80 to-transparent",
                    overflowEnd ? "opacity-100" : "opacity-0",
                  )}
                />
              </div>
            ) : (
              listElement
            )}

            {scrollable ? (
              <button
                type="button"
                aria-label="Scroll tabs forward"
                data-slot="tabs-scroll-next"
                disabled={!overflowEnd}
                onClick={() => scrollByStep(1)}
                className={cn(headerButtonClasses, isVertical && "self-center")}
              >
                <ChevronRightIcon className={isVertical ? "rotate-90" : undefined} />
              </button>
            ) : null}

            {editable ? (
              <button
                type="button"
                aria-label={addLabel}
                data-slot="tabs-add"
                onClick={onAdd}
                className={headerButtonClasses}
              >
                +
              </button>
            ) : null}

            {extra}
          </div>
        </TabsListContext.Provider>
      </TabsContext.Provider>
    );
  },
);
TabsList.displayName = "TabsList";

export interface TabsTriggerProps extends Omit<BaseTabs.Tab.Props, "className"> {
  icon?: ReactNode;
  /** Controls whether this tab shows a `×` close button (defaults to parent `editable`). */
  removable?: boolean;
  /** Accessible label for the per-tab close button. */
  removeLabel?: string;
  className?: string;
  "data-preview-state"?: PreviewState;
}

export const TabsTrigger = forwardRef<HTMLElement, TabsTriggerProps>(
  ({ icon, removable: removableProp, removeLabel, children, className, value, ...props }, ref) => {
    const { variant, size, orientation, position, editable, onRemove, draggable } =
      useContext(TabsContext);
    const { hasIndicator } = useContext(TabsListContext);
    const isRemovable = removableProp ?? editable;
    const needsItemWrapper = isRemovable || draggable;

    const tabButton = (
      <BaseTabs.Tab
        ref={ref}
        value={value}
        className={cn(
          getTriggerClasses(variant, size, orientation, position, hasIndicator, isRemovable, draggable),
          className,
        )}
        data-variant={variant}
        data-size={size}
        data-slot="tabs-trigger"
        {...props}
      >
        {icon ? (
          <span
            className="inline-flex shrink-0 items-center justify-center [&>svg]:size-4"
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
        {children}
      </BaseTabs.Tab>
    );

    if (!needsItemWrapper) {
      return tabButton;
    }

    return (
      <span
        role="presentation"
        data-slot="tabs-item"
        className={cn(
          "relative inline-flex shrink-0 items-center",
          isRemovable &&
            cn(
              "gap-0.5 rounded-full px-2 py-1 bg-transparent",
              !hasIndicator && "has-[[data-active]]:bg-(--od-tab-selected-fill)",
            ),
          draggable && "data-[moving]:z-20 data-[moving]:rounded-full data-[moving]:bg-hover",
        )}
      >
        {tabButton}
        {isRemovable ? (
          <button
            type="button"
            aria-label={removeLabel ?? `Close ${String(value)}`}
            data-slot="tabs-remove"
            onClick={(event) => {
              event.stopPropagation();
              onRemove?.(String(value));
            }}
            className={cn(
              "inline-flex size-5 shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0",
              "text-step-14 leading-none text-(--od-tab-idle) cursor-pointer",
              "transition-colors ease-out-quint duration-press",
              "hover:bg-(--od-border) hover:text-text-0",
              actionButtonFocus,
            )}
          >
            ×
          </button>
        ) : null}
      </span>
    );
  },
);
TabsTrigger.displayName = "TabsTrigger";

export interface TabsPanelProps extends Omit<BaseTabs.Panel.Props, "className"> {
  className?: string;
}

export const TabsPanel = forwardRef<HTMLDivElement, TabsPanelProps>(
  ({ className, ...props }, ref) => {
    return (
      <BaseTabs.Panel
        ref={ref}
        className={cn(
          "min-w-0 flex-1 text-step-14 text-text-1 data-[hidden]:hidden",
          "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          className,
        )}
        data-slot="tabs-panel"
        {...props}
      />
    );
  },
);
TabsPanel.displayName = "TabsPanel";

export interface TabsIndicatorProps extends Omit<BaseTabs.Indicator.Props, "className"> {
  className?: string;
}

export const TabsIndicator = forwardRef<HTMLSpanElement, TabsIndicatorProps>(
  ({ className, ...props }, ref) => {
    const { variant, orientation, position, scrollable } = useContext(TabsContext);
    const { registerIndicator } = useContext(TabsListContext);

    useEffect(() => registerIndicator(), [registerIndicator]);

    return (
      <BaseTabs.Indicator
        ref={ref}
        className={cn(getIndicatorClasses(variant, orientation, position, scrollable), className)}
        data-variant={variant}
        data-slot="tabs-indicator"
        {...props}
      />
    );
  },
);
TabsIndicator.displayName = "TabsIndicator";

export { TabsTrigger as Tab, TabsPanel as TabPanel };
