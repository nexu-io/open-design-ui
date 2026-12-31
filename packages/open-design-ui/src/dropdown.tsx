/**
 * Dropdown — action menu built on Base UI Menu with Open Design UI semantic tokens,
 * aligned with v33 pill triggers, split-button groups, checkbox & radio selection items,
 * shared detached handles (`createDropdownHandle`), and click/hover trigger modes.
 */

import { Menu as BaseMenu } from "@base-ui/react/menu";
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
  type MouseEventHandler,
  type MutableRefObject,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefAttributes,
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

export type DropdownPlacement =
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

export type DropdownItemTone = MenuItemTone;
export type DropdownTriggerMode = "click" | "hover";
export type DropdownDensity = MenuDensity;

/** Detached menu handle for sharing one popup surface across many list/card triggers. */
export type DropdownHandle<Payload = unknown> = BaseMenu.Handle<Payload>;

/** Creates a typed handle shared by a single `<Dropdown handle={h}>` and multiple `<DropdownTrigger handle={h} payload={...}>`. */
export const createDropdownHandle = BaseMenu.createHandle;

export interface DropdownProps<Payload = unknown> extends BaseMenu.Root.Props<Payload> {
  /** Opens the menu on click (default) or on pointer hover via Base UI `openOnHover`. */
  triggerMode?: DropdownTriggerMode;
}

export interface DropdownTriggerProps<Payload = unknown>
  extends Omit<BaseMenu.Trigger.Props<Payload>, "ref"> {
  /** Size of the built-in trigger. Custom render elements supply their own styles. */
  size?: "sm" | "md";
  "data-preview-state"?: PreviewState;
}

export interface DropdownSplitProps extends HTMLAttributes<HTMLDivElement> {
  /** Convenience primary action button label (when provided without custom children). */
  primary?: ReactNode;
  /** Click handler for the convenience primary action button. */
  onPrimaryClick?: MouseEventHandler<HTMLButtonElement>;
  /** Disables the convenience primary action button and trailing trigger. */
  disabled?: boolean;
  /** Accessible label for the trailing dropdown trigger when using `primary`. */
  triggerLabel?: string;
  /** Icon rendered inside the trailing dropdown trigger when using `primary`. */
  triggerIcon?: ReactNode;
  /** Preview state forwarded to convenience buttons. */
  "data-preview-state"?: PreviewState;
}

export interface DropdownContentProps extends Omit<BaseMenu.Popup.Props, "ref"> {
  /** Shorthand placement mapped to Base UI `side` and `align`. */
  placement?: DropdownPlacement;
  /** Vertical row density: `"default"` (36px option height) or `"compact"` (24px editor menus). */
  density?: DropdownDensity;
  /** Set `false` to mount the menu inline next to its owner (e.g. shadow DOM or scoped overlays) instead of `document.body`. */
  portal?: boolean;
  /** Explicit theme scope forwarded to the portal positioner; auto-detected from ancestor `[data-theme]` / `.dark` when omitted. */
  "data-theme"?: string;
  side?: BaseMenu.Positioner.Props["side"];
  align?: BaseMenu.Positioner.Props["align"];
  sideOffset?: BaseMenu.Positioner.Props["sideOffset"];
  alignOffset?: BaseMenu.Positioner.Props["alignOffset"];
  collisionBoundary?: BaseMenu.Positioner.Props["collisionBoundary"];
  collisionPadding?: BaseMenu.Positioner.Props["collisionPadding"];
  collisionAvoidance?: BaseMenu.Positioner.Props["collisionAvoidance"];
  sticky?: BaseMenu.Positioner.Props["sticky"];
  anchor?: BaseMenu.Positioner.Props["anchor"];
  positionMethod?: BaseMenu.Positioner.Props["positionMethod"];
  positionerClassName?: BaseMenu.Positioner.Props["className"];
  container?: BaseMenu.Portal.Props["container"];
  keepMounted?: BaseMenu.Portal.Props["keepMounted"];
}

export interface DropdownItemProps extends Omit<BaseMenu.Item.Props, "ref"> {
  tone?: DropdownItemTone;
  icon?: ReactNode;
  shortcut?: ReactNode;
  "data-preview-state"?: PreviewState;
}

export interface DropdownCheckboxItemProps extends Omit<BaseMenu.CheckboxItem.Props, "ref"> {
  icon?: ReactNode;
  shortcut?: ReactNode;
  "data-preview-state"?: PreviewState;
}

export type DropdownRadioGroupProps = Omit<BaseMenu.RadioGroup.Props, "ref">;

