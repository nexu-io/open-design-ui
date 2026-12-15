/**
 * Layout — page shell primitives (`Layout`, `LayoutHeader`, `LayoutSider`,
 * `LayoutContent`, `LayoutFooter`) wearing Open Design UI's semantic tokens.
 *
 * `Layout` switches automatically between vertical (`flex-col`) and horizontal
 * (`flex-row`) flow when it directly contains a `LayoutSider`, or via the
 * explicit `hasSider` prop. `LayoutSider` supports controlled/uncontrolled
 * collapse and accessible pointer + keyboard width resizing.
 */

import {
  Children,
  Fragment,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export type LayoutSiderPosition = "start" | "end";
export type LayoutContentElement = "main" | "div" | "section";

export interface LayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Overrides automatic sider detection (`true` -> horizontal row, `false` -> vertical column). */
  hasSider?: boolean;
}

export type LayoutHeaderProps = HTMLAttributes<HTMLElement>;

export interface LayoutSiderProps extends HTMLAttributes<HTMLElement> {
  /** Expanded sidebar width in pixels. Defaults to `220`. */
  width?: number;
  /** Collapsed sidebar width in pixels. Defaults to `64`. */
  collapsedWidth?: number;
  /** Enables collapsible behaviour and renders the built-in collapse button unless `trigger={null}`. */
  collapsible?: boolean;
  /** Controlled collapsed state. */
  collapsed?: boolean;
  /** Initial collapsed state when uncontrolled. */
  defaultCollapsed?: boolean;
  /** Invoked when the sidebar collapse state toggles. */
  onCollapse?: (collapsed: boolean) => void;
  /** Enables interactive pointer and keyboard drag resizing. */
  resizable?: boolean;
  /** Minimum resizable width in pixels. Defaults to `160`. */
  minWidth?: number;
  /** Maximum resizable width in pixels. Defaults to `420`. */
  maxWidth?: number;
  /** Invoked whenever resizing updates the sidebar width. */
  onWidthChange?: (width: number) => void;
  /** Custom content inside the collapse button, or `null` to omit the built-in button. */
  trigger?: ReactNode | null;
  /** Accessible label for the collapse button while expanded. */
  collapseLabel?: string;
  /** Accessible label for the collapse button while collapsed. */
  expandLabel?: string;
  /** Accessible label for the resize separator handle. */
  resizeLabel?: string;
  /** Edge placement of the sidebar relative to content (`"start"` left or `"end"` right). */
  position?: LayoutSiderPosition;
  /** Forces one interactive look on the collapse button and resize handle for visual inspection. */
  "data-preview-state"?: PreviewState;
}

export interface LayoutContentProps extends HTMLAttributes<HTMLElement> {
  /** Semantic element tag for the content region. Defaults to `"main"`. */
  as?: LayoutContentElement;
}

export type LayoutFooterProps = HTMLAttributes<HTMLElement>;

interface LayoutContextValue {
  inLayout: boolean;
  registerSider?: () => () => void;
}

const DEFAULT_LAYOUT_CONTEXT: LayoutContextValue = { inLayout: false };
const SUBTREE_LAYOUT_CONTEXT: LayoutContextValue = { inLayout: true };
const LayoutContext = createContext<LayoutContextValue>(DEFAULT_LAYOUT_CONTEXT);

const DEFAULT_SIDER_WIDTH = 220;
const DEFAULT_COLLAPSED_WIDTH = 64;
const DEFAULT_MIN_WIDTH = 160;
const DEFAULT_MAX_WIDTH = 420;
const KEYBOARD_RESIZE_STEP = 16;
const KEYBOARD_RESIZE_LARGE_STEP = 32;

const siderTriggerClasses = cn(
  "m-0 inline-flex size-ctl-lg items-center justify-center rounded-full border border-border bg-bg-0 p-0 font-sans text-text-1 appearance-none cursor-pointer outline-hidden",
  "transition-[background-color,color,transform] ease-out-quint duration-press",
  "hover:bg-hover hover:text-text-0 data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
  "active:scale-[0.96] data-[preview-state=active]:scale-[0.96]",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-ring",
);

const siderResizerClasses = cn(
  "absolute inset-y-0 z-10 flex w-3 cursor-col-resize touch-none select-none items-center justify-center bg-transparent text-transparent outline-hidden",
  "transition-[color,opacity] ease-standard duration-hover",
  "hover:text-border-strong data-[preview-state=hover]:text-border-strong",
  "active:text-ring data-[preview-state=active]:text-ring",
  "data-[dragging=true]:text-ring",
  "focus-visible:text-ring focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring",
  "data-[preview-state=focus]:text-ring data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-0 data-[preview-state=focus]:outline-ring",
);

