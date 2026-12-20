/**
 * Menu — primary application navigation for horizontal top bars and vertical
 * sidebars, wearing Open Design UI's semantic tokens.
 *
 * Supports four visual variants (`minimal` default matching v33 `.top-menu`,
 * plus opt-in `pill`, `line`, and `subtle`), two density sizes (`sm`, `md`),
 * optional leading icons and trailing badges, labeled groups, collapsible
 * sub-navigation (`MenuSub` / `MenuSubTrigger`), compact collapsed vertical
 * sidebars, and full arrow-key navigation.
 *
 * Every interactive state (`hover`, `active`, `focus-visible`) on `MenuItem`
 * and `MenuSubTrigger` is paired 1:1 with `data-[preview-state=hover|active|focus]`.
 */

import {
  Children,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type LiHTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export type MenuMode = "horizontal" | "vertical";
export type MenuVariant = "minimal" | "pill" | "line" | "subtle";
export type MenuSize = "sm" | "md";

interface IndicatorMetrics {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface MenuContextValue {
  mode: MenuMode;
  variant: MenuVariant;
  size: MenuSize;
  collapsed: boolean;
  activeValue: string | undefined;
  selectValue: (value: string) => void;
  hasLiveIndicator: boolean;
  inPopup?: boolean;
  depth: number;
}

const MenuContext = createContext<MenuContextValue>({
  mode: "horizontal",
  variant: "minimal",
  size: "md",
  collapsed: false,
  activeValue: undefined,
  selectValue: () => {},
  hasLiveIndicator: false,
  depth: 0,
});

interface MenuSubContextValue {
  open: boolean;
  expanded: boolean;
  disabled: boolean;
  controlsId: string;
  toggle: () => void;
  setOpen: (next: boolean) => void;
}

const MenuSubContext = createContext<MenuSubContextValue | null>(null);

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const menuFocus = cn(
  "outline-hidden",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-1 data-[preview-state=focus]:outline-ring",
);

const menuControlBase = cn(
  "relative z-10 inline-flex shrink-0 items-center select-none whitespace-nowrap no-underline",
  "font-sans m-0 border-0 appearance-none cursor-pointer",
  "transition-[background-color,border-color,color,transform,scale] ease-out-quint duration-press",
  "data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed",
  menuFocus,
);

const menuItemSizes: Record<MenuSize, string> = {
  sm: "h-ctl px-2.5 gap-1.5 text-step-12 leading-normal",
  md: "h-ctl-lg px-3 gap-2 text-step-14 leading-normal",
};

const menuMinimalHorizontalSizes: Record<MenuSize, string> = {
  sm: "py-2 px-0 gap-1.5 text-step-12 leading-normal",
  md: "py-2.5 px-0 gap-2 text-step-13 leading-normal",
};

const menuCollapsedItemSizes: Record<MenuSize, string> = {
  sm: "size-ctl px-0 justify-center text-step-12 leading-normal",
  md: "size-ctl-lg px-0 justify-center text-step-14 leading-normal",
};

function hasMenuSubChild(nodes: ReactNode): boolean {
  let found = false;
  Children.forEach(nodes, (child) => {
    if (found || !isValidElement(child)) return;
    if (child.type === MenuSub) {
      found = true;
      return;
    }
    const childProps = child.props as { children?: ReactNode };
    if (childProps?.children !== undefined && hasMenuSubChild(childProps.children)) {
      found = true;
    }
  });
  return found;
}

function getListClasses(
  mode: MenuMode,
  variant: MenuVariant,
  collapsed: boolean,
  hasSubmenu: boolean,
): string {
  const isVertical = mode === "vertical";
  if (isVertical) {
    return cn(
      "relative m-0 p-0 list-none flex flex-col min-w-0 font-sans",
      collapsed ? "items-center gap-1" : "items-stretch gap-0.5",
      variant === "line" && !collapsed && "border-l border-outline-border",
    );
  }

  if (variant === "minimal") {
    return cn(
      "relative m-0 p-0 list-none flex flex-row items-stretch min-w-0 font-sans gap-6 sm:gap-8",
      hasSubmenu ? "flex-wrap" : "overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
    );
  }

  return cn(
    "relative m-0 p-0 list-none inline-flex flex-row items-center min-w-0 font-sans",
    variant === "pill" && "gap-1 rounded-full bg-hover p-0.5",
    variant === "line" && "gap-1 border-b border-outline-border",
    variant === "subtle" && "gap-1",
  );
}

function getItemClasses(
  mode: MenuMode,
  variant: MenuVariant,
  size: MenuSize,
  collapsed: boolean,
  hasLiveIndicator: boolean,
  depth: number,
): string {
  const isVertical = mode === "vertical";
  const isCollapsedVertical = isVertical && collapsed;
  const sizeClass = isCollapsedVertical ? menuCollapsedItemSizes[size] : menuItemSizes[size];
  const layoutClass = isVertical && !collapsed ? "w-full justify-start" : "justify-center";
  const indentClass = isVertical && !collapsed && depth > 0 ? "pl-8" : undefined;

  if (variant === "minimal") {
    if (isVertical) {
      return cn(
        menuControlBase,
        sizeClass,
        layoutClass,
        indentClass,
        "rounded-sm bg-transparent text-text-2 font-normal",
        "not-data-[disabled]:hover:bg-(--od-nav-hover) not-data-[disabled]:hover:text-text-0",
        "data-[preview-state=hover]:bg-(--od-nav-hover) data-[preview-state=hover]:text-text-0",
        "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
        "data-[active]:bg-hover data-[active]:text-text-0 data-[active]:font-medium",
      );
    }

    return cn(
      menuControlBase,
      menuMinimalHorizontalSizes[size],
      "justify-center rounded-none bg-transparent text-text-2 font-normal",
      "not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:text-text-0",
      "not-data-[disabled]:active:text-text-0 data-[preview-state=active]:text-text-0",
      "data-[active]:text-text-0 data-[active]:font-medium",
    );
  }

  if (variant === "pill") {
    if (isVertical) {
      return cn(
        menuControlBase,
        sizeClass,
        layoutClass,
        indentClass,
        "rounded-full bg-transparent text-text-2 font-normal",
        "not-data-[disabled]:hover:bg-hover not-data-[disabled]:hover:text-text-0",
        "data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
        "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
        "data-[active]:bg-hover data-[active]:text-text-0 data-[active]:font-medium",
      );
    }

    return cn(
      menuControlBase,
      sizeClass,
      layoutClass,
      "rounded-full bg-transparent text-text-2 font-normal",
      "not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:text-text-0",
      "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
      "data-[active]:text-text-0 data-[active]:font-medium",
      !hasLiveIndicator && "data-[active]:bg-bg-0 data-[active]:shadow-(--od-shadow-xs)",
    );
  }

  if (variant === "line") {
    if (isVertical) {
      return cn(
        menuControlBase,
        sizeClass,
        layoutClass,
        indentClass,
        "bg-transparent text-text-2 font-normal",
        collapsed
          ? "rounded-md"
          : "rounded-r-md border-l-2 border-transparent -ml-px data-[active]:border-text-0",
        "not-data-[disabled]:hover:bg-hover not-data-[disabled]:hover:text-text-0",
        "data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
        "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
        "data-[active]:bg-hover data-[active]:text-text-0 data-[active]:font-medium",
      );
    }

    return cn(
      menuControlBase,
      sizeClass,
      layoutClass,
      "rounded-t-md bg-transparent text-text-2 font-normal border-b-2 border-transparent -mb-px",
      !hasLiveIndicator && "data-[active]:border-text-0",
      "not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:text-text-0",
      "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
      "data-[active]:text-text-0 data-[active]:font-medium",
    );
  }

  return cn(
    menuControlBase,
    sizeClass,
    layoutClass,
    indentClass,
    "rounded-md bg-transparent text-text-2 font-normal",
    "not-data-[disabled]:hover:bg-hover not-data-[disabled]:hover:text-text-0",
    "data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
    "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
    "data-[active]:bg-hover data-[active]:text-text-0 data-[active]:font-medium",
  );
}

function getSubTriggerClasses(
  mode: MenuMode,
  variant: MenuVariant,
  size: MenuSize,
  collapsed: boolean,
): string {
  const isVertical = mode === "vertical";
  const isCollapsedVertical = isVertical && collapsed;
  const sizeClass = isCollapsedVertical ? menuCollapsedItemSizes[size] : menuItemSizes[size];
  const layoutClass = isVertical && !collapsed ? "w-full justify-start" : "justify-center";

  if (variant === "minimal" && !isVertical) {
    return cn(
      menuControlBase,
      menuMinimalHorizontalSizes[size],
      "justify-center rounded-none bg-transparent text-text-2 font-normal",
      "not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:text-text-0",
      "not-data-[disabled]:active:text-text-0 data-[preview-state=active]:text-text-0",
      "data-[open=true]:text-text-0 data-[open=true]:font-medium",
    );
  }

  const radiusClass = variant === "pill" ? "rounded-full" : variant === "minimal" ? "rounded-sm" : "rounded-md";

  return cn(
    menuControlBase,
    sizeClass,
    layoutClass,
    radiusClass,
    "bg-transparent text-text-2 font-normal",
    variant === "minimal"
      ? "not-data-[disabled]:hover:bg-(--od-nav-hover) not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:bg-(--od-nav-hover) data-[preview-state=hover]:text-text-0"
      : "not-data-[disabled]:hover:bg-hover not-data-[disabled]:hover:text-text-0 data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
    "not-data-[disabled]:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
    "data-[open=true]:text-text-0 data-[open=true]:font-medium",
  );
}

function resolveLinkRel(target: string | undefined, rel: string | undefined): string | undefined {
  if (target !== "_blank") return rel;
  const tokens = new Set((rel ?? "").split(/\s+/).filter(Boolean));
  tokens.add("noopener");
  tokens.add("noreferrer");
  return Array.from(tokens).join(" ");
}

function getVisibleMenuControls(container: HTMLElement): HTMLElement[] {
  const candidates = Array.from(
    container.querySelectorAll<HTMLElement>(
      "[data-odui-menu-control]:not([data-disabled])",
    ),
  );
  return candidates.filter((el) => {
    let parent: HTMLElement | null = el.parentElement;
    while (parent && parent !== container) {
      if (parent.hidden) return false;
      parent = parent.parentElement;
    }
    return true;
  });
}

function MenuChevronGlyph({ open, pushEnd }: { open: boolean; pushEnd: boolean }): ReactElement {
  return (
    <svg
      className={cn(
        "size-3.5 shrink-0 text-text-muted transition-transform ease-out-quint duration-press",
        pushEnd && "ml-auto",
        open && "rotate-180",
      )}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 6.25 8 10.25 12 6.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface MenuProps extends Omit<HTMLAttributes<HTMLElement>, "defaultValue"> {
  /** Layout orientation: horizontal top nav bar or vertical sidebar nav. */
  mode?: MenuMode;
  /** Visual highlight treatment for active and hovered items. */
  variant?: MenuVariant;
  /** Control height and text density. */
  size?: MenuSize;
  /** Controlled active item value. */
  value?: string;
  /** Uncontrolled initial active item value. */
  defaultValue?: string;
  /** Invoked whenever an enabled menu item is activated. */
  onValueChange?: (value: string) => void;
  /** Compact icon-only presentation for vertical sidebar mode. */
  collapsed?: boolean;
  /** Optional leading brand mark or logo slot inside the nav landmark. */
  brand?: ReactNode;
  /** Optional trailing slot (such as utility actions or a theme switcher). */
  trailing?: ReactNode;
  /** Optional class override applied to the inner `<ul>` list. */
  listClassName?: string;
}

const MenuRoot = forwardRef<HTMLElement, MenuProps>(
  (
    {
      mode = "horizontal",
      variant = "minimal",
      size = "md",
      value: controlledValue,
      defaultValue,
      onValueChange,
      collapsed = false,
      brand,
      trailing,
      listClassName,
      className,
      children,
      onKeyDown,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      ...props
    },
    ref,
  ) => {
    const isControlled = controlledValue !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = useState<string | undefined>(defaultValue);
    const activeValue = isControlled ? controlledValue : uncontrolledValue;

    const navRef = useRef<HTMLElement | null>(null);
    const listRef = useRef<HTMLUListElement | null>(null);
    const [indicator, setIndicator] = useState<IndicatorMetrics | null>(null);

    const setRefs = useCallback(
      (node: HTMLElement | null) => {
        navRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    const selectValue = useCallback(
      (nextValue: string) => {
        if (!isControlled) setUncontrolledValue(nextValue);
        onValueChange?.(nextValue);
      },
      [isControlled, onValueChange],
    );

    const supportsSlidingIndicator = mode === "horizontal" && (variant === "pill" || variant === "line");

    const measureIndicator = useCallback(() => {
      const list = listRef.current;
      if (!supportsSlidingIndicator || !list || !activeValue) {
        setIndicator(null);
        return;
      }

      const items = list.querySelectorAll<HTMLElement>('[data-odui-menu-control="item"]');
      let activeEl: HTMLElement | null = null;
      for (const item of items) {
        if (item.closest("[data-odui-menu-sub-list]")) continue;
        if (item.dataset.value === activeValue) {
          activeEl = item;
          break;
        }
      }
      if (!activeEl || activeEl.offsetWidth === 0 || activeEl.offsetHeight === 0) {
        setIndicator(null);
        return;
      }
      const listRect = list.getBoundingClientRect();
      const itemRect = activeEl.getBoundingClientRect();
      const width = itemRect.width || activeEl.offsetWidth;
      const height = itemRect.height || activeEl.offsetHeight;
      if (width <= 0 || height <= 0) {
        setIndicator(null);
        return;
      }
      const left = itemRect.width > 0 ? itemRect.left - listRect.left : activeEl.offsetLeft;
      const top = itemRect.height > 0 ? itemRect.top - listRect.top : activeEl.offsetTop;
      setIndicator((prev) =>
        prev && prev.left === left && prev.top === top && prev.width === width && prev.height === height
          ? prev
          : { left, top, width, height },
      );
    }, [activeValue, supportsSlidingIndicator]);

    useIsomorphicLayoutEffect(() => {
      const list = listRef.current;
      if (!supportsSlidingIndicator || !list || !activeValue) {
        setIndicator(null);
        return;
      }

      measureIndicator();

      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(measureIndicator);
      observer.observe(list);
      return () => observer.disconnect();
    }, [activeValue, supportsSlidingIndicator, size, variant, measureIndicator]);

    useIsomorphicLayoutEffect(() => {
      if (supportsSlidingIndicator && activeValue) {
        measureIndicator();
      }
    }, [children, supportsSlidingIndicator, activeValue, measureIndicator]);

    const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;

      const container = navRef.current;
      if (!container) return;

      const target = event.target as HTMLElement | null;
      if (!target) return;
      const current = target.closest<HTMLElement>("[data-odui-menu-control]");
      if (!current || !container.contains(current)) return;

      const prevKey = mode === "horizontal" ? "ArrowLeft" : "ArrowUp";
      const nextKey = mode === "horizontal" ? "ArrowRight" : "ArrowDown";

      if (
        event.key !== prevKey &&
        event.key !== nextKey &&
        event.key !== "Home" &&
        event.key !== "End"
      ) {
        return;
      }

      const controls = getVisibleMenuControls(container);
      if (controls.length === 0) return;

      const index = controls.indexOf(current);
      if (index < 0) return;

      let nextIndex = index;
      if (event.key === nextKey) nextIndex = (index + 1) % controls.length;
      else if (event.key === prevKey) nextIndex = (index - 1 + controls.length) % controls.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = controls.length - 1;

      event.preventDefault();
      controls[nextIndex]?.focus();
    };

    const hasLiveIndicator = indicator !== null;
    const isCollapsed = mode === "vertical" && collapsed;

    const contextValue = useMemo<MenuContextValue>(
      () => ({
        mode,
        variant,
        size,
        collapsed: isCollapsed,
        activeValue,
        selectValue,
        hasLiveIndicator,
        depth: 0,
      }),
      [mode, variant, size, isCollapsed, activeValue, selectValue, hasLiveIndicator],
    );

    const indicatorStyle: CSSProperties | undefined = indicator
      ? variant === "pill"
        ? {
            transform: `translate3d(${indicator.left}px, ${indicator.top}px, 0)`,
            width: `${indicator.width}px`,
            height: `${indicator.height}px`,
          }
        : {
            transform: `translate3d(${indicator.left}px, 0, 0)`,
            width: `${indicator.width}px`,
          }
      : undefined;

    return (
      <MenuContext.Provider value={contextValue}>
        <nav
          ref={setRefs}
          aria-label={ariaLabelledBy ? ariaLabel : (ariaLabel ?? "Navigation")}
          aria-labelledby={ariaLabelledBy}
          onKeyDown={handleKeyDown}
          data-slot="menu"
          data-mode={mode}
          data-variant={variant}
          data-size={size}
          data-collapsed={isCollapsed ? "true" : undefined}
          className={cn(
            "font-sans min-w-0",
            mode === "vertical"
              ? cn("flex flex-col gap-2", isCollapsed ? "w-fit items-center" : "w-full")
              : variant === "minimal"
                ? "flex items-center bg-bg-0 gap-6 sm:gap-12 px-4 sm:px-8"
                : "flex items-center gap-3",
            className,
          )}
          {...props}
          data-odui-component="menu"
        >
          {brand ? (
            <div data-slot="menu-brand" className="inline-flex shrink-0 items-center">
              {brand}
            </div>
          ) : null}

          <ul
            ref={listRef}
            data-slot="menu-list"
            data-mode={mode}
            data-variant={variant}
            className={cn(
              getListClasses(mode, variant, isCollapsed, hasMenuSubChild(children)),
              listClassName,
            )}
          >
            {hasLiveIndicator && supportsSlidingIndicator ? (
              <li
                role="presentation"
                data-slot="menu-indicator"
                aria-hidden="true"
                style={indicatorStyle}
                className={cn(
                  "pointer-events-none absolute left-0 rounded-full",
                  "transition-[transform,width,height,opacity] ease-out-quint duration-hover",
                  variant === "pill"
                    ? "top-0 z-0 bg-bg-0 shadow-(--od-shadow-xs)"
                    : "-bottom-px z-20 h-0.5 bg-text-0",
                )}
              />
            ) : null}
            {children}
          </ul>

          {trailing ? (
            <div
              data-slot="menu-trailing"
              className={cn(
                "inline-flex shrink-0 items-center",
                mode === "horizontal" ? "ml-auto" : "mt-auto",
              )}
            >
              {trailing}
            </div>
          ) : null}
        </nav>
      </MenuContext.Provider>
    );
  },
);
MenuRoot.displayName = "Menu";

type MenuItemBaseProps = {
  /** Unique identifier matched against `Menu`'s `value` / `defaultValue`. */
  value: string;
  /** Optional leading icon rendered ahead of the item label. */
  icon?: ReactNode;
  /** Optional trailing badge or counter (hidden while collapsed). */
  badge?: ReactNode;
  /** Disables interaction and prevents activation. */
  disabled?: boolean;
  /** Optional explicit active override; defaults to matching `Menu`'s active value. */
  active?: boolean;
  /** Forces one interactive look for visual inspection. */
  "data-preview-state"?: PreviewState;
  children?: ReactNode;
  className?: string;
};

export type MenuItemLinkProps = MenuItemBaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof MenuItemBaseProps> & {
    /** Renders a native `<a>` link when provided. */
    href: string;
  };

export type MenuItemButtonProps = MenuItemBaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof MenuItemBaseProps | "type"> & {
    /** Omit `href` to render a native `<button type="button">`. */
    href?: undefined;
  };

export type MenuItemProps = MenuItemLinkProps | MenuItemButtonProps;

export const MenuItem = forwardRef<HTMLElement, MenuItemProps>(
  (
    {
      value,
      icon,
      badge,
      disabled = false,
      active: activeProp,
      className,
      children,
      title,
      tabIndex,
      "data-preview-state": previewState,
      ...rest
    },
    ref,
  ) => {
    const { mode, variant, size, collapsed, activeValue, selectValue, hasLiveIndicator, inPopup, depth } =
      useContext(MenuContext);
    const isActive = activeProp ?? activeValue === value;
    const resolvedTitle =
      title ?? (collapsed && typeof children === "string" ? children : undefined);

    const classes = cn(
      getItemClasses(mode, variant, size, collapsed, hasLiveIndicator, depth),
      inPopup && "h-(--od-option-height)",
      className,
    );

    const innerContent = (
      <>
        {icon ? (
          <span
            data-slot="menu-item-icon"
            aria-hidden="true"
            className="inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
          >
            {icon}
          </span>
        ) : null}
        <span
          data-slot="menu-item-label"
          className={cn(collapsed ? "sr-only" : "min-w-0 truncate")}
        >
          {children}
        </span>
        {!collapsed && badge !== undefined && badge !== null && badge !== false ? (
          <span
            data-slot="menu-item-badge"
            className="ml-auto inline-flex shrink-0 items-center text-step-11 leading-none text-text-muted"
          >
            {badge}
          </span>
        ) : null}
      </>
    );

    const wrapperClassName = mode === "vertical" ? (collapsed ? "shrink-0" : "w-full") : "shrink-0";

    if (rest.href !== undefined) {
      const { href, target, rel, onClick, ...anchorProps } = rest as Omit<
        MenuItemLinkProps,
        keyof MenuItemBaseProps | "title" | "tabIndex"
      >;
      const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
        if (disabled) {
          event.preventDefault();
          return;
        }
        selectValue(value);
        onClick?.(event);
      };
      return (
        <li data-slot="menu-item-wrapper" className={wrapperClassName}>
          <a
            ref={ref as Ref<HTMLAnchorElement>}
            href={disabled ? undefined : href}
            target={disabled ? undefined : target}
            rel={disabled ? undefined : resolveLinkRel(target, rel)}
            tabIndex={disabled ? (tabIndex ?? -1) : tabIndex}
            title={resolvedTitle}
            aria-current={isActive ? "page" : undefined}
            aria-disabled={disabled || undefined}
            data-slot="menu-item"
            data-value={value}
            data-active={isActive ? "" : undefined}
            data-disabled={disabled ? "" : undefined}
            data-preview-state={previewState}
            onClick={handleLinkClick}
            className={classes}
            {...anchorProps}
            data-odui-menu-control="item"
          >
            {innerContent}
          </a>
        </li>
      );
    }

    const { href: _href, onClick, ...buttonProps } = rest as Omit<
      MenuItemButtonProps,
      keyof MenuItemBaseProps | "title" | "tabIndex"
    >;
    const handleButtonClick = (event: MouseEvent<HTMLButtonElement>) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      selectValue(value);
      onClick?.(event);
    };
    return (
      <li data-slot="menu-item-wrapper" className={wrapperClassName}>
        <button
          ref={ref as Ref<HTMLButtonElement>}
          type="button"
          disabled={disabled}
          tabIndex={tabIndex}
          title={resolvedTitle}
          aria-current={isActive ? "page" : undefined}
          aria-disabled={disabled || undefined}
          data-slot="menu-item"
          data-value={value}
          data-active={isActive ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          data-preview-state={previewState}
          onClick={handleButtonClick}
          className={classes}
          {...buttonProps}
          data-odui-menu-control="item"
        >
          {innerContent}
        </button>
      </li>
    );
  },
);
MenuItem.displayName = "Menu.Item";

export interface MenuGroupProps extends LiHTMLAttributes<HTMLLIElement> {
  /** Optional section heading rendered above the grouped items. */
  label?: ReactNode;
  /** Optional class override for the section heading. */
  labelClassName?: string;
}

export const MenuGroup = forwardRef<HTMLLIElement, MenuGroupProps>(
  ({ label, labelClassName, className, children, ...props }, ref) => {
    const { mode, collapsed } = useContext(MenuContext);
    const labelId = useId();
    const hasLabel = label !== undefined && label !== null && label !== false && label !== "";

    return (
      <li
        ref={ref}
        role="presentation"
        data-slot="menu-group"
        className={cn(
          mode === "vertical"
            ? cn("flex flex-col gap-0.5", collapsed ? "items-center" : "w-full mt-2 first:mt-0")
            : "inline-flex items-center gap-1 shrink-0",
          className,
        )}
        {...props}
      >
        {hasLabel ? (
          <div
            id={labelId}
            data-slot="menu-group-label"
            className={cn(
              collapsed || mode === "horizontal"
                ? "sr-only"
                : "px-3 pt-1 pb-1 font-sans text-step-11 leading-normal font-medium text-text-muted select-none",
              labelClassName,
            )}
          >
            {label}
          </div>
        ) : null}
        <ul
          data-slot="menu-group-list"
          aria-labelledby={hasLabel ? labelId : undefined}
          className={cn(
            "m-0 p-0 list-none",
            mode === "vertical"
              ? cn("flex flex-col gap-0.5", collapsed ? "items-center" : "w-full")
              : "inline-flex items-center gap-1",
          )}
        >
          {children}
        </ul>
      </li>
    );
  },
);
MenuGroup.displayName = "Menu.Group";

export interface MenuSubTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Optional leading icon. */
  icon?: ReactNode;
  /** Optional trailing badge rendered ahead of the chevron. */
  badge?: ReactNode;
  /** Forces one interactive look for visual inspection. */
  "data-preview-state"?: PreviewState;
}

export const MenuSubTrigger = forwardRef<HTMLButtonElement, MenuSubTriggerProps>(
  (
    {
      icon,
      badge,
      disabled: disabledProp,
      title,
      className,
      children,
      onClick,
      onKeyDown,
      "data-preview-state": previewState,
      ...props
    },
    ref,
  ) => {
    const { mode, variant, size, collapsed, inPopup } = useContext(MenuContext);
    const sub = useContext(MenuSubContext);
    const isDisabled = Boolean(disabledProp || sub?.disabled);
    const isExpanded = Boolean(sub?.expanded);
    const resolvedTitle =
      title ?? (collapsed && typeof children === "string" ? children : undefined);

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      if (isDisabled) {
        event.preventDefault();
        return;
      }
      if (!collapsed) {
        sub?.toggle();
      }
      onClick?.(event);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || isDisabled || collapsed || !sub || mode !== "vertical") return;
      if (event.key === "ArrowRight" && !sub.open) {
        event.preventDefault();
        sub.setOpen(true);
      } else if (event.key === "ArrowLeft" && sub.open) {
        event.preventDefault();
        sub.setOpen(false);
      }
    };

    return (
      <button
        ref={ref}
        type="button"
        disabled={isDisabled}
        title={resolvedTitle}
        aria-expanded={isExpanded}
        aria-controls={sub?.controlsId}
        aria-disabled={isDisabled || undefined}
        data-slot="menu-sub-trigger"
        data-open={isExpanded ? "true" : "false"}
        data-disabled={isDisabled ? "" : undefined}
        data-preview-state={previewState}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={cn(
          getSubTriggerClasses(mode, variant, size, collapsed),
          inPopup && "h-(--od-option-height)",
          className,
        )}
        {...props}
        data-odui-menu-control="sub-trigger"
      >
        {icon ? (
          <span
            data-slot="menu-item-icon"
            aria-hidden="true"
            className="inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
          >
            {icon}
          </span>
        ) : null}
        <span
          data-slot="menu-item-label"
          className={cn(collapsed ? "sr-only" : "min-w-0 truncate")}
        >
          {children}
        </span>
        {!collapsed && badge !== undefined && badge !== null && badge !== false ? (
          <span
            data-slot="menu-item-badge"
            className="ml-auto inline-flex shrink-0 items-center text-step-11 leading-none text-text-muted"
          >
            {badge}
          </span>
        ) : null}
        {!collapsed ? (
          <MenuChevronGlyph
            open={isExpanded}
            pushEnd={badge === undefined || badge === null || badge === false}
          />
        ) : null}
      </button>
    );
  },
);
MenuSubTrigger.displayName = "Menu.SubTrigger";

export interface MenuSubProps extends LiHTMLAttributes<HTMLLIElement> {
  /** Optional identifier for the collapsible sub-navigation group. */
  value?: string;
  /** Convenience label rendered inside an automatic `MenuSubTrigger`. Omit when rendering a custom `MenuSubTrigger` child. */
  label?: ReactNode;
  /** Optional leading icon passed to the automatic `MenuSubTrigger`. */
  icon?: ReactNode;
  /** Optional trailing badge passed to the automatic `MenuSubTrigger`. */
  badge?: ReactNode;
  /** Controlled expanded state. */
  open?: boolean;
  /** Initial expanded state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called whenever the expanded state toggles. */
  onOpenChange?: (open: boolean) => void;
  /** Disables toggling this submenu. */
  disabled?: boolean;
  /** Forces one interactive look on the trigger button for visual inspection. */
  "data-preview-state"?: PreviewState;
}

export const MenuSub = forwardRef<HTMLLIElement, MenuSubProps>(
  (
    {
      value,
      label,
      icon,
      badge,
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      disabled = false,
      className,
      children,
      "data-preview-state": previewState,
      ...props
    },
    ref,
  ) => {
    const parentContext = useContext(MenuContext);
    const isControlled = controlledOpen !== undefined;
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const isOpen = isControlled ? controlledOpen : uncontrolledOpen;
    const listId = useId();
    const subRef = useRef<HTMLLIElement | null>(null);

    const setSubRefs = useCallback(
      (node: HTMLLIElement | null) => {
        subRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    const setOpen = useCallback(
      (next: boolean) => {
        if (!isControlled) setUncontrolledOpen(next);
        onOpenChange?.(next);
      },
      [isControlled, onOpenChange],
    );

    const toggle = useCallback(() => {
      setOpen(!isOpen);
    }, [isOpen, setOpen]);

    const showList = isOpen && !parentContext.collapsed;

    useEffect(() => {
      if (!showList || parentContext.mode !== "horizontal") return;
      const doc = subRef.current?.ownerDocument ?? document;
      const handlePointerDown = (event: PointerEvent) => {
        if (
          subRef.current &&
          event.target instanceof Node &&
          !subRef.current.contains(event.target)
        ) {
          setOpen(false);
        }
      };
      const handleKeyDown = (event: globalThis.KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          setOpen(false);
          subRef.current?.querySelector<HTMLButtonElement>('[data-slot="menu-sub-trigger"]')?.focus();
        }
      };
      doc.addEventListener("pointerdown", handlePointerDown);
      doc.addEventListener("keydown", handleKeyDown);
      return () => {
        doc.removeEventListener("pointerdown", handlePointerDown);
        doc.removeEventListener("keydown", handleKeyDown);
      };
    }, [showList, parentContext.mode, setOpen]);

    const subContextValue = useMemo<MenuSubContextValue>(
      () => ({ open: isOpen, expanded: showList, disabled, controlsId: listId, toggle, setOpen }),
      [isOpen, showList, disabled, listId, toggle, setOpen],
    );

    const selectFromHorizontalSub = useCallback(
      (nextValue: string) => {
        parentContext.selectValue(nextValue);
        setOpen(false);
      },
      [parentContext, setOpen],
    );

    const nestedMenuContext = useMemo<MenuContextValue>(
      () =>
        parentContext.mode === "horizontal"
          ? {
              ...parentContext,
              mode: "vertical",
              variant: "subtle",
              hasLiveIndicator: false,
              inPopup: true,
              depth: 0,
              selectValue: selectFromHorizontalSub,
            }
          : { ...parentContext, depth: parentContext.depth + 1 },
      [parentContext, selectFromHorizontalSub],
    );

    const hasLabel = label !== undefined && label !== null && label !== false;
    const triggerChildren: ReactNode[] = [];
    const listChildren: ReactNode[] = [];

    if (hasLabel) {
      listChildren.push(children);
    } else {
      Children.forEach(children, (child) => {
        if (isValidElement(child) && child.type === MenuSubTrigger) {
          triggerChildren.push(child);
        } else {
          listChildren.push(child);
        }
      });
    }

    return (
      <MenuSubContext.Provider value={subContextValue}>
        <li
          ref={setSubRefs}
          data-slot="menu-sub"
          data-value={value}
          data-open={showList ? "true" : "false"}
          data-disabled={disabled ? "" : undefined}
          className={cn(
            parentContext.mode === "vertical"
              ? cn("flex flex-col", parentContext.collapsed ? "items-center" : "w-full")
              : "relative shrink-0",
            className,
          )}
          {...props}
        >
          {hasLabel ? (
            <MenuSubTrigger
              icon={icon}
              badge={badge}
              disabled={disabled}
              data-preview-state={previewState}
            >
              {label}
            </MenuSubTrigger>
          ) : (
            triggerChildren
          )}

          <MenuContext.Provider value={nestedMenuContext}>
            <ul
              id={listId}
              data-slot="menu-sub-list"
              data-odui-menu-sub-list=""
              hidden={!showList}
              className={cn(
                "m-0 list-none flex flex-col gap-0.5",
                parentContext.mode === "horizontal"
                  ? "absolute left-0 top-full z-30 mt-1 min-w-40 rounded-lg border border-outline-border bg-raised p-1 shadow-none"
                  : "p-0 mt-0.5",
                !showList && "hidden",
              )}
            >
              {listChildren}
            </ul>
          </MenuContext.Provider>
        </li>
      </MenuSubContext.Provider>
    );
  },
);
MenuSub.displayName = "Menu.Sub";

export type MenuDividerProps = LiHTMLAttributes<HTMLLIElement>;

export const MenuDivider = forwardRef<HTMLLIElement, MenuDividerProps>(
  ({ className, ...props }, ref) => {
    const { mode } = useContext(MenuContext);

    return (
      <li
        ref={ref}
        role="separator"
        aria-orientation={mode === "horizontal" ? "vertical" : "horizontal"}
        data-slot="menu-divider"
        className={cn(
          "shrink-0 bg-outline-border",
          mode === "horizontal" ? "mx-1 h-4 w-px self-center" : "my-1.5 h-px w-full",
          className,
        )}
        {...props}
      />
    );
  },
);
MenuDivider.displayName = "Menu.Divider";

export const Menu = Object.assign(MenuRoot, {
  Item: MenuItem,
  Group: MenuGroup,
  Sub: MenuSub,
  SubTrigger: MenuSubTrigger,
  Divider: MenuDivider,
});
