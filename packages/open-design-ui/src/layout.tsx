/**
 * Layout — page shell primitives (`Layout`, `LayoutHeader`, `LayoutSider`,
 * `LayoutContent`, `LayoutFooter`) wearing Open Design UI's semantic tokens.
 *
 * `Layout` switches automatically between vertical (`flex-col`) and horizontal
 * (`flex-row`) flow when it directly contains one or more `LayoutSider`s, or
 * via the explicit `hasSider` prop. `LayoutSider` supports controlled/uncontrolled
 * collapse, container-width responsive auto-collapse (`collapseAt`), drag-past-edge
 * collapse when both `collapsible` and `resizable` are enabled, double-left sider
 * compositions, and v33's invisible-at-rest dual-hairline `splitter-divider`.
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
  type ForwardedRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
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
  /** Collapsed sidebar width in pixels. Defaults to `60` (matching v33 `responsiveCollapsedSidebarWidth`). */
  collapsedWidth?: number;
  /** Enables collapsible behaviour and renders the built-in collapse button unless `trigger={null}`. */
  collapsible?: boolean;
  /** Controlled collapsed state. */
  collapsed?: boolean;
  /** Initial collapsed state when uncontrolled. */
  defaultCollapsed?: boolean;
  /** Invoked when the sidebar collapse state toggles. */
  onCollapse?: (collapsed: boolean) => void;
  /**
   * Parent container width threshold (in pixels) at or below which the sider
   * automatically collapses via `ResizeObserver` and expands back once wider.
   */
  collapseAt?: number;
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
  containerRef?: RefObject<HTMLDivElement | null>;
}

const DEFAULT_LAYOUT_CONTEXT: LayoutContextValue = { inLayout: false };
const SUBTREE_LAYOUT_CONTEXT: LayoutContextValue = { inLayout: true };
const LayoutContext = createContext<LayoutContextValue>(DEFAULT_LAYOUT_CONTEXT);

const DEFAULT_SIDER_WIDTH = 220;
const DEFAULT_COLLAPSED_WIDTH = 60;
const DEFAULT_MIN_WIDTH = 160;
const DEFAULT_MAX_WIDTH = 420;
const KEYBOARD_RESIZE_STEP = 16;
const KEYBOARD_RESIZE_LARGE_STEP = 32;

const siderTriggerClasses = cn(
  "m-0 inline-flex size-ctl-lg items-center justify-center rounded-full border border-outline-border bg-bg-0 p-0 font-sans text-text-1 appearance-none cursor-pointer outline-hidden",
  "transition-[background-color,color,transform,scale] ease-out-quint duration-press",
  "hover:bg-hover hover:text-text-0 data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
  "active:scale-[0.96] data-[preview-state=active]:scale-[0.96]",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-ring",
);

const siderResizerClasses = cn(
  "absolute inset-y-0 z-10 flex w-3 cursor-col-resize touch-none select-none bg-transparent text-transparent outline-hidden",
  "before:content-[''] before:pointer-events-none before:absolute before:inset-y-0 before:left-1 before:w-px before:bg-linear-to-b before:from-transparent before:via-current before:to-transparent before:opacity-80",
  "after:content-[''] after:pointer-events-none after:absolute after:inset-y-0 after:right-1 after:w-px after:bg-linear-to-b after:from-transparent after:via-current after:to-transparent after:opacity-80",
  "not-data-[released]:hover:text-outline-border data-[preview-state=hover]:text-outline-border",
  // A solid hover line keeps the outline color intact. Keep the fade for focus and dragging.
  "not-data-[released]:hover:not-active:not-data-[dragging]:not-focus-visible:before:bg-current not-data-[released]:hover:not-active:not-data-[dragging]:not-focus-visible:before:opacity-100",
  "not-data-[released]:hover:not-active:not-data-[dragging]:not-focus-visible:after:bg-current not-data-[released]:hover:not-active:not-data-[dragging]:not-focus-visible:after:opacity-100",
  "data-[preview-state=hover]:not-active:not-data-[dragging]:not-focus-visible:before:bg-current data-[preview-state=hover]:not-active:not-data-[dragging]:not-focus-visible:before:opacity-100",
  "data-[preview-state=hover]:not-active:not-data-[dragging]:not-focus-visible:after:bg-current data-[preview-state=hover]:not-active:not-data-[dragging]:not-focus-visible:after:opacity-100",
  "active:text-text-2 data-[preview-state=active]:text-text-2",
  "data-[dragging=true]:text-text-2",
  "not-data-[pointer-focus]:focus-visible:outline-solid not-data-[pointer-focus]:focus-visible:outline-1 not-data-[pointer-focus]:focus-visible:-outline-offset-1 not-data-[pointer-focus]:focus-visible:outline-ring not-data-[pointer-focus]:focus-visible:text-text-0",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-1 data-[preview-state=focus]:-outline-offset-1 data-[preview-state=focus]:outline-ring data-[preview-state=focus]:text-text-0",
);