function toSafeDimension(value: number | undefined, fallback: number): number {
  if (value === undefined || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.round(value));
}

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function CollapseChevronIcon({
  collapsed,
  position,
}: {
  collapsed: boolean;
  position: LayoutSiderPosition;
}) {
  const pointsRight = position === "end" ? !collapsed : collapsed;
  return (
    <svg
      className={cn(
        "size-4 shrink-0 transition-transform ease-standard duration-hover",
        pointsRight ? "rotate-180" : undefined,
      )}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M10 3.5L5.5 8L10 12.5" />
    </svg>
  );
}

export const LayoutHeader = forwardRef<HTMLElement, LayoutHeaderProps>(
  ({ className, children, ...props }, ref) => {
    const { inLayout } = useContext(LayoutContext);
    return (
      <LayoutContext.Provider value={SUBTREE_LAYOUT_CONTEXT}>
        <header
          ref={ref}
          className={cn(
            "flex min-h-(--od-space-48) shrink-0 items-center border-b border-border bg-surface px-(--od-space-16) text-step-14 leading-(--od-leading-body) text-text-0",
            className,
          )}
          data-slot="layout-header"
          {...props}
          data-odui-component={inLayout ? undefined : "layout"}
        >
          {children}
        </header>
      </LayoutContext.Provider>
    );
  },
);
LayoutHeader.displayName = "Layout.Header";

