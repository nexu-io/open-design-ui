/**
 * ContextMenu — pointer-anchored right-click / long-press action menu built on Base UI
 * ContextMenu, sharing Dropdown's Open Design UI tokens, item/checkbox/radio/submenu
 * styling, compact density, inline portal, and nested portal theme propagation.
 */

import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type HTMLAttributes,
  type MutableRefObject,
  type ReactElement,
  type ReactNode,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";
import {
  assignAnchorRef,
  INLINE_PORTAL_HOST_STYLE,
  MenuCheckIcon,
  MenuChevronRightIcon,
  menuContentBase,
  menuItemBase,
  menuItemDensities,
  menuItemTones,
  mergeMenuClassName,
  type MenuDensity,
  type MenuItemTone,
} from "./menu-shared.js";
import { usePortalTheme } from "./use-portal-theme.js";

export type ContextMenuDensity = MenuDensity;
export type ContextMenuItemTone = MenuItemTone;

export type ContextMenuProps = BaseContextMenu.Root.Props;
export type ContextMenuTriggerProps = Omit<BaseContextMenu.Trigger.Props, "ref">;

export interface ContextMenuContentProps extends Omit<BaseContextMenu.Popup.Props, "ref"> {
  /** Vertical row density: `"default"` (36px option height) or `"compact"` (24px editor menus). */
  density?: ContextMenuDensity;
  /** Set `false` to mount the menu inline next to its owner instead of `document.body`. */
  portal?: boolean;
  /** Explicit theme scope forwarded to the portal positioner; auto-detected from ancestor `[data-theme]` / `.dark` when omitted. */
  "data-theme"?: string;
  sideOffset?: BaseContextMenu.Positioner.Props["sideOffset"];
  alignOffset?: BaseContextMenu.Positioner.Props["alignOffset"];
  collisionBoundary?: BaseContextMenu.Positioner.Props["collisionBoundary"];
  collisionPadding?: BaseContextMenu.Positioner.Props["collisionPadding"];
  collisionAvoidance?: BaseContextMenu.Positioner.Props["collisionAvoidance"];
  sticky?: BaseContextMenu.Positioner.Props["sticky"];
  positionMethod?: BaseContextMenu.Positioner.Props["positionMethod"];
  positionerClassName?: BaseContextMenu.Positioner.Props["className"];
  container?: BaseContextMenu.Portal.Props["container"];
  keepMounted?: BaseContextMenu.Portal.Props["keepMounted"];
}

export interface ContextMenuItemProps extends Omit<BaseContextMenu.Item.Props, "ref"> {
  tone?: ContextMenuItemTone;
  icon?: ReactNode;
  shortcut?: ReactNode;
  "data-preview-state"?: PreviewState;
}

export interface ContextMenuCheckboxItemProps
  extends Omit<BaseContextMenu.CheckboxItem.Props, "ref"> {
  icon?: ReactNode;
  shortcut?: ReactNode;
  "data-preview-state"?: PreviewState;
}

export type ContextMenuRadioGroupProps = Omit<BaseContextMenu.RadioGroup.Props, "ref">;

export interface ContextMenuRadioItemProps extends Omit<BaseContextMenu.RadioItem.Props, "ref"> {
  icon?: ReactNode;
  "data-preview-state"?: PreviewState;
}

export type ContextMenuGroupProps = Omit<BaseContextMenu.Group.Props, "ref">;
export type ContextMenuGroupLabelProps = Omit<BaseContextMenu.GroupLabel.Props, "ref">;
export type ContextMenuSeparatorProps = Omit<BaseContextMenu.Separator.Props, "ref">;
export type ContextMenuSubProps = BaseContextMenu.SubmenuRoot.Props;

export interface ContextMenuSubTriggerProps
  extends Omit<BaseContextMenu.SubmenuTrigger.Props, "ref"> {
  icon?: ReactNode;
  "data-preview-state"?: PreviewState;
}

export type ContextMenuShortcutProps = HTMLAttributes<HTMLSpanElement>;

interface ContextMenuRootContextValue {
  isOpen: boolean;
  triggerAnchorRef: MutableRefObject<HTMLElement | null> | null;
}

