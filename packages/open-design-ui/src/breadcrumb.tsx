/**
 * Breadcrumb — hierarchical path navigation wearing Open Design UI's semantic
 * tokens. Composable primitives keep link semantics, chevron separators,
 * inline dropdown menus, expandable ellipsis, and `aria-current="page"`
 * consistent across light and dark themes.
 */

import {
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type LiHTMLAttributes,
  type OlHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

function ChevronRightIcon() {
  return (
    <svg
      className="size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M13.1717 12.0007L8.22192 7.05093L9.63614 5.63672L16.0001 12.0007L9.63614 18.3646L8.22192 16.9504L13.1717 12.0007Z" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg
      className="size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M11.9999 13.1714L16.9497 8.22168L18.3639 9.63589L11.9999 15.9999L5.63599 9.63589L7.0502 8.22168L11.9999 13.1714Z" />
    </svg>
  );
}

function EllipsisDotsIcon() {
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

const DEFAULT_BREADCRUMB_SEPARATOR = <ChevronRightIcon />;

const BreadcrumbSeparatorContext = createContext<ReactNode>(DEFAULT_BREADCRUMB_SEPARATOR);

const breadcrumbFocus = cn(
  "outline-hidden",
  "focus-visible:text-text-0 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:text-text-0 data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-ring",
);

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  /** Default separator rendered by `BreadcrumbSeparator` when it has no children. */
  separator?: ReactNode;
}

export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(
  ({ separator = DEFAULT_BREADCRUMB_SEPARATOR, className, children, ...props }, ref) => {
    return (
      <BreadcrumbSeparatorContext.Provider value={separator}>
        <nav
          ref={ref}
          aria-label="Breadcrumb"
          className={cn("font-sans", className)}
          data-slot="breadcrumb"
          {...props}
          data-odui-component="breadcrumb"
        >
          {children}
        </nav>
      </BreadcrumbSeparatorContext.Provider>
    );
  },
);
Breadcrumb.displayName = "Breadcrumb";

export type BreadcrumbListProps = OlHTMLAttributes<HTMLOListElement>;

export const BreadcrumbList = forwardRef<HTMLOListElement, BreadcrumbListProps>(
  ({ className, ...props }, ref) => {
    return (
      <ol
        ref={ref}
        className={cn(
          "m-0 p-0 list-none flex flex-wrap items-center gap-x-2 gap-y-1",
          "font-sans text-step-13 font-normal text-text-2 break-words",
          className,
        )}
        data-slot="breadcrumb-list"
        {...props}
      />
    );
  },
);
BreadcrumbList.displayName = "BreadcrumbList";

export type BreadcrumbItemProps = LiHTMLAttributes<HTMLLIElement>;

export const BreadcrumbItem = forwardRef<HTMLLIElement, BreadcrumbItemProps>(
  ({ className, ...props }, ref) => {
    return (
      <li
        ref={ref}
        className={cn("inline-flex items-center gap-1.5", className)}
        data-slot="breadcrumb-item"
        {...props}
      />
    );
  },
);
BreadcrumbItem.displayName = "BreadcrumbItem";

export interface BreadcrumbLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  "data-preview-state"?: PreviewState;
}

export const BreadcrumbLink = forwardRef<HTMLAnchorElement, BreadcrumbLinkProps>(
  ({ className, ...props }, ref) => {
    return (
      <a
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-sm text-inherit no-underline",
          "transition-colors ease-out-quint duration-press",
          "hover:text-text-0",
          "data-[preview-state=hover]:text-text-0",
          "active:text-text-0 data-[preview-state=active]:text-text-0",
          breadcrumbFocus,
          className,
        )}
        data-slot="breadcrumb-link"
        {...props}
      />
    );
  },
);
BreadcrumbLink.displayName = "BreadcrumbLink";

export type BreadcrumbPageProps = HTMLAttributes<HTMLSpanElement>;

export const BreadcrumbPage = forwardRef<HTMLSpanElement, BreadcrumbPageProps>(
  ({ className, ...props }, ref) => {
    return (
      <span
        ref={ref}
        role="link"
        aria-disabled="true"
        aria-current="page"
        className={cn("inline-flex items-center gap-1.5 font-medium text-text-0", className)}
        data-slot="breadcrumb-page"
        {...props}
      />
    );
  },
);
BreadcrumbPage.displayName = "BreadcrumbPage";

export type BreadcrumbSeparatorProps = LiHTMLAttributes<HTMLLIElement>;

export const BreadcrumbSeparator = forwardRef<HTMLLIElement, BreadcrumbSeparatorProps>(
  ({ children, className, ...props }, ref) => {
    const contextSeparator = useContext(BreadcrumbSeparatorContext);

    return (
      <li
        ref={ref}
        role="presentation"
        aria-hidden="true"
        className={cn(
          "inline-flex items-center select-none text-text-muted [&>svg]:size-4",
          className,
        )}
        data-slot="breadcrumb-separator"
        {...props}
      >
        {children ?? contextSeparator}
      </li>
    );
  },
);
BreadcrumbSeparator.displayName = "BreadcrumbSeparator";