export const LayoutSider = forwardRef<HTMLElement, LayoutSiderProps>(
  (
    {
      width = DEFAULT_SIDER_WIDTH,
      collapsedWidth = DEFAULT_COLLAPSED_WIDTH,
      collapsible = false,
      collapsed,
      defaultCollapsed = false,
      onCollapse,
      resizable = false,
      minWidth = DEFAULT_MIN_WIDTH,
      maxWidth = DEFAULT_MAX_WIDTH,
      onWidthChange,
      trigger,
      collapseLabel = "Collapse sidebar",
      expandLabel = "Expand sidebar",
      resizeLabel = "Resize sidebar",
      position = "start",
      "data-preview-state": previewState,
      id,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const { inLayout, registerSider } = useContext(LayoutContext);
    const autoId = useId();
    const resolvedId = id ?? `od-layout-sider-${autoId}`;

    useEffect(() => registerSider?.(), [registerSider]);

    const rawMin = toSafeDimension(minWidth, DEFAULT_MIN_WIDTH);
    const rawMax = toSafeDimension(maxWidth, DEFAULT_MAX_WIDTH);
    const safeMinWidth = Math.min(rawMin, rawMax);
    const safeMaxWidth = Math.max(rawMin, rawMax);
    const safeCollapsedWidth = toSafeDimension(collapsedWidth, DEFAULT_COLLAPSED_WIDTH);
    const rawExpandedWidth = toSafeDimension(width, DEFAULT_SIDER_WIDTH);
    const resolvedPropWidth = resizable
      ? clampNumber(rawExpandedWidth, safeMinWidth, safeMaxWidth)
      : rawExpandedWidth;

    const isControlledCollapsed = collapsed !== undefined;
    const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(Boolean(defaultCollapsed));
    const isCollapsed = isControlledCollapsed ? Boolean(collapsed) : uncontrolledCollapsed;

    const [expandedWidth, setExpandedWidth] = useState(resolvedPropWidth);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
      setExpandedWidth(rawExpandedWidth);
    }, [rawExpandedWidth]);

    const effectiveExpandedWidth = resizable
      ? clampNumber(expandedWidth, safeMinWidth, safeMaxWidth)
      : expandedWidth;
    const displayedWidth = isCollapsed ? safeCollapsedWidth : effectiveExpandedWidth;

    const latestRef = useRef({
      effectiveExpandedWidth,
      safeMinWidth,
      safeMaxWidth,
      position,
      onWidthChange,
    });
    latestRef.current = {
      effectiveExpandedWidth,
      safeMinWidth,
      safeMaxWidth,
      position,
      onWidthChange,
    };

    const dragCleanupRef = useRef<(() => void) | null>(null);

    useEffect(() => {
      return () => {
        dragCleanupRef.current?.();
      };
    }, []);

    useEffect(() => {
      if (!resizable || isCollapsed) {
        dragCleanupRef.current?.();
      }
    }, [resizable, isCollapsed]);

    const commitWidth = useCallback((nextWidth: number) => {
      const { safeMinWidth: min, safeMaxWidth: max, effectiveExpandedWidth: prev, onWidthChange: notify } =
        latestRef.current;
      const clamped = clampNumber(Math.round(nextWidth), min, max);
      if (clamped === prev) return;
      latestRef.current.effectiveExpandedWidth = clamped;
      setExpandedWidth(clamped);
      notify?.(clamped);
    }, []);

    const handleToggleCollapse = () => {
      const next = !isCollapsed;
      if (!isControlledCollapsed) {
        setUncontrolledCollapsed(next);
      }
      onCollapse?.(next);
    };

    const handleResizerKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (!resizable || isCollapsed) return;
      const step = event.shiftKey ? KEYBOARD_RESIZE_LARGE_STEP : KEYBOARD_RESIZE_STEP;
      const directionFactor = position === "end" ? -1 : 1;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        commitWidth(effectiveExpandedWidth + step * directionFactor);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        commitWidth(effectiveExpandedWidth - step * directionFactor);
      } else if (event.key === "Home") {
        event.preventDefault();
        commitWidth(safeMinWidth);
      } else if (event.key === "End") {
        event.preventDefault();
        commitWidth(safeMaxWidth);
      }
    };

    const handleResizerPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!resizable || isCollapsed || event.button !== 0) return;
      event.preventDefault();

      dragCleanupRef.current?.();

      const handle = event.currentTarget;
      const pointerId = event.pointerId;
      const startX = event.clientX;
      const startWidth = latestRef.current.effectiveExpandedWidth;
      const ownerWindow = handle.ownerDocument.defaultView ?? window;

      try {
        handle.setPointerCapture?.(pointerId);
      } catch {
        // Synthetic pointer events in test environments may not register an active pointer id.
      }

      setIsDragging(true);

      const handlePointerMove = (moveEvent: PointerEvent) => {
        if (moveEvent.pointerId !== pointerId) return;
        const directionFactor = latestRef.current.position === "end" ? -1 : 1;
        const delta = (moveEvent.clientX - startX) * directionFactor;
        commitWidth(startWidth + delta);
      };

      const finishDrag = (endEvent?: PointerEvent) => {
        if (endEvent && endEvent.pointerId !== pointerId) return;
        ownerWindow.removeEventListener("pointermove", handlePointerMove);
        ownerWindow.removeEventListener("pointerup", finishDrag);
        ownerWindow.removeEventListener("pointercancel", finishDrag);
        dragCleanupRef.current = null;
        try {
          if (handle.hasPointerCapture?.(pointerId)) {
            handle.releasePointerCapture?.(pointerId);
          }
        } catch {
          // Ignore release failures when capture was not active.
        }
        setIsDragging(false);
      };

      ownerWindow.addEventListener("pointermove", handlePointerMove);
      ownerWindow.addEventListener("pointerup", finishDrag);
      ownerWindow.addEventListener("pointercancel", finishDrag);
      dragCleanupRef.current = () => finishDrag();
    };

    const mergedStyle: CSSProperties = {
      width: `${displayedWidth}px`,
      ...style,
    };

    return (
      <LayoutContext.Provider value={SUBTREE_LAYOUT_CONTEXT}>
        <aside
          ref={ref}
          id={resolvedId}
          data-collapsed={isCollapsed ? "true" : "false"}
          data-resizable={resizable ? "true" : undefined}
          data-position={position}
          className={cn(
            "relative flex shrink-0 flex-col bg-surface text-step-14 leading-(--od-leading-body) text-text-1",
            position === "end" ? "border-s border-border" : "border-e border-border",
            !isDragging ? "transition-[width] ease-standard duration-expand" : undefined,
            className,
          )}
          style={mergedStyle}
          data-slot="layout-sider"
          {...props}
          data-odui-component={inLayout ? undefined : "layout"}
        >
          <div
            data-slot="layout-sider-body"
            className="min-h-0 flex-1 overflow-auto p-(--od-space-12)"
          >
            {children}
          </div>

          {collapsible && trigger !== null ? (
            <div
              data-slot="layout-sider-footer"
              className="flex shrink-0 items-center justify-center border-t border-(--od-border-subtle) p-(--od-space-8)"
            >
              <button
                type="button"
                data-slot="layout-sider-trigger"
                data-preview-state={previewState}
                aria-controls={resolvedId}
                aria-expanded={!isCollapsed}
                aria-label={isCollapsed ? expandLabel : collapseLabel}
                onClick={handleToggleCollapse}
                className={siderTriggerClasses}
              >
                {trigger !== undefined ? (
                  trigger
                ) : (
                  <CollapseChevronIcon collapsed={isCollapsed} position={position} />
                )}
              </button>
            </div>
          ) : null}

          {resizable && !isCollapsed ? (
            <div
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-controls={resolvedId}
              aria-label={resizeLabel}
              aria-valuenow={effectiveExpandedWidth}
              aria-valuemin={safeMinWidth}
              aria-valuemax={safeMaxWidth}
              aria-valuetext={`${effectiveExpandedWidth}px`}
              data-slot="layout-sider-resizer"
              data-dragging={isDragging ? "true" : undefined}
              data-preview-state={previewState}
              onPointerDown={handleResizerPointerDown}
              onKeyDown={handleResizerKeyDown}
              className={cn(
                siderResizerClasses,
                position === "end" ? "start-0 -ms-1.5" : "end-0 -me-1.5",
              )}
            >
              <span
                aria-hidden="true"
                data-slot="layout-sider-resizer-line"
                className="pointer-events-none h-full w-0.5 rounded-full bg-current"
              />
            </div>
          ) : null}
        </aside>
      </LayoutContext.Provider>
    );
  },
);
LayoutSider.displayName = "Layout.Sider";

