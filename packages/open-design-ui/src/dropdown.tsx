/**
 * Dropdown — action menu built on Base UI Menu with Open Design UI semantic tokens,
 * aligned with v33 pill triggers, split-button groups, radio selection items, and
 * click/hover trigger modes.
 */

import { Menu as BaseMenu } from "@base-ui/react/menu";
import {
  createContext,
  forwardRef,
  useContext,
  useMemo,
  type ComponentProps,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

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

export type DropdownItemTone = "default" | "danger";
export type DropdownTriggerMode = "click" | "hover";

export interface DropdownProps<Payload = unknown> extends BaseMenu.Root.Props<Payload> {
  /** Opens the menu on click (default) or on pointer hover via Base UI `openOnHover`. */
  triggerMode?: DropdownTriggerMode;
}

export interface DropdownTriggerProps extends Omit<BaseMenu.Trigger.Props, "ref"> {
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

const DropdownSubContext = createContext(false);
const DropdownRootContext = createContext<{ triggerMode: DropdownTriggerMode }>({
  triggerMode: "click",
});
const DropdownSplitContext = createContext(false);

function mergeClassName<State>(
  base: string,
  className?: string | ((state: State) => string | undefined),
): string | ((state: State) => string | undefined) {
  if (typeof className === "function") {
    return (state) => cn(base, className(state));
  }
  return cn(base, className);
}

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

const dropdownContentBase = cn(
  "min-w-32 p-1 rounded-(--r4) bg-raised border border-outline-border shadow-none text-text-0 font-sans text-step-14 font-medium outline-hidden",
  "transition-[opacity,transform] ease-out-quint duration-open data-[ending-style]:duration-close",
  "data-[starting-style]:opacity-0 data-[starting-style]:scale-[0.97]",
  "data-[ending-style]:opacity-0 data-[ending-style]:scale-[0.97]",
);

const dropdownItemFocus = cn(
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:-outline-offset-2 data-[preview-state=focus]:outline-ring",
);

const dropdownItemBase = cn(
  "flex h-(--od-option-height) w-full shrink-0 items-center gap-1 px-2 rounded-(--r3) text-step-13 font-normal text-left whitespace-nowrap select-none cursor-pointer outline-hidden",
  "transition-[background-color,color] ease-out-quint duration-press",
  "data-[disabled]:bg-transparent data-[disabled]:text-foreground-disabled data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none",
  dropdownItemFocus,
);

const dropdownItemTones: Record<DropdownItemTone, string> = {
  default: cn(
    "text-text-0",
    "data-[highlighted]:bg-hover data-[highlighted]:text-text-0",
    "hover:bg-hover hover:text-text-0 data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
    "active:bg-press data-[preview-state=active]:bg-press",
  ),
  danger: cn(
    "text-danger-ink",
    "data-[highlighted]:bg-(--od-danger-soft) data-[highlighted]:text-danger-ink",
    "hover:bg-(--od-danger-soft) hover:text-danger-ink data-[preview-state=hover]:bg-(--od-danger-soft) data-[preview-state=hover]:text-danger-ink",
    "active:brightness-95 data-[preview-state=active]:brightness-95",
  ),
};

function ChevronRightIcon() {
  return (
    <svg
      className="ml-auto size-3.5 shrink-0 text-text-muted"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 3.5L10.5 8L6 12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      className="size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9.9997 15.1709L19.1921 5.97852L20.6063 7.39273L9.9997 17.9993L3.63574 11.6354L5.04996 10.2212L9.9997 15.1709Z" />
    </svg>
  );
}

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
  children,
  ...props
}: DropdownProps<Payload>): ReactElement {
  const rootContext = useMemo(() => ({ triggerMode }), [triggerMode]);
  return (
    <DropdownRootContext.Provider value={rootContext}>
      <BaseMenu.Root {...props}>{children}</BaseMenu.Root>
    </DropdownRootContext.Provider>
  );
}
Dropdown.displayName = "Dropdown";

