/**
 * Dropdown — action menu built on Base UI Menu with Open Design UI semantic tokens.
 *
 * Wraps `@base-ui/react/menu` while preserving full keyboard navigation, roving
 * focus, submenu support, and portal positioning. Every interactive state on
 * `DropdownTrigger`, `DropdownItem`, and `DropdownSubTrigger` is paired with a
 * CSS-only `data-[preview-state=hover|active|focus]` look for visual inspection.
 */

import { Menu as BaseMenu } from "@base-ui/react/menu";
import {
  createContext,
  forwardRef,
  useContext,
  type ComponentProps,
  type HTMLAttributes,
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

export type DropdownProps<Payload = unknown> = BaseMenu.Root.Props<Payload>;

export interface DropdownTriggerProps extends Omit<BaseMenu.Trigger.Props, "ref"> {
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
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-1 data-[preview-state=focus]:outline-accent",
);

const dropdownTriggerBase = cn(
  "font-sans inline-flex items-center justify-center gap-1.5 h-ctl px-3 rounded-md text-step-12 font-medium whitespace-nowrap select-none cursor-pointer",
  "bg-bg-0 text-text-1 border border-border-strong",
  "transition-[background-color,border-color,color,transform] ease-out-quint duration-press",
  "disabled:opacity-40 disabled:cursor-not-allowed",
  "data-[popup-open]:bg-hover data-[popup-open]:text-text-0",
  "enabled:hover:bg-hover enabled:hover:text-text-0 data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
  "enabled:active:scale-[0.98] data-[preview-state=active]:scale-[0.98]",
  "outline-hidden",
  dropdownTriggerFocus,
);

const dropdownContentBase = cn(
  "min-w-32 p-1 rounded-lg bg-raised border border-border shadow-menu text-text-1 font-sans text-step-12 outline-hidden",
  "transition-[opacity,transform] ease-out-quint duration-open data-[ending-style]:duration-close",
  "data-[starting-style]:opacity-0 data-[starting-style]:scale-[0.97]",
  "data-[ending-style]:opacity-0 data-[ending-style]:scale-[0.97]",
);

const dropdownItemFocus = cn(
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:-outline-offset-2 data-[preview-state=focus]:outline-accent",
);

const dropdownItemBase = cn(
  "flex w-full items-center gap-2 min-h-ctl px-2 py-1 rounded-md text-step-12 font-medium text-left whitespace-nowrap select-none cursor-pointer outline-hidden",
  "transition-[background-color,color] ease-out-quint duration-press",
  "data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none",
  dropdownItemFocus,
);

const dropdownItemTones: Record<DropdownItemTone, string> = {
  default: cn(
    "text-text-1",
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

export function Dropdown<Payload = unknown>(props: DropdownProps<Payload>): ReactElement {
  return <BaseMenu.Root {...props} />;
}
Dropdown.displayName = "Dropdown";

export const DropdownTrigger = forwardRef<HTMLButtonElement, DropdownTriggerProps>(
  ({ className, render, ...props }, ref) => (
    <BaseMenu.Trigger
      ref={ref as ComponentProps<typeof BaseMenu.Trigger>["ref"]}
      render={render}
      className={render ? className : mergeClassName(dropdownTriggerBase, className)}
      data-slot="dropdown-trigger"
      {...props}
      data-odui-component="dropdown"
    />
  ),
);
DropdownTrigger.displayName = "DropdownTrigger";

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
          className="inline-flex size-4 shrink-0 items-center justify-center"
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
      className={mergeClassName("my-1 h-px bg-border", className)}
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
          className="inline-flex size-4 shrink-0 items-center justify-center"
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