export interface DropdownRadioItemProps extends Omit<BaseMenu.RadioItem.Props, "ref"> {
  icon?: ReactNode;
  "data-preview-state"?: PreviewState;
}

export type DropdownGroupProps = Omit<BaseMenu.Group.Props, "ref">;
export type DropdownGroupLabelProps = Omit<BaseMenu.GroupLabel.Props, "ref">;
export type DropdownSeparatorProps = Omit<BaseMenu.Separator.Props, "ref">;
export type DropdownSubProps = BaseMenu.SubmenuRoot.Props;

export interface DropdownSubTriggerProps extends Omit<BaseMenu.SubmenuTrigger.Props, "ref"> {
  icon?: ReactNode;
  "data-preview-state"?: PreviewState;
}

export type DropdownShortcutProps = HTMLAttributes<HTMLSpanElement>;

type PhysicalSide = "top" | "bottom" | "left" | "right";
type Alignment = "start" | "center" | "end";

/** Maps a 12-way placement shorthand to Base UI's `side` and `align` props. */
export function resolveDropdownPlacement(placement: DropdownPlacement): {
  side: PhysicalSide;
  align: Alignment;
} {
  const [side, align] = placement.split("-") as [PhysicalSide, "start" | "end" | undefined];
  return { side, align: align ?? "center" };
}

interface DropdownRootContextValue {
  triggerMode: DropdownTriggerMode;
  isOpen: boolean;
  triggerAnchorRef: MutableRefObject<HTMLElement | null> | null;
  triggerEpoch: number;
}

const DropdownSubContext = createContext(false);
const DropdownRootContext = createContext<DropdownRootContextValue>({
  triggerMode: "click",
  isOpen: false,
  triggerAnchorRef: null,
  triggerEpoch: 0,
});
const DropdownSplitContext = createContext(false);
const DropdownDensityContext = createContext<DropdownDensity>("default");
const DropdownThemeContext = createContext<string | undefined>(undefined);

const dropdownTriggerFocus = cn(
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-ring",
);

const dropdownTriggerBase = cn(
  "font-sans inline-flex items-center justify-center gap-1 min-h-[38px] px-3.5 py-[7px] rounded-full text-step-14 font-medium whitespace-nowrap select-none cursor-pointer",
  "bg-bg-0 text-text-0 border border-outline-border",
  "transition-[background-color,border-color,color,transform,scale] ease-out-quint duration-press",
  "disabled:bg-disabled disabled:text-foreground-disabled disabled:cursor-not-allowed",
  "data-[popup-open]:border-transparent data-[popup-open]:bg-hover data-[popup-open]:text-text-0",
  "enabled:hover:bg-hover enabled:hover:text-text-0 data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
  // Base UI moves focus to the popup on pointer down. Press immediately and ease back on blur.
  "enabled:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
  "enabled:active:duration-0 data-[preview-state=active]:duration-0",
  "outline-hidden [&>svg]:size-4 [&>svg]:shrink-0",
  dropdownTriggerFocus,
);

function MoreLineIcon() {
  return (
    <svg
      className="size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M4.5 10.5C3.675 10.5 3 11.175 3 12C3 12.825 3.675 13.5 4.5 13.5C5.325 13.5 6 12.825 6 12C6 11.175 5.325 10.5 4.5 10.5ZM19.5 10.5C18.675 10.5 18 11.175 18 12C18 12.825 18.675 13.5 19.5 13.5C20.325 13.5 21 12.825 21 12C21 11.175 20.325 10.5 19.5 10.5ZM12 10.5C11.175 10.5 10.5 11.175 10.5 12C10.5 12.825 11.175 13.5 12 13.5C12.825 13.5 13.5 12.825 13.5 12C13.5 11.175 12.825 10.5 12 10.5Z" />
    </svg>
  );
}