export const LayoutContent = forwardRef<HTMLElement, LayoutContentProps>(
  ({ as = "main", className, children, ...props }, ref) => {
    const { inLayout } = useContext(LayoutContext);
    const Component = as;
    return (
      <LayoutContext.Provider value={SUBTREE_LAYOUT_CONTEXT}>
        <Component
          ref={ref as never}
          className={cn(
            "min-h-0 min-w-0 flex-1 bg-bg-0 p-(--od-space-16) text-step-14 leading-(--od-leading-body) text-text-1",
            className,
          )}
          data-slot="layout-content"
          {...props}
          data-odui-component={inLayout ? undefined : "layout"}
        >
          {children}
        </Component>
      </LayoutContext.Provider>
    );
  },
);
LayoutContent.displayName = "Layout.Content";

export const LayoutFooter = forwardRef<HTMLElement, LayoutFooterProps>(
  ({ className, children, ...props }, ref) => {
    const { inLayout } = useContext(LayoutContext);
    return (
      <LayoutContext.Provider value={SUBTREE_LAYOUT_CONTEXT}>
        <footer
          ref={ref}
          className={cn(
            "flex shrink-0 items-center border-t border-border bg-surface px-(--od-space-16) py-(--od-space-12) text-step-12 leading-(--od-leading-body) text-text-2",
            className,
          )}
          data-slot="layout-footer"
          {...props}
          data-odui-component={inLayout ? undefined : "layout"}
        >
          {children}
        </footer>
      </LayoutContext.Provider>
    );
  },
);
LayoutFooter.displayName = "Layout.Footer";

function hasDirectSiderChild(children: ReactNode): boolean {
  let found = false;
  Children.forEach(children, (child) => {
    if (found || !isValidElement<{ children?: ReactNode }>(child)) return;
    if (child.type === LayoutSider) {
      found = true;
      return;
    }
    if (child.type === Fragment) {
      found = hasDirectSiderChild(child.props.children);
    }
  });
  return found;
}

const LayoutRoot = forwardRef<HTMLDivElement, LayoutProps>(
  ({ hasSider, className, children, ...props }, ref) => {
    const { inLayout } = useContext(LayoutContext);
    const [registeredSiders, setRegisteredSiders] = useState(0);

    const registerSider = useCallback(() => {
      setRegisteredSiders((count) => count + 1);
      return () => {
        setRegisteredSiders((count) => Math.max(0, count - 1));
      };
    }, []);

    const contextValue = useMemo<LayoutContextValue>(
      () => ({ inLayout: true, registerSider }),
      [registerSider],
    );

    const resolvedHasSider =
      hasSider !== undefined ? hasSider : hasDirectSiderChild(children) || registeredSiders > 0;

    return (
      <LayoutContext.Provider value={contextValue}>
        <div
          ref={ref}
          data-has-sider={resolvedHasSider ? "true" : "false"}
          className={cn(
            "flex min-w-0 flex-1 bg-bg-0 font-sans text-step-14 leading-(--od-leading-body) text-text-1",
            resolvedHasSider ? "flex-row" : "flex-col",
            className,
          )}
          data-slot="layout"
          {...props}
          data-odui-component={inLayout ? undefined : "layout"}
        >
          {children}
        </div>
      </LayoutContext.Provider>
    );
  },
);
LayoutRoot.displayName = "Layout";

export const Layout = Object.assign(LayoutRoot, {
  Header: LayoutHeader,
  Sider: LayoutSider,
  Content: LayoutContent,
  Footer: LayoutFooter,
});