export const DropdownTrigger = forwardRef<HTMLButtonElement, DropdownTriggerProps>(
  ({ className, render, size = "md", openOnHover, closeDelay, disabled, ...props }, ref) => {
    const { triggerMode } = useContext(DropdownRootContext);
    const inSplit = useContext(DropdownSplitContext);
    const resolvedOpenOnHover = openOnHover ?? (triggerMode === "hover" ? true : undefined);
    const resolvedCloseDelay = closeDelay ?? (resolvedOpenOnHover ? 160 : undefined);

    return (
      <BaseMenu.Trigger
        ref={ref as ComponentProps<typeof BaseMenu.Trigger>["ref"]}
        render={render}
        disabled={disabled}
        aria-disabled={disabled || undefined}
        openOnHover={resolvedOpenOnHover}
        closeDelay={resolvedCloseDelay}
        className={
          render
            ? className
            : mergeClassName(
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
  },
);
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
    const isSubmenu = useContext(DropdownSubContext);
    const resolvedPlacement = placement ? resolveDropdownPlacement(placement) : undefined;
    const resolvedSide = side ?? resolvedPlacement?.side ?? (isSubmenu ? undefined : "bottom");
    const resolvedAlign = align ?? resolvedPlacement?.align ?? (isSubmenu ? undefined : "start");
    const resolvedSideOffset = sideOffset ?? 4;
    const resolvedAlignOffset = alignOffset ?? (isSubmenu ? -4 : 0);

    return (
      <BaseMenu.Portal container={container} keepMounted={keepMounted}>
        <BaseMenu.Positioner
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
          className={mergeClassName("z-50 outline-hidden", positionerClassName)}
          data-slot="dropdown-positioner"
        >
          <BaseMenu.Popup
            ref={ref}
            className={mergeClassName(dropdownContentBase, className)}
            data-slot="dropdown"
            {...popupProps}
            data-odui-component="dropdown"
          >
            {children}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    );
  },
);
DropdownContent.displayName = "DropdownContent";

export const DropdownItem = forwardRef<HTMLDivElement, DropdownItemProps>(
  ({ tone = "default", icon, shortcut, children, className, ...props }, ref) => (
    <BaseMenu.Item
      ref={ref as ComponentProps<typeof BaseMenu.Item>["ref"]}
      className={mergeClassName(cn(dropdownItemBase, dropdownItemTones[tone]), className)}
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
  ),
);
DropdownItem.displayName = "DropdownItem";

export const DropdownRadioGroup = forwardRef<HTMLDivElement, DropdownRadioGroupProps>(
  ({ className, ...props }, ref) => (
    <BaseMenu.RadioGroup
      ref={ref}
      className={mergeClassName("flex flex-col gap-px", className)}
      data-slot="dropdown-radio-group"
      {...props}
    />
  ),
);
DropdownRadioGroup.displayName = "DropdownRadioGroup";

export const DropdownRadioItem = forwardRef<HTMLDivElement, DropdownRadioItemProps>(
  ({ icon, closeOnClick = true, children, className, ...props }, ref) => (
    <BaseMenu.RadioItem
      ref={ref as ComponentProps<typeof BaseMenu.RadioItem>["ref"]}
      closeOnClick={closeOnClick}
      className={mergeClassName(
        cn(dropdownItemBase, dropdownItemTones.default, "data-[checked]:bg-hover data-[checked]:text-text-0"),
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
        <CheckIcon />
      </BaseMenu.RadioItemIndicator>
    </BaseMenu.RadioItem>
  ),
);
DropdownRadioItem.displayName = "DropdownRadioItem";

export const DropdownGroup = forwardRef<HTMLDivElement, DropdownGroupProps>(
  ({ className, ...props }, ref) => (
    <BaseMenu.Group
      ref={ref}
      className={mergeClassName("flex flex-col", className)}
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
      className={mergeClassName(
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
      className={mergeClassName("my-1 h-px bg-outline-border", className)}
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
  ({ icon, children, className, ...props }, ref) => (
    <BaseMenu.SubmenuTrigger
      ref={ref as ComponentProps<typeof BaseMenu.SubmenuTrigger>["ref"]}
      className={mergeClassName(
        cn(
          dropdownItemBase,
          dropdownItemTones.default,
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
      <ChevronRightIcon />
    </BaseMenu.SubmenuTrigger>
  ),
);
DropdownSubTrigger.displayName = "DropdownSubTrigger";

export const DropdownShortcut = forwardRef<HTMLSpanElement, DropdownShortcutProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn("ml-auto pl-4 font-mono text-step-11 text-text-muted tracking-wide shrink-0", className)}
      data-slot="dropdown-shortcut"
      {...props}
    />
  ),
);
DropdownShortcut.displayName = "DropdownShortcut";