export function Dropdown<Payload = unknown>({
  triggerMode = "click",
  open,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: DropdownProps<Payload>): ReactElement {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(Boolean(defaultOpen));
  const [triggerEpoch, setTriggerEpoch] = useState(0);
  const triggerAnchorRef = useRef<HTMLElement | null>(null);
  const isOpen = open !== undefined ? open : uncontrolledOpen;

  const handleOpenChange: DropdownProps<Payload>["onOpenChange"] = (next, details) => {
    const triggerEl = (details as { trigger?: Element } | undefined)?.trigger;
    if (triggerEl instanceof HTMLElement) {
      triggerAnchorRef.current = triggerEl;
      setTriggerEpoch((count) => count + 1);
    }
    if (open === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next, details);
  };

  const rootContext = useMemo(
    () => ({ triggerMode, isOpen, triggerAnchorRef, triggerEpoch }),
    [triggerMode, isOpen, triggerEpoch],
  );
  return (
    <DropdownRootContext.Provider value={rootContext}>
      <BaseMenu.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={handleOpenChange}
        {...props}
      >
        {children}
      </BaseMenu.Root>
    </DropdownRootContext.Provider>
  );
}
Dropdown.displayName = "Dropdown";

function DropdownTriggerImpl<Payload = unknown>(
  {
    className,
    render,
    size = "md",
    openOnHover,
    closeDelay,
    disabled,
    ...props
  }: DropdownTriggerProps<Payload>,
  ref: Ref<HTMLButtonElement>,
) {
  const { triggerMode, triggerAnchorRef } = useContext(DropdownRootContext);
  const inSplit = useContext(DropdownSplitContext);
  const resolvedOpenOnHover = openOnHover ?? (triggerMode === "hover" ? true : undefined);
  const resolvedCloseDelay = closeDelay ?? (resolvedOpenOnHover ? 160 : undefined);
  const mergedRef = useCallback(
    (node: HTMLButtonElement | null) => assignAnchorRef(triggerAnchorRef, ref, node),
    [triggerAnchorRef, ref],
  );

  return (
    <BaseMenu.Trigger
      ref={mergedRef as ComponentProps<typeof BaseMenu.Trigger>["ref"]}
      render={render}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      openOnHover={resolvedOpenOnHover}
      closeDelay={resolvedCloseDelay}
      className={
        render
          ? className
          : mergeMenuClassName(
              cn(
                dropdownTriggerBase,
                size === "sm" && "h-8 min-h-8 rounded-xl px-3 text-step-13",
                inSplit && "rounded-l-none border-l-0",
              ),
              className,
            )
      }
      data-slot="dropdown-trigger"
      {...props}
      data-odui-component="dropdown"
    />
  );
}

export const DropdownTrigger = forwardRef(DropdownTriggerImpl) as (<Payload = unknown>(
  props: DropdownTriggerProps<Payload> & RefAttributes<HTMLButtonElement>,
) => ReactElement) & { displayName?: string };
DropdownTrigger.displayName = "DropdownTrigger";

export const DropdownSplit = forwardRef<HTMLDivElement, DropdownSplitProps>(
  (
    {
      primary,
      onPrimaryClick,
      disabled,
      triggerLabel = "More actions",
      triggerIcon,
      className,
      children,
      "data-preview-state": previewState,
      ...props
    },
    ref,
  ) => (
    <DropdownSplitContext.Provider value={true}>
      <div
        ref={ref}
        data-slot="dropdown-split"
        className={cn(
          "inline-flex items-stretch",
          "[&>*:first-child]:rounded-r-none [&>*:last-child]:rounded-l-none [&>*:last-child]:border-l-0",
          className,
        )}
        {...props}
        data-odui-component="dropdown"
      >
        {children !== undefined ? (
          children
        ) : (
          <>
            <button
              type="button"
              disabled={disabled}
              aria-disabled={disabled || undefined}
              onClick={onPrimaryClick}
              data-slot="dropdown-split-primary"
              data-preview-state={disabled ? undefined : previewState}
              className={cn(dropdownTriggerBase, "rounded-r-none")}
            >
              {primary}
            </button>
            <DropdownTrigger
              disabled={disabled}
              aria-label={triggerLabel}
              data-preview-state={disabled ? undefined : previewState}
            >
              {triggerIcon ?? <MoreLineIcon />}
            </DropdownTrigger>
          </>
        )}
      </div>
    </DropdownSplitContext.Provider>
  ),
);
DropdownSplit.displayName = "DropdownSplit";

export const DropdownContent = forwardRef<HTMLDivElement, DropdownContentProps>(
  (
    {
      placement,
      density: densityProp,
      portal = true,
      "data-theme": explicitTheme,
      side,
      align,
      sideOffset,
      alignOffset,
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
    const { isOpen, triggerAnchorRef, triggerEpoch } = useContext(DropdownRootContext);
    const isSubmenu = useContext(DropdownSubContext);
    const parentDensity = useContext(DropdownDensityContext);
    const parentTheme = useContext(DropdownThemeContext);
    const density = densityProp ?? parentDensity;
    const resolvedPlacement = placement ? resolveDropdownPlacement(placement) : undefined;
    const resolvedSide = side ?? resolvedPlacement?.side ?? (isSubmenu ? undefined : "bottom");
    const resolvedAlign = align ?? resolvedPlacement?.align ?? (isSubmenu ? undefined : "start");
    // Submenu anchors to its trigger item inside the parent popup (4px padding + 1px border),
    // so 9px produces an exact 4px outer gap between the parent menu and submenu panels.
    const resolvedSideOffset = sideOffset ?? (isSubmenu ? 9 : 4);
    const resolvedAlignOffset = alignOffset ?? (isSubmenu ? -5 : 0);

    const inlineHostRef = useRef<HTMLDivElement>(null);
    const shouldObserveTheme =
      portal && explicitTheme === undefined && !isSubmenu && isOpen && triggerAnchorRef !== null;
    const { theme: inheritedTheme } = usePortalTheme<HTMLElement>(
      shouldObserveTheme,
      triggerAnchorRef ?? undefined,
      triggerEpoch,
    );
    const resolvedTheme = explicitTheme ?? (portal ? (inheritedTheme ?? parentTheme) : undefined);
    const resolvedContainer = portal ? container : inlineHostRef;

    return (
      <DropdownDensityContext.Provider value={density}>
        <DropdownThemeContext.Provider value={resolvedTheme}>
          {portal ? null : <div ref={inlineHostRef} style={INLINE_PORTAL_HOST_STYLE} />}
          <BaseMenu.Portal
            container={resolvedContainer}
            keepMounted={keepMounted}
            style={portal ? undefined : INLINE_PORTAL_HOST_STYLE}
          >
            <BaseMenu.Positioner
              data-theme={resolvedTheme}
              side={resolvedSide}
              align={resolvedAlign}
              sideOffset={resolvedSideOffset}
              alignOffset={resolvedAlignOffset}
              collisionBoundary={collisionBoundary}
              collisionPadding={collisionPadding}
              collisionAvoidance={collisionAvoidance}
              sticky={sticky}
              anchor={anchor}
              positionMethod={positionMethod}
              className={mergeMenuClassName("z-50 outline-hidden", positionerClassName)}
              data-slot="dropdown-positioner"
            >
              <BaseMenu.Popup
                ref={ref}
                data-theme={explicitTheme}
                data-density={density}
                className={mergeMenuClassName(
                  cn(menuContentBase, density === "compact" && "text-step-12"),
                  className,
                )}
                data-slot="dropdown"
                {...popupProps}
                data-odui-component="dropdown"
              >
                {children}
              </BaseMenu.Popup>
            </BaseMenu.Positioner>
          </BaseMenu.Portal>
        </DropdownThemeContext.Provider>
      </DropdownDensityContext.Provider>
    );
  },
);
DropdownContent.displayName = "DropdownContent";

export const DropdownItem = forwardRef<HTMLDivElement, DropdownItemProps>(
  ({ tone = "default", icon, shortcut, children, className, ...props }, ref) => {
    const density = useContext(DropdownDensityContext);
    return (
      <BaseMenu.Item
        ref={ref as ComponentProps<typeof BaseMenu.Item>["ref"]}
        className={mergeMenuClassName(
          cn(menuItemBase, menuItemDensities[density], menuItemTones[tone]),
          className,
        )}
        data-slot="dropdown-item"
        data-tone={tone}
        {...props}
      >
        {icon ? (
          <span
            data-slot="dropdown-item-icon"
            className="inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
        {children}
        {shortcut !== undefined && shortcut !== null && shortcut !== false ? (
          <DropdownShortcut>{shortcut}</DropdownShortcut>
        ) : null}
      </BaseMenu.Item>
    );
  },
);
DropdownItem.displayName = "DropdownItem";

export const DropdownCheckboxItem = forwardRef<HTMLDivElement, DropdownCheckboxItemProps>(
  ({ icon, shortcut, closeOnClick = false, children, className, ...props }, ref) => {
    const density = useContext(DropdownDensityContext);
    return (
      <BaseMenu.CheckboxItem
        ref={ref as ComponentProps<typeof BaseMenu.CheckboxItem>["ref"]}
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
        data-slot="dropdown-checkbox-item"
        {...props}
      >
        {icon ? (
          <span
            data-slot="dropdown-item-icon"
            className="inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
        <span className="flex-1">{children}</span>
        {shortcut !== undefined && shortcut !== null && shortcut !== false ? (
          <DropdownShortcut>{shortcut}</DropdownShortcut>
        ) : null}
        <BaseMenu.CheckboxItemIndicator
          keepMounted
          data-slot="dropdown-checkbox-indicator"
          className="ml-auto inline-flex size-4 shrink-0 items-center justify-center text-current data-[unchecked]:invisible"
        >
          <MenuCheckIcon />
        </BaseMenu.CheckboxItemIndicator>
      </BaseMenu.CheckboxItem>
    );
  },
);
DropdownCheckboxItem.displayName = "DropdownCheckboxItem";

export const DropdownRadioGroup = forwardRef<HTMLDivElement, DropdownRadioGroupProps>(
  ({ className, ...props }, ref) => (
    <BaseMenu.RadioGroup
      ref={ref}
      className={mergeMenuClassName("flex flex-col gap-px", className)}
      data-slot="dropdown-radio-group"
      {...props}
    />
  ),
);
DropdownRadioGroup.displayName = "DropdownRadioGroup";

export const DropdownRadioItem = forwardRef<HTMLDivElement, DropdownRadioItemProps>(
  ({ icon, closeOnClick = true, children, className, ...props }, ref) => {
    const density = useContext(DropdownDensityContext);
    return (
      <BaseMenu.RadioItem
        ref={ref as ComponentProps<typeof BaseMenu.RadioItem>["ref"]}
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
        data-slot="dropdown-radio-item"
        {...props}
      >
        {icon ? (
          <span
            data-slot="dropdown-item-icon"
            className="inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
        <span className="flex-1">{children}</span>
        <BaseMenu.RadioItemIndicator
          keepMounted
          data-slot="dropdown-radio-indicator"
          className="ml-auto inline-flex size-4 shrink-0 items-center justify-center text-current data-[unchecked]:invisible"
        >
          <MenuCheckIcon />
        </BaseMenu.RadioItemIndicator>
      </BaseMenu.RadioItem>
    );
  },
);
DropdownRadioItem.displayName = "DropdownRadioItem";

export const DropdownGroup = forwardRef<HTMLDivElement, DropdownGroupProps>(
  ({ className, ...props }, ref) => (
    <BaseMenu.Group
      ref={ref}
      className={mergeMenuClassName("flex flex-col", className)}
      data-slot="dropdown-group"
      {...props}
    />
  ),
);
DropdownGroup.displayName = "DropdownGroup";

export const DropdownGroupLabel = forwardRef<HTMLDivElement, DropdownGroupLabelProps>(
  ({ className, ...props }, ref) => (
    <BaseMenu.GroupLabel
      ref={ref}
      className={mergeMenuClassName(
        "px-2 py-1 text-step-11 font-medium text-text-muted select-none",
        className,
      )}
      data-slot="dropdown-group-label"
      {...props}
    />
  ),
);
DropdownGroupLabel.displayName = "DropdownGroupLabel";

export const DropdownSeparator = forwardRef<HTMLDivElement, DropdownSeparatorProps>(
  ({ className, ...props }, ref) => (
    <BaseMenu.Separator
      ref={ref}
      className={mergeMenuClassName("my-1 h-px bg-outline-border", className)}
      data-slot="dropdown-separator"
      {...props}
    />
  ),
);
DropdownSeparator.displayName = "DropdownSeparator";

export function DropdownSub({ children, ...props }: DropdownSubProps): ReactElement {
  return (
    <BaseMenu.SubmenuRoot {...props}>
      <DropdownSubContext.Provider value={true}>{children}</DropdownSubContext.Provider>
    </BaseMenu.SubmenuRoot>
  );
}
DropdownSub.displayName = "DropdownSub";

export const DropdownSubTrigger = forwardRef<HTMLDivElement, DropdownSubTriggerProps>(
  ({ icon, children, className, ...props }, ref) => {
    const density = useContext(DropdownDensityContext);
    return (
      <BaseMenu.SubmenuTrigger
        ref={ref as ComponentProps<typeof BaseMenu.SubmenuTrigger>["ref"]}
        className={mergeMenuClassName(
          cn(
            menuItemBase,
            menuItemDensities[density],
            menuItemTones.default,
            "data-[popup-open]:bg-hover data-[popup-open]:text-text-0",
          ),
          className,
        )}
        data-slot="dropdown-sub-trigger"
        {...props}
      >
        {icon ? (
          <span
            data-slot="dropdown-item-icon"
            className="inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
        {children}
        <MenuChevronRightIcon />
      </BaseMenu.SubmenuTrigger>
    );
  },
);
DropdownSubTrigger.displayName = "DropdownSubTrigger";

export const DropdownShortcut = forwardRef<HTMLSpanElement, DropdownShortcutProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "ml-auto pl-4 font-mono text-step-11 text-text-muted tracking-wide shrink-0",
        className,
      )}
      data-slot="dropdown-shortcut"
      {...props}
    />
  ),
);
DropdownShortcut.displayName = "DropdownShortcut";
