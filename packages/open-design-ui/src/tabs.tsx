/**
 * Tabs — accessible tabbed navigation built on Base UI Tabs and wearing
 * Open Design UI's semantic tokens.
 *
 * Supports three visual variants (`line`, `pill`, `card`), two sizes (`sm`,
 * `md`), horizontal and vertical orientations, optional leading icons, and an
 * animated `TabsIndicator` synced to Base UI's measured tab geometry.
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
  useState,
  type ReactNode,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export type TabsVariant = "line" | "pill" | "card";
export type TabsSize = "sm" | "md";
export type TabsOrientation = "horizontal" | "vertical";

interface TabsContextValue {
  variant: TabsVariant;
  size: TabsSize;
  orientation: TabsOrientation;
}

const TabsContext = createContext<TabsContextValue>({
  variant: "line",
  size: "md",
  orientation: "horizontal",
});

interface TabsListContextValue {
  hasIndicator: boolean;
  registerIndicator: () => () => void;
}

const TabsListContext = createContext<TabsListContextValue>({
  hasIndicator: false,
  registerIndicator: () => () => {},
});

const tabFocus = cn(
  "outline-hidden",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-1 data-[preview-state=focus]:outline-accent",
);

const triggerBase = cn(
  "relative z-10 inline-flex shrink-0 items-center justify-center select-none whitespace-nowrap",
  "font-sans m-0 appearance-none cursor-pointer",
  "transition-[background-color,border-color,color,transform] ease-out-quint duration-press",
  "disabled:opacity-40 disabled:cursor-not-allowed",
  "data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed",
  tabFocus,
);

const triggerSizes: Record<TabsSize, string> = {
  sm: "h-ctl px-2.5 gap-1.5 text-step-12",
  md: "h-ctl-lg px-3 gap-1.5 text-step-14",
};

function getListClasses(variant: TabsVariant, orientation: TabsOrientation): string {
  const isVertical = orientation === "vertical";
  return cn(
    "relative inline-flex min-w-0 font-sans",
    isVertical ? "flex-col items-stretch" : "flex-row items-center",
    variant === "line" && (isVertical ? "gap-1 border-r border-border" : "gap-1 border-b border-border"),
    variant === "pill" && (isVertical ? "gap-1 rounded-lg bg-hover p-1" : "gap-1 rounded-full bg-hover p-1"),
    variant === "card" && (isVertical ? "gap-1 border-r border-border" : "gap-1 border-b border-border"),
  );
}

function getTriggerClasses(
  variant: TabsVariant,
  size: TabsSize,
  orientation: TabsOrientation,
  hasIndicator: boolean,
): string {
  const isVertical = orientation === "vertical";

  if (variant === "pill") {
    return cn(
      triggerBase,
      triggerSizes[size],
      "rounded-full bg-transparent text-text-2 font-normal",
      isVertical && "justify-start",
      "not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:text-text-0",
      "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
      "data-[active]:text-text-0 data-[active]:font-medium",
      !hasIndicator && "data-[active]:bg-bg-0",
    );
  }

  if (variant === "card") {
    return cn(
      triggerBase,
      triggerSizes[size],
      "bg-transparent text-text-2 font-normal border border-transparent",
      isVertical ? "justify-start rounded-l-md -mr-px" : "rounded-t-md -mb-px",
      "not-data-[disabled]:hover:bg-hover not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
      "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
      "data-[active]:bg-bg-0 data-[active]:text-text-0 data-[active]:font-medium data-[active]:border-border",
      isVertical ? "data-[active]:border-r-bg-0" : "data-[active]:border-b-bg-0",
    );
  }

  return cn(
    triggerBase,
    triggerSizes[size],
    "bg-transparent text-text-2 font-normal",
    isVertical
      ? cn(
          "justify-start border-r-2 border-transparent -mr-px",
          !hasIndicator && "data-[active]:border-text-0",
        )
      : cn(
          "border-b-2 border-transparent -mb-px",
          !hasIndicator && "data-[active]:border-text-0",
        ),
    "not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:text-text-0",
    "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
    "data-[active]:text-text-0 data-[active]:font-medium",
  );
}

function getIndicatorClasses(variant: TabsVariant, orientation: TabsOrientation): string {
  const isVertical = orientation === "vertical";
  const base = cn(
    "pointer-events-none absolute",
    variant === "card" ? "z-20" : "z-0",
    "transition-[transform,width,height] ease-out-quint duration-hover",
  );

  if (variant === "pill") {
    return cn(
      base,
      "top-0 left-0 rounded-full bg-bg-0",
      "translate-x-[var(--active-tab-left)] translate-y-[var(--active-tab-top)]",
      "w-[var(--active-tab-width)] h-[var(--active-tab-height)]",
    );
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

  return cn(
    base,
    "rounded-full bg-text-0",
    isVertical
      ? "-right-px top-0 w-0.5 translate-y-[var(--active-tab-top)] h-[var(--active-tab-height)]"
      : "-bottom-px left-0 h-0.5 translate-x-[var(--active-tab-left)] w-[var(--active-tab-width)]",
  );
}

export interface TabsProps extends Omit<BaseTabs.Root.Props, "className" | "orientation"> {
  variant?: TabsVariant;
  size?: TabsSize;
  orientation?: TabsOrientation;
  className?: string;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(
  ({ variant = "line", size = "md", orientation = "horizontal", className, ...props }, ref) => {
    const contextValue = useMemo<TabsContextValue>(
      () => ({ variant, size, orientation }),
      [variant, size, orientation],
    );

    return (
      <TabsContext.Provider value={contextValue}>
        <BaseTabs.Root
          ref={ref}
          orientation={orientation}
          className={cn(
            "flex min-w-0 font-sans",
            orientation === "vertical" ? "flex-row items-start gap-4" : "flex-col gap-3",
            className,
          )}
          data-variant={variant}
          data-size={size}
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
  className?: string;
}

export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(
  ({ variant: variantProp, size: sizeProp, className, children, ...props }, ref) => {
    const parent = useContext(TabsContext);
    const variant = variantProp ?? parent.variant;
    const size = sizeProp ?? parent.size;
    const orientation = parent.orientation;

    const hasDirectIndicator = Children.toArray(children).some(
      (child) => isValidElement(child) && child.type === TabsIndicator,
    );
    const [registeredCount, setRegisteredCount] = useState(0);
    const registerIndicator = useCallback(() => {
      setRegisteredCount((count) => count + 1);
      return () => setRegisteredCount((count) => Math.max(0, count - 1));
    }, []);

    const tabsContextValue = useMemo<TabsContextValue>(
      () => ({ variant, size, orientation }),
      [variant, size, orientation],
    );
    const listContextValue = useMemo<TabsListContextValue>(
      () => ({
        hasIndicator: hasDirectIndicator || registeredCount > 0,
        registerIndicator,
      }),
      [hasDirectIndicator, registeredCount, registerIndicator],
    );

    return (
      <TabsContext.Provider value={tabsContextValue}>
        <TabsListContext.Provider value={listContextValue}>
          <BaseTabs.List
            ref={ref}
            className={cn(getListClasses(variant, orientation), className)}
            data-variant={variant}
            data-size={size}
            data-slot="tabs-list"
            {...props}
          >
            {children}
          </BaseTabs.List>
        </TabsListContext.Provider>
      </TabsContext.Provider>
    );
  },
);
TabsList.displayName = "TabsList";

export interface TabsTriggerProps extends Omit<BaseTabs.Tab.Props, "className"> {
  icon?: ReactNode;
  className?: string;
  "data-preview-state"?: PreviewState;
}

export const TabsTrigger = forwardRef<HTMLElement, TabsTriggerProps>(
  ({ icon, children, className, ...props }, ref) => {
    const { variant, size, orientation } = useContext(TabsContext);
    const { hasIndicator } = useContext(TabsListContext);

    return (
      <BaseTabs.Tab
        ref={ref}
        className={cn(getTriggerClasses(variant, size, orientation, hasIndicator), className)}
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
          "outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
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
    const { variant, orientation } = useContext(TabsContext);
    const { registerIndicator } = useContext(TabsListContext);

    useEffect(() => registerIndicator(), [registerIndicator]);

    return (
      <BaseTabs.Indicator
        ref={ref}
        className={cn(getIndicatorClasses(variant, orientation), className)}
        data-variant={variant}
        data-slot="tabs-indicator"
        {...props}
      />
    );
  },
);
TabsIndicator.displayName = "TabsIndicator";

export { TabsTrigger as Tab, TabsPanel as TabPanel };