const ContextMenuRootContext = createContext<ContextMenuRootContextValue>({
  isOpen: false,
  triggerAnchorRef: null,
});
const ContextMenuSubContext = createContext(false);
const ContextMenuDensityContext = createContext<ContextMenuDensity>("default");
const ContextMenuThemeContext = createContext<string | undefined>(undefined);

export function ContextMenu({
  open,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: ContextMenuProps): ReactElement {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(Boolean(defaultOpen));
  const triggerAnchorRef = useRef<HTMLElement | null>(null);
  const isOpen = open !== undefined ? open : uncontrolledOpen;

  const handleOpenChange: ContextMenuProps["onOpenChange"] = (next, details) => {
    if (open === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next, details);
  };

  const rootContext = useMemo(() => ({ isOpen, triggerAnchorRef }), [isOpen]);
  return (
    <ContextMenuRootContext.Provider value={rootContext}>
      <BaseContextMenu.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={handleOpenChange}
        {...props}
      >
        {children}
      </BaseContextMenu.Root>
    </ContextMenuRootContext.Provider>
  );
}
ContextMenu.displayName = "ContextMenu";

export const ContextMenuTrigger = forwardRef<HTMLDivElement, ContextMenuTriggerProps>(
  ({ className, render, ...props }, ref) => {
    const { triggerAnchorRef } = useContext(ContextMenuRootContext);
    const mergedRef = useCallback(
      (node: HTMLDivElement | null) => assignAnchorRef(triggerAnchorRef, ref, node),
      [triggerAnchorRef, ref],
    );
    return (
      <BaseContextMenu.Trigger
        ref={mergedRef}
        render={render}
        className={className}
        data-slot="context-menu-trigger"
        {...props}
        data-odui-component="context-menu"
      />
    );
  },
);
ContextMenuTrigger.displayName = "ContextMenuTrigger";

export const ContextMenuContent = forwardRef<HTMLDivElement, ContextMenuContentProps>(
  (
    {
      density: densityProp,
      portal = true,
      "data-theme": explicitTheme,
      sideOffset,
      alignOffset,
      collisionBoundary,
      collisionPadding = 8,
      collisionAvoidance,
      sticky,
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
    const { isOpen, triggerAnchorRef } = useContext(ContextMenuRootContext);
    const isSubmenu = useContext(ContextMenuSubContext);
    const parentDensity = useContext(ContextMenuDensityContext);
    const parentTheme = useContext(ContextMenuThemeContext);
    const density = densityProp ?? parentDensity;
    const resolvedSideOffset = sideOffset ?? (isSubmenu ? 4 : 0);
    const resolvedAlignOffset = alignOffset ?? (isSubmenu ? -4 : 0);

    const inlineHostRef = useRef<HTMLDivElement>(null);
    const shouldObserveTheme =
      portal && explicitTheme === undefined && !isSubmenu && isOpen && triggerAnchorRef !== null;
    const { theme: inheritedTheme } = usePortalTheme<HTMLElement>(
      shouldObserveTheme,
      triggerAnchorRef ?? undefined,
    );
    const resolvedTheme = explicitTheme ?? (portal ? (inheritedTheme ?? parentTheme) : undefined);
    const resolvedContainer = portal ? container : inlineHostRef;

    return (
      <ContextMenuDensityContext.Provider value={density}>
        <ContextMenuThemeContext.Provider value={resolvedTheme}>
          {portal ? null : <div ref={inlineHostRef} style={INLINE_PORTAL_HOST_STYLE} />}
          <BaseContextMenu.Portal
            container={resolvedContainer}
            keepMounted={keepMounted}
            style={portal ? undefined : INLINE_PORTAL_HOST_STYLE}
          >
            <BaseContextMenu.Positioner
              data-theme={resolvedTheme}
              sideOffset={resolvedSideOffset}
              alignOffset={resolvedAlignOffset}
              collisionBoundary={collisionBoundary}
              collisionPadding={collisionPadding}
              collisionAvoidance={collisionAvoidance}
              sticky={sticky}
              positionMethod={positionMethod}
              className={mergeMenuClassName("z-50 outline-hidden", positionerClassName)}
              data-slot="context-menu-positioner"
            >
              <BaseContextMenu.Popup
                ref={ref}
                data-theme={explicitTheme}
                data-density={density}
                className={mergeMenuClassName(
                  cn(menuContentBase, density === "compact" && "text-step-12"),
                  className,
                )}
                data-slot="context-menu"
                {...popupProps}
                data-odui-component="context-menu"
              >
                {children}
              </BaseContextMenu.Popup>
            </BaseContextMenu.Positioner>
          </BaseContextMenu.Portal>
        </ContextMenuThemeContext.Provider>
      </ContextMenuDensityContext.Provider>
    );
  },
);
ContextMenuContent.displayName = "ContextMenuContent";

export const ContextMenuItem = forwardRef<HTMLDivElement, ContextMenuItemProps>(
  ({ tone = "default", icon, shortcut, children, className, ...props }, ref) => {
    const density = useContext(ContextMenuDensityContext);
    return (
      <BaseContextMenu.Item
        ref={ref as ComponentProps<typeof BaseContextMenu.Item>["ref"]}
        className={mergeMenuClassName(
          cn(menuItemBase, menuItemDensities[density], menuItemTones[tone]),
          className,
        )}
        data-slot="context-menu-item"
        data-tone={tone}
        {...props}
      >
        {icon ? (
          <span
            data-slot="context-menu-item-icon"
            className="inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
        {children}
        {shortcut !== undefined && shortcut !== null && shortcut !== false ? (
          <ContextMenuShortcut>{shortcut}</ContextMenuShortcut>
        ) : null}
      </BaseContextMenu.Item>
    );
  },
);
ContextMenuItem.displayName = "ContextMenuItem";

export const ContextMenuCheckboxItem = forwardRef<HTMLDivElement, ContextMenuCheckboxItemProps>(
  ({ icon, shortcut, closeOnClick = false, children, className, ...props }, ref) => {
    const density = useContext(ContextMenuDensityContext);
    return (
      <BaseContextMenu.CheckboxItem
        ref={ref as ComponentProps<typeof BaseContextMenu.CheckboxItem>["ref"]}
        closeOnClick={closeOnClick}
        className={mergeMenuClassName(
          cn(
            menuItemBase,
            menuItemDensities[density],
            menuItemTones.default,
            "data-[checked]:text-text-0",
          ),
          className,
        )}
        data-slot="context-menu-checkbox-item"
        {...props}
      >
        {icon ? (
          <span
            data-slot="context-menu-item-icon"
            className="inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
        <span className="flex-1">{children}</span>
        {shortcut !== undefined && shortcut !== null && shortcut !== false ? (
          <ContextMenuShortcut>{shortcut}</ContextMenuShortcut>
        ) : null}
        <BaseContextMenu.CheckboxItemIndicator
          keepMounted
          data-slot="context-menu-checkbox-indicator"
          className="ml-auto inline-flex size-4 shrink-0 items-center justify-center text-current data-[unchecked]:invisible"
        >
          <MenuCheckIcon />
        </BaseContextMenu.CheckboxItemIndicator>
      </BaseContextMenu.CheckboxItem>
    );
  },
);
ContextMenuCheckboxItem.displayName = "ContextMenuCheckboxItem";

export const ContextMenuRadioGroup = forwardRef<HTMLDivElement, ContextMenuRadioGroupProps>(
  ({ className, ...props }, ref) => (
    <BaseContextMenu.RadioGroup
      ref={ref}
      className={mergeMenuClassName("flex flex-col gap-px", className)}
      data-slot="context-menu-radio-group"
      {...props}
    />
  ),
);
ContextMenuRadioGroup.displayName = "ContextMenuRadioGroup";

export const ContextMenuRadioItem = forwardRef<HTMLDivElement, ContextMenuRadioItemProps>(
  ({ icon, closeOnClick = true, children, className, ...props }, ref) => {
    const density = useContext(ContextMenuDensityContext);
    return (
      <BaseContextMenu.RadioItem
        ref={ref as ComponentProps<typeof BaseContextMenu.RadioItem>["ref"]}
        closeOnClick={closeOnClick}
        className={mergeMenuClassName(
          cn(
            menuItemBase,
            menuItemDensities[density],
            menuItemTones.default,
            "data-[checked]:bg-hover data-[checked]:text-text-0",
          ),
          className,
        )}
        data-slot="context-menu-radio-item"
        {...props}
      >
        {icon ? (
          <span
            data-slot="context-menu-item-icon"
            className="inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
        <span className="flex-1">{children}</span>
        <BaseContextMenu.RadioItemIndicator
          keepMounted
          data-slot="context-menu-radio-indicator"
          className="ml-auto inline-flex size-4 shrink-0 items-center justify-center text-current data-[unchecked]:invisible"
        >
          <MenuCheckIcon />
        </BaseContextMenu.RadioItemIndicator>
      </BaseContextMenu.RadioItem>
    );
  },
);
ContextMenuRadioItem.displayName = "ContextMenuRadioItem";

export const ContextMenuGroup = forwardRef<HTMLDivElement, ContextMenuGroupProps>(
  ({ className, ...props }, ref) => (
    <BaseContextMenu.Group
      ref={ref}
      className={mergeMenuClassName("flex flex-col", className)}
      data-slot="context-menu-group"
      {...props}
    />
  ),
);
ContextMenuGroup.displayName = "ContextMenuGroup";

export const ContextMenuGroupLabel = forwardRef<HTMLDivElement, ContextMenuGroupLabelProps>(
  ({ className, ...props }, ref) => (
    <BaseContextMenu.GroupLabel
      ref={ref}
      className={mergeMenuClassName(
        "px-2 py-1 text-step-11 font-medium text-text-muted select-none",
        className,
      )}
      data-slot="context-menu-group-label"
      {...props}
    />
  ),
);
ContextMenuGroupLabel.displayName = "ContextMenuGroupLabel";

export const ContextMenuSeparator = forwardRef<HTMLDivElement, ContextMenuSeparatorProps>(
  ({ className, ...props }, ref) => (
    <BaseContextMenu.Separator
      ref={ref}
      className={mergeMenuClassName("my-1 h-px bg-outline-border", className)}
      data-slot="context-menu-separator"
      {...props}
    />
  ),
);
ContextMenuSeparator.displayName = "ContextMenuSeparator";

export function ContextMenuSub({ children, ...props }: ContextMenuSubProps): ReactElement {
  return (
    <BaseContextMenu.SubmenuRoot {...props}>
      <ContextMenuSubContext.Provider value={true}>{children}</ContextMenuSubContext.Provider>
    </BaseContextMenu.SubmenuRoot>
  );
}
ContextMenuSub.displayName = "ContextMenuSub";

export const ContextMenuSubTrigger = forwardRef<HTMLDivElement, ContextMenuSubTriggerProps>(
  ({ icon, children, className, ...props }, ref) => {
    const density = useContext(ContextMenuDensityContext);
    return (
      <BaseContextMenu.SubmenuTrigger
        ref={ref as ComponentProps<typeof BaseContextMenu.SubmenuTrigger>["ref"]}
        className={mergeMenuClassName(
          cn(
            menuItemBase,
            menuItemDensities[density],
            menuItemTones.default,
            "data-[popup-open]:bg-hover data-[popup-open]:text-text-0",
          ),
          className,
        )}
        data-slot="context-menu-sub-trigger"
        {...props}
      >
        {icon ? (
          <span
            data-slot="context-menu-item-icon"
            className="inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
        {children}
        <MenuChevronRightIcon />
      </BaseContextMenu.SubmenuTrigger>
    );
  },
);
ContextMenuSubTrigger.displayName = "ContextMenuSubTrigger";

export const ContextMenuShortcut = forwardRef<HTMLSpanElement, ContextMenuShortcutProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "ml-auto pl-4 font-mono text-step-11 text-text-muted tracking-wide shrink-0",
        className,
      )}
      data-slot="context-menu-shortcut"
      {...props}
    />
  ),
);
ContextMenuShortcut.displayName = "ContextMenuShortcut";