function setElementRef<T>(ref: ForwardedRef<T> | undefined, value: T | null): void {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref != null) {
    ref.current = value;
  }
}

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
            "flex min-h-(--od-space-48) shrink-0 items-center border-b border-outline-border bg-surface px-(--od-space-16) text-step-14 leading-(--od-leading-body) text-text-0",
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
      collapseAt,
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
    const { inLayout, registerSider, containerRef } = useContext(LayoutContext);
    const autoId = useId();
    const resolvedId = id ?? `od-layout-sider-${autoId}`;
    const siderElRef = useRef<HTMLElement | null>(null);
    const triggerElRef = useRef<HTMLButtonElement | null>(null);
    const resizerElRef = useRef<HTMLDivElement | null>(null);

    const handleSiderRef = useCallback(
      (node: HTMLElement | null) => {
        siderElRef.current = node;
        setElementRef(ref, node);
      },
      [ref],
    );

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
    const [isReleased, setIsReleased] = useState(false);
    const [isPointerFocus, setIsPointerFocus] = useState(false);

    useEffect(() => {
      setExpandedWidth(rawExpandedWidth);
    }, [rawExpandedWidth]);

    const effectiveExpandedWidth = resizable
      ? clampNumber(expandedWidth, safeMinWidth, safeMaxWidth)
      : expandedWidth;
    const displayedWidth = isCollapsed ? safeCollapsedWidth : effectiveExpandedWidth;
    const isZeroCollapsed = isCollapsed && safeCollapsedWidth === 0;

    const latestRef = useRef({
      effectiveExpandedWidth,
      safeMinWidth,
      safeMaxWidth,
      position,
      collapsible,
      isCollapsed,
      isControlledCollapsed,
      onWidthChange,
      onCollapse,
    });
    latestRef.current = {
      effectiveExpandedWidth,
      safeMinWidth,
      safeMaxWidth,
      position,
      collapsible,
      isCollapsed,
      isControlledCollapsed,
      onWidthChange,
      onCollapse,
    };

    const setCollapsedState = useCallback((next: boolean) => {
      const { isControlledCollapsed: controlled, isCollapsed: current, onCollapse: notify } =
        latestRef.current;
      if (!controlled) {
        setUncontrolledCollapsed(next);
      }
      if (next !== current) {
        notify?.(next);
      }
    }, []);

    // Container-width responsive auto-collapse (`collapseAt`)
    const hasValidCollapseAt =
      collapseAt !== undefined && Number.isFinite(collapseAt) && collapseAt > 0;
    const responsiveMatchRef = useRef<boolean | null>(null);

    useEffect(() => {
      if (!hasValidCollapseAt || typeof window === "undefined") {
        responsiveMatchRef.current = null;
        return;
      }
      const target = containerRef?.current ?? siderElRef.current?.parentElement ?? null;
      if (!target) return;

      const evaluate = (measuredWidth: number) => {
        if (!Number.isFinite(measuredWidth) || measuredWidth <= 0) return;
        const shouldCollapse = measuredWidth <= collapseAt;
        if (responsiveMatchRef.current === shouldCollapse) return;
        responsiveMatchRef.current = shouldCollapse;
        if (shouldCollapse !== latestRef.current.isCollapsed) {
          setCollapsedState(shouldCollapse);
        }
      };

      evaluate(target.getBoundingClientRect().width);

      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        const borderBoxWidth = entry.borderBoxSize?.[0]?.inlineSize;
        const rectWidth = target.getBoundingClientRect().width;
        evaluate(
          borderBoxWidth && borderBoxWidth > 0
            ? borderBoxWidth
            : rectWidth > 0
              ? rectWidth
              : entry.contentRect.width,
        );
      });
      try {
        observer.observe(target, { box: "border-box" });
      } catch {
        observer.observe(target);
      }
      return () => observer.disconnect();
    }, [hasValidCollapseAt, collapseAt, containerRef, setCollapsedState]);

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
      const {
        safeMinWidth: min,
        safeMaxWidth: max,
        effectiveExpandedWidth: prev,
        onWidthChange: notify,
      } = latestRef.current;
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
      setIsPointerFocus(false);
      if (!resizable || isCollapsed) return;
      const step = event.shiftKey ? KEYBOARD_RESIZE_LARGE_STEP : KEYBOARD_RESIZE_STEP;
      const directionFactor = position === "end" ? -1 : 1;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        if (position === "end" && collapsible && effectiveExpandedWidth <= safeMinWidth) {
          setCollapsedState(true);
          triggerElRef.current?.focus({ preventScroll: true });
          return;
        }
        commitWidth(effectiveExpandedWidth + step * directionFactor);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        if (position === "start" && collapsible && effectiveExpandedWidth <= safeMinWidth) {
          setCollapsedState(true);
          triggerElRef.current?.focus({ preventScroll: true });
          return;
        }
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

      setIsReleased(false);
      setIsPointerFocus(true);
      handle.focus({ preventScroll: true });
      setIsDragging(true);

      const finishDrag = (endEvent?: PointerEvent, checkHover = false) => {
        if (endEvent && endEvent.pointerId !== pointerId) return;
        ownerWindow.removeEventListener("pointermove", handlePointerMove);
        ownerWindow.removeEventListener("pointerup", handlePointerEnd);
        ownerWindow.removeEventListener("pointercancel", handlePointerEnd);
        dragCleanupRef.current = null;
        try {
          if (handle.hasPointerCapture?.(pointerId)) {
            handle.releasePointerCapture?.(pointerId);
          }
        } catch {
          // Ignore release failures when capture was not active.
        }
        setIsDragging(false);
        // A stationary pointer still matches :hover after release. Re-arm on the next entry.
        if (checkHover) {
          let hovered = false;
          try {
            hovered = handle.matches(":hover");
          } catch {
            hovered = false;
          }
          if (hovered) {
            setIsReleased(true);
          }
        }
      };

      const handlePointerMove = (moveEvent: PointerEvent) => {
        if (moveEvent.pointerId !== pointerId) return;
        const {
          position: curPos,
          collapsible: canCollapse,
          safeMinWidth: min,
        } = latestRef.current;
        const directionFactor = curPos === "end" ? -1 : 1;
        const delta = (moveEvent.clientX - startX) * directionFactor;
        const proposedWidth = startWidth + delta;

        if (canCollapse) {
          const siderRect = siderElRef.current?.getBoundingClientRect();
          const crossedFarEdge =
            siderRect !== undefined &&
            siderRect.width > 0 &&
            (curPos === "end"
              ? moveEvent.clientX > siderRect.right
              : moveEvent.clientX < siderRect.left);
          if (proposedWidth <= min / 2 || crossedFarEdge) {
            finishDrag(undefined, false);
            setCollapsedState(true);
            triggerElRef.current?.focus({ preventScroll: true });
            return;
          }
        }

        commitWidth(proposedWidth);
      };

      const handlePointerEnd = (endEvent: PointerEvent) => {
        finishDrag(endEvent, true);
      };

      ownerWindow.addEventListener("pointermove", handlePointerMove);
      ownerWindow.addEventListener("pointerup", handlePointerEnd);
      ownerWindow.addEventListener("pointercancel", handlePointerEnd);
      dragCleanupRef.current = () => finishDrag(undefined, false);
    };

    const mergedStyle: CSSProperties = {
      width: `${displayedWidth}px`,
      ...(isZeroCollapsed ? { borderWidth: 0 } : undefined),
      ...style,
    };

    return (
      <LayoutContext.Provider value={SUBTREE_LAYOUT_CONTEXT}>
        <aside
          ref={handleSiderRef}
          id={resolvedId}
          aria-hidden={isZeroCollapsed || undefined}
          data-collapsed={isCollapsed ? "true" : "false"}
          data-resizable={resizable ? "true" : undefined}
          data-position={position}
          className={cn(
            "relative flex shrink-0 flex-col bg-surface text-step-14 leading-(--od-leading-body) text-text-1",
            !isZeroCollapsed &&
              (position === "end" ? "border-s border-outline-border" : "border-e border-outline-border"),
            isZeroCollapsed && "overflow-hidden pointer-events-none",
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
            className={cn(
              "min-h-0 flex-1 overflow-auto",
              isZeroCollapsed ? "p-0" : "p-(--od-space-12)",
            )}
          >
            {children}
          </div>

          {collapsible && trigger !== null && !isZeroCollapsed ? (
            <div
              data-slot="layout-sider-footer"
              className="flex shrink-0 items-center justify-center border-t border-outline-border p-(--od-space-8)"
            >
              <button
                ref={triggerElRef}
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
              ref={resizerElRef}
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
              data-released={!isDragging && isReleased ? "" : undefined}
              data-pointer-focus={isPointerFocus ? "" : undefined}
              data-preview-state={previewState}
              onPointerDown={handleResizerPointerDown}
              onLostPointerCapture={() => {
                if (dragCleanupRef.current) {
                  dragCleanupRef.current();
                }
                try {
                  if (resizerElRef.current?.matches(":hover")) setIsReleased(true);
                } catch {
                  // ignore unsupported :hover match
                }
              }}
              onPointerLeave={() => setIsReleased(false)}
              onBlur={() => setIsPointerFocus(false)}
              onKeyDown={handleResizerKeyDown}
              className={cn(
                siderResizerClasses,
                position === "end" ? "start-0 -ms-1.5" : "end-0 -me-1.5",
              )}
            />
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
            "flex shrink-0 items-center border-t border-outline-border bg-surface px-(--od-space-16) py-(--od-space-12) text-step-12 leading-(--od-leading-body) text-text-2",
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
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [registeredSiders, setRegisteredSiders] = useState(0);

    const handleRef = useCallback(
      (node: HTMLDivElement | null) => {
        containerRef.current = node;
        setElementRef(ref, node);
      },
      [ref],
    );

    const registerSider = useCallback(() => {
      setRegisteredSiders((count) => count + 1);
      return () => {
        setRegisteredSiders((count) => Math.max(0, count - 1));
      };
    }, []);

    const contextValue = useMemo<LayoutContextValue>(
      () => ({ inLayout: true, registerSider, containerRef }),
      [registerSider],
    );

    const resolvedHasSider =
      hasSider !== undefined ? hasSider : hasDirectSiderChild(children) || registeredSiders > 0;

    return (
      <LayoutContext.Provider value={contextValue}>
        <div
          ref={handleRef}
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