export interface BreadcrumbDropdownItem {
  value: string;
  label: ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
  "data-preview-state"?: PreviewState;
}

export interface BreadcrumbDropdownProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  /** Visible trigger label shown inline in the breadcrumb trail. */
  label: ReactNode;
  /** Menu items rendered inside the floating popover when opened. */
  items: BreadcrumbDropdownItem[];
  /** Callback invoked when an enabled item is selected. */
  onSelect?: (value: string, item: BreadcrumbDropdownItem) => void;
  /** Optional trailing icon on the trigger (defaults to a downward chevron). */
  triggerIcon?: ReactNode;
  /** Forces an interactive preview state on the trigger button. */
  "data-preview-state"?: PreviewState;
}

export const BreadcrumbDropdown = forwardRef<HTMLDivElement, BreadcrumbDropdownProps>(
  (
    {
      label,
      items,
      onSelect,
      triggerIcon,
      className,
      "data-preview-state": previewState,
      ...props
    },
    ref,
  ) => {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const menuRef = useRef<HTMLUListElement | null>(null);
    const pendingFocusRef = useRef<"first" | "last" | null>(null);
    const menuId = useId();

    const setMergedRef = (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };

    useEffect(() => {
      if (!open) return;
      if (pendingFocusRef.current && menuRef.current) {
        const enabled = [
          ...menuRef.current.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]:not(:disabled)'),
        ];
        if (enabled.length > 0) {
          const target = pendingFocusRef.current === "last" ? enabled[enabled.length - 1] : enabled[0];
          target?.focus();
        }
        pendingFocusRef.current = null;
      }

      const doc = rootRef.current?.ownerDocument ?? document;
      const handlePointerDown = (event: PointerEvent) => {
        if (rootRef.current && event.target instanceof Node && !rootRef.current.contains(event.target)) {
          setOpen(false);
        }
      };
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          setOpen(false);
          triggerRef.current?.focus();
        }
      };
      doc.addEventListener("pointerdown", handlePointerDown);
      doc.addEventListener("keydown", handleKeyDown);
      return () => {
        doc.removeEventListener("pointerdown", handlePointerDown);
        doc.removeEventListener("keydown", handleKeyDown);
      };
    }, [open]);

    const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        pendingFocusRef.current = event.key === "ArrowUp" ? "last" : "first";
        setOpen(true);
      }
    };

    const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLUListElement>) => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      const enabled = [
        ...(menuRef.current?.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]:not(:disabled)') ?? []),
      ];
      if (enabled.length === 0) return;
      event.preventDefault();
      const doc = menuRef.current?.ownerDocument ?? document;
      const current = enabled.indexOf(doc.activeElement as HTMLButtonElement);
      let nextIndex = 0;
      if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = enabled.length - 1;
      else if (event.key === "ArrowDown") nextIndex = current < 0 ? 0 : (current + 1) % enabled.length;
      else if (event.key === "ArrowUp") nextIndex = current <= 0 ? enabled.length - 1 : current - 1;
      enabled[nextIndex]?.focus();
    };

    return (
      <div
        ref={setMergedRef}
        className={cn("relative inline-flex items-center", className)}
        data-slot="breadcrumb-dropdown"
        data-open={open ? "" : undefined}
        {...props}
      >
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((prev) => !prev)}
          onKeyDown={handleTriggerKeyDown}
          data-slot="breadcrumb-dropdown-trigger"
          data-preview-state={previewState}
          className={cn(
            "inline-flex items-center gap-1 rounded-sm border-0 bg-transparent p-0 font-sans text-inherit font-normal cursor-pointer",
            "transition-colors ease-out-quint duration-press",
            open && "text-text-0 font-medium",
            "hover:text-text-0 data-[preview-state=hover]:text-text-0",
            "active:text-text-0 data-[preview-state=active]:text-text-0",
            breadcrumbFocus,
          )}
        >
          <span>{label}</span>
          {triggerIcon !== undefined ? (
            <span className="inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4" aria-hidden="true">
              {triggerIcon}
            </span>
          ) : (
            <ChevronDownIcon />
          )}
        </button>

        {open ? (
          <ul
            ref={menuRef}
            id={menuId}
            role="menu"
            onKeyDown={handleMenuKeyDown}
            data-slot="breadcrumb-dropdown-menu"
            className="absolute left-0 top-full z-20 mt-1 min-w-32 m-0 list-none rounded-lg border border-outline-border bg-raised p-1 font-sans text-step-14 font-medium text-text-0 shadow-none"
          >
            {items.map((item) => (
              <li key={item.value} role="none">
                <button
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => {
                    if (item.disabled) return;
                    item.onSelect?.();
                    onSelect?.(item.value, item);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  data-slot="breadcrumb-dropdown-item"
                  data-preview-state={item.disabled ? undefined : item["data-preview-state"]}
                  className={cn(
                    "flex h-(--od-option-height) w-full items-center gap-2 rounded-md border-0 bg-transparent px-2 text-left font-sans text-step-14 font-medium text-text-0 whitespace-nowrap select-none cursor-pointer outline-hidden",
                    "transition-[background-color,color] ease-out-quint duration-press",
                    "enabled:hover:bg-hover enabled:hover:text-text-0 data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
                    "enabled:active:bg-press data-[preview-state=active]:bg-press",
                    "focus-visible:bg-hover focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                    "data-[preview-state=focus]:bg-hover data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:-outline-offset-2 data-[preview-state=focus]:outline-ring",
                    "disabled:cursor-not-allowed disabled:text-foreground-disabled",
                  )}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    );
  },
);
BreadcrumbDropdown.displayName = "BreadcrumbDropdown";

export interface BreadcrumbEllipsisProps extends HTMLAttributes<HTMLSpanElement> {
  /** Omitted breadcrumb levels revealed in a floating popover when clicked. */
  items?: ReactNode[];
  /** Custom floating popover content revealed when clicked. */
  children?: ReactNode;
  /** Custom icon glyph rendered inside the ellipsis indicator/button. */
  icon?: ReactNode;
  /** Accessible name for the ellipsis indicator or toggle button. */
  label?: string;
  /** Forces an interactive preview state when interactive (`items` or `children` provided). */
  "data-preview-state"?: PreviewState;
}

export const BreadcrumbEllipsis = forwardRef<HTMLSpanElement, BreadcrumbEllipsisProps>(
  (
    {
      items,
      children,
      icon,
      label = "More",
      className,
      "data-preview-state": previewState,
      ...props
    },
    ref,
  ) => {
    const hasPopover = Boolean((items && items.length > 0) || children !== undefined);
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef<HTMLSpanElement | null>(null);
    const buttonRef = useRef<HTMLButtonElement | null>(null);
    const popoverId = useId();

    const setMergedRef = (node: HTMLSpanElement | null) => {
      wrapperRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as { current: HTMLSpanElement | null }).current = node;
    };

    useEffect(() => {
      if (!open) return;
      const doc = wrapperRef.current?.ownerDocument ?? document;
      const handlePointerDown = (event: PointerEvent) => {
        if (wrapperRef.current && event.target instanceof Node && !wrapperRef.current.contains(event.target)) {
          setOpen(false);
        }
      };
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          setOpen(false);
          buttonRef.current?.focus();
        }
      };
      doc.addEventListener("pointerdown", handlePointerDown);
      doc.addEventListener("keydown", handleKeyDown);
      return () => {
        doc.removeEventListener("pointerdown", handlePointerDown);
        doc.removeEventListener("keydown", handleKeyDown);
      };
    }, [open]);

    const glyph = icon !== undefined ? (
      <span aria-hidden="true" className="inline-flex items-center justify-center [&>svg]:size-4">
        {icon}
      </span>
    ) : (
      <EllipsisDotsIcon />
    );

    if (!hasPopover) {
      return (
        <span
          ref={ref as Ref<HTMLSpanElement>}
          className={cn(
            "inline-flex size-5 items-center justify-center rounded-sm text-text-muted",
            className,
          )}
          data-slot="breadcrumb-ellipsis"
          {...props}
        >
          {glyph}
          <span className="sr-only">{label}</span>
        </span>
      );
    }

    return (
      <span
        ref={setMergedRef}
        className={cn("relative inline-flex items-center", className)}
        data-slot="breadcrumb-ellipsis"
        data-open={open ? "" : undefined}
        {...props}
      >
        <button
          ref={buttonRef}
          type="button"
          aria-label={label}
          aria-expanded={open}
          aria-haspopup="true"
          aria-controls={popoverId}
          onClick={() => setOpen((prev) => !prev)}
          data-slot="breadcrumb-ellipsis-trigger"
          data-preview-state={previewState}
          className={cn(
            "inline-flex size-6 items-center justify-center rounded-sm border-0 bg-transparent p-0 text-inherit cursor-pointer",
            "transition-colors ease-out-quint duration-press",
            open && "text-text-0 font-medium",
            "hover:text-text-0 data-[preview-state=hover]:text-text-0",
            "active:text-text-0 data-[preview-state=active]:text-text-0",
            breadcrumbFocus,
          )}
        >
          {glyph}
        </button>

        {open ? (
          <div
            id={popoverId}
            data-slot="breadcrumb-ellipsis-menu"
            onClick={(event) => {
              if (event.target instanceof Element && event.target.closest("a,button:not(:disabled)")) {
                setOpen(false);
                buttonRef.current?.focus();
              }
            }}
            className="absolute left-0 top-full z-20 mt-1 min-w-32 rounded-lg border border-outline-border bg-raised p-1 font-sans text-step-14 font-medium text-text-0 shadow-none"
          >
            {items && items.length > 0 ? (
              <ul className="m-0 list-none p-0">
                {items.map((item, index) => (
                  <li
                    key={index}
                    className={cn(
                      "flex h-(--od-option-height) items-center rounded-md text-step-14 font-medium text-text-0 whitespace-nowrap",
                      !isValidElement(item) && "px-2",
                    )}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
            {children}
          </div>
        ) : null}
      </span>
    );
  },
);
BreadcrumbEllipsis.displayName = "BreadcrumbEllipsis";
