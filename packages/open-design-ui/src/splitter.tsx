/**
 * Splitter — resizable multi-panel container supporting horizontal and vertical
 * layouts, keyboard navigation, pointer dragging, optional collapsible panes,
 * and WAI-ARIA Window Splitter semantics wearing Open Design UI's semantic
 * tokens.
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
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export type SplitterOrientation = "horizontal" | "vertical";

export interface SplitterResizeConstraints {
  /** Minimum percentage (`0`–`100`). Defaults to `10`. */
  min?: number;
  /** Maximum percentage (`0`–`100`). Defaults to `90`. */
  max?: number;
  /** Allows collapsing the panel to `0%` past its minimum threshold. */
  collapsible?: boolean;
}

export interface SplitterProps extends Omit<HTMLAttributes<HTMLDivElement>, "onResize"> {
  /** Layout axis along which panels are arranged. Defaults to `"horizontal"`. */
  orientation?: SplitterOrientation;
  /** Controlled panel percentages summing to `100`. */
  sizes?: number[];
  /** Initial panel percentages summing to `100` when uncontrolled. */
  defaultSizes?: number[];
  /** Fired continuously as panels resize (drag, keyboard, or reset). */
  onResize?: (sizes: number[]) => void;
  /** Fired once when a resize interaction finishes (pointer release, keyboard step, or reset). */
  onResizeEnd?: (sizes: number[]) => void;
  /** Keyboard step percentage per arrow press. Defaults to `2`. */
  step?: number;
  /** Disables pointer and keyboard resizing on all handles. */
  disabled?: boolean;
  /** Forces one interactive look on resize handles for visual inspection. */
  "data-preview-state"?: PreviewState;
  children?: ReactNode;
}

export interface SplitterPanelProps extends HTMLAttributes<HTMLDivElement> {
  /** Initial percentage share (`0`–`100`) when `Splitter` has no `sizes`/`defaultSizes`. */
  defaultSize?: number;
  /** Minimum percentage share (`0`–`100`). Defaults to `10`. */
  min?: number;
  /** Maximum percentage share (`0`–`100`). Defaults to `90`. */
  max?: number;
  /** Allows collapsing the panel to `0%` when dragged or stepped past its minimum. */
  collapsible?: boolean;
}

const DEFAULT_PANEL_MIN = 10;
const DEFAULT_PANEL_MAX = 90;
const DEFAULT_STEP = 2;
const EPSILON = 1e-6;
const HANDLE_VISUAL_GAP_PX = 4;

function roundPercent(value: number): number {
  return Math.round(value * 100) / 100;
}

function roundAriaValue(value: number): number {
  return Math.round(value * 10) / 10;
}

function sizesEqual(a: readonly number[], b: readonly number[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (Math.abs(a[i] - b[i]) > 1e-4) return false;
  }
  return true;
}

function resolveBounds(constraint?: SplitterResizeConstraints): {
  min: number;
  max: number;
  collapsible: boolean;
} {
  const rawMin = constraint?.min;
  const rawMax = constraint?.max;
  const min =
    rawMin !== undefined && Number.isFinite(rawMin)
      ? Math.min(100, Math.max(0, rawMin))
      : DEFAULT_PANEL_MIN;
  const maxBase =
    rawMax !== undefined && Number.isFinite(rawMax)
      ? Math.min(100, Math.max(0, rawMax))
      : DEFAULT_PANEL_MAX;
  return {
    min,
    max: Math.max(min, maxBase),
    collapsible: Boolean(constraint?.collapsible),
  };
}

function equalizeSizes(count: number): number[] {
  if (count <= 0) return [];
  if (count === 1) return [100];
  const base = roundPercent(100 / count);
  const result = new Array<number>(count).fill(base);
  const sumBeforeLast = base * (count - 1);
  result[count - 1] = roundPercent(Math.max(0, 100 - sumBeforeLast));
  return result;
}

/**
 * Normalizes a list of panel percentages (with optional `undefined` or
 * non-finite entries) into `count` valid percentages summing to `100`.
 */
export function normalizeSplitterSizes(
  rawSizes: ReadonlyArray<number | undefined>,
  count = rawSizes.length,
): number[] {
  const safeCount = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  if (safeCount === 0) return [];
  if (safeCount === 1) return [100];

  const values: Array<number | undefined> = [];
  let knownSum = 0;
  let missingCount = 0;

  for (let i = 0; i < safeCount; i += 1) {
    const candidate = rawSizes[i];
    if (typeof candidate === "number" && Number.isFinite(candidate) && candidate >= 0) {
      values.push(candidate);
      knownSum += candidate;
    } else {
      values.push(undefined);
      missingCount += 1;
    }
  }

  if (missingCount === safeCount) {
    return equalizeSizes(safeCount);
  }

  const filled: number[] = [];
  if (missingCount > 0) {
    const fallbackPerMissing = knownSum < 100 ? (100 - knownSum) / missingCount : 100 / safeCount;
    for (const val of values) {
      filled.push(val === undefined ? fallbackPerMissing : val);
    }
  } else {
    for (const val of values) {
      filled.push(val ?? 0);
    }
  }

  const total = filled.reduce((acc, val) => acc + val, 0);
  if (!Number.isFinite(total) || total <= 0) {
    return equalizeSizes(safeCount);
  }

  const scale = 100 / total;
  const normalized = filled.map((val) => roundPercent(val * scale));
  const lastIndex = safeCount - 1;
  let prefixSum = 0;
  for (let i = 0; i < lastIndex; i += 1) {
    prefixSum += normalized[i];
  }
  normalized[lastIndex] = roundPercent(Math.max(0, 100 - prefixSum));
  return normalized;
}

/**
 * Computes the next panel percentage array after moving the handle between
 * `handleIndex` and `handleIndex + 1` by `deltaPercent` (positive grows panel
 * `handleIndex` and shrinks panel `handleIndex + 1`).
 *
 * Preserves the adjacent pair's combined share so other panels remain stable,
 * clamps to each panel's `[min, max]` bounds, handles `collapsible` snap-to-zero
 * and reopen transitions, and guards all non-finite inputs.
 */
export function clampSplitterResize(
  sizes: readonly number[],
  handleIndex: number,
  deltaPercent: number,
  constraints: readonly SplitterResizeConstraints[] = [],
): number[] {
  if (sizes.length === 0) return [];
  if (sizes.length === 1) return [100];

  const safeSizes = normalizeSplitterSizes(sizes, sizes.length);
  if (
    !Number.isInteger(handleIndex) ||
    handleIndex < 0 ||
    handleIndex >= safeSizes.length - 1 ||
    !Number.isFinite(deltaPercent) ||
    deltaPercent === 0
  ) {
    return safeSizes;
  }

  const leftIdx = handleIndex;
  const rightIdx = handleIndex + 1;
  const leftStart = safeSizes[leftIdx];
  const rightStart = safeSizes[rightIdx];
  const pairSum = roundPercent(leftStart + rightStart);

  const leftBounds = resolveBounds(constraints[leftIdx]);
  const rightBounds = resolveBounds(constraints[rightIdx]);

  const minLeftNormal = Math.max(leftBounds.min, pairSum - rightBounds.max);
  const maxLeftNormal = Math.min(leftBounds.max, pairSum - rightBounds.min);
  const hasFeasibleRange = minLeftNormal <= maxLeftNormal + EPSILON;

  const targetLeft = leftStart + deltaPercent;
  const targetRight = rightStart - deltaPercent;
  let nextLeft = leftStart;

  if (leftBounds.collapsible && leftStart <= EPSILON && deltaPercent < 0) {
    nextLeft = 0;
  } else if (rightBounds.collapsible && rightStart <= EPSILON && deltaPercent > 0) {
    nextLeft = pairSum;
  } else if (leftBounds.collapsible && leftStart <= EPSILON && deltaPercent > 0) {
    if (hasFeasibleRange) {
      nextLeft = Math.min(maxLeftNormal, Math.max(minLeftNormal, targetLeft));
    } else {
      nextLeft = Math.min(pairSum, Math.max(0, targetLeft));
    }
  } else if (rightBounds.collapsible && rightStart <= EPSILON && deltaPercent < 0) {
    if (hasFeasibleRange) {
      const reopenedRight = Math.max(rightBounds.min, targetRight);
      const candidateLeft = pairSum - reopenedRight;
      nextLeft = Math.min(maxLeftNormal, Math.max(minLeftNormal, candidateLeft));
    } else {
      nextLeft = Math.min(pairSum, Math.max(0, targetLeft));
    }
  } else if (
    leftBounds.collapsible &&
    leftStart > EPSILON &&
    deltaPercent < 0 &&
    (targetLeft <= leftBounds.min / 2 + EPSILON ||
      (hasFeasibleRange && leftStart <= minLeftNormal + EPSILON))
  ) {
    nextLeft = 0;
  } else if (
    rightBounds.collapsible &&
    rightStart > EPSILON &&
    deltaPercent > 0 &&
    (targetRight <= rightBounds.min / 2 + EPSILON ||
      (hasFeasibleRange && leftStart >= maxLeftNormal - EPSILON))
  ) {
    nextLeft = pairSum;
  } else if (hasFeasibleRange) {
    nextLeft = Math.min(maxLeftNormal, Math.max(minLeftNormal, targetLeft));
  } else {
    return safeSizes;
  }

  const roundedLeft = roundPercent(Math.min(pairSum, Math.max(0, nextLeft)));
  const roundedRight = roundPercent(Math.max(0, pairSum - roundedLeft));

  const next = [...safeSizes];
  next[leftIdx] = roundedLeft;
  next[rightIdx] = roundedRight;
  return next;
}

interface SplitterPanelSlotContextValue {
  id: string;
  size: number;
  collapsed: boolean;
  orientation: SplitterOrientation;
}

const SplitterPanelSlotContext = createContext<SplitterPanelSlotContextValue | null>(null);

interface FlattenedPanelEntry {
  node: ReactNode;
  key: string;
  isPanelComponent: boolean;
  id?: string;
  defaultSize?: number;
  constraint: SplitterResizeConstraints;
}

function flattenPanels(children: ReactNode, prefix = ""): FlattenedPanelEntry[] {
  const result: FlattenedPanelEntry[] = [];
  let index = 0;
  Children.forEach(children, (child) => {
    const slotKey = prefix ? `${prefix}.${index}` : `${index}`;
    index += 1;
    if (child === null || child === undefined || typeof child === "boolean" || child === "") {
      return;
    }
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) {
      const fragmentPrefix = child.key != null ? `${slotKey}:k:${String(child.key)}` : slotKey;
      result.push(...flattenPanels(child.props.children, fragmentPrefix));
      return;
    }
    const key =
      isValidElement(child) && child.key != null
        ? `${slotKey}:k:${String(child.key)}`
        : slotKey;

    if (isValidElement<SplitterPanelProps>(child) && child.type === SplitterPanel) {
      result.push({
        node: child,
        key,
        isPanelComponent: true,
        id: child.props.id,
        defaultSize: child.props.defaultSize,
        constraint: {
          min: child.props.min,
          max: child.props.max,
          collapsible: child.props.collapsible,
        },
      });
      return;
    }

    result.push({
      node: child,
      key,
      isPanelComponent: false,
      constraint: {},
    });
  });
  return result;
}

function setRef<T>(ref: ForwardedRef<T> | undefined, value: T | null): void {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref != null) {
    ref.current = value;
  }
}

const handleFocus = cn(
  "outline-hidden",
  "not-data-[pointer-focus]:focus-visible:outline-solid not-data-[pointer-focus]:focus-visible:outline-1 not-data-[pointer-focus]:focus-visible:-outline-offset-1 not-data-[pointer-focus]:focus-visible:outline-ring not-data-[pointer-focus]:focus-visible:text-text-0",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-1 data-[preview-state=focus]:-outline-offset-1 data-[preview-state=focus]:outline-ring data-[preview-state=focus]:text-text-0",
);

const handleBase = cn(
  "relative z-10 flex shrink-0 self-stretch select-none touch-none",
  "bg-transparent text-transparent",
  "before:content-[''] before:pointer-events-none before:absolute before:bg-current",
  "after:content-[''] after:pointer-events-none after:absolute after:bg-current",
  "not-data-[disabled]:not-data-[released]:hover:text-outline-border",
  "data-[preview-state=hover]:text-outline-border",
  "data-[dragging=true]:text-text-2",
  "data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed",
  handleFocus,
);

const handleHorizontalClasses = cn(
  "w-3 -mx-1 cursor-col-resize",
  "before:inset-y-0 before:left-1 before:w-px",
  "after:inset-y-0 after:right-1 after:w-px",
  "not-data-[disabled]:active:text-text-2 not-data-[disabled]:active:before:bg-transparent not-data-[disabled]:active:before:bg-linear-to-b not-data-[disabled]:active:before:from-transparent not-data-[disabled]:active:before:via-current not-data-[disabled]:active:before:to-transparent not-data-[disabled]:active:before:opacity-80 not-data-[disabled]:active:after:bg-transparent not-data-[disabled]:active:after:bg-linear-to-b not-data-[disabled]:active:after:from-transparent not-data-[disabled]:active:after:via-current not-data-[disabled]:active:after:to-transparent not-data-[disabled]:active:after:opacity-80",
  "data-[preview-state=active]:text-text-2 data-[preview-state=active]:before:bg-transparent data-[preview-state=active]:before:bg-linear-to-b data-[preview-state=active]:before:from-transparent data-[preview-state=active]:before:via-current data-[preview-state=active]:before:to-transparent data-[preview-state=active]:before:opacity-80 data-[preview-state=active]:after:bg-transparent data-[preview-state=active]:after:bg-linear-to-b data-[preview-state=active]:after:from-transparent data-[preview-state=active]:after:via-current data-[preview-state=active]:after:to-transparent data-[preview-state=active]:after:opacity-80",
  "data-[dragging=true]:before:bg-transparent data-[dragging=true]:before:bg-linear-to-b data-[dragging=true]:before:from-transparent data-[dragging=true]:before:via-current data-[dragging=true]:before:to-transparent data-[dragging=true]:before:opacity-80 data-[dragging=true]:after:bg-transparent data-[dragging=true]:after:bg-linear-to-b data-[dragging=true]:after:from-transparent data-[dragging=true]:after:via-current data-[dragging=true]:after:to-transparent data-[dragging=true]:after:opacity-80",
);

const handleVerticalClasses = cn(
  "h-3 -my-1 cursor-row-resize",
  "before:inset-x-0 before:top-1 before:h-px",
  "after:inset-x-0 after:bottom-1 after:h-px",
  "not-data-[disabled]:active:text-text-2 not-data-[disabled]:active:before:bg-transparent not-data-[disabled]:active:before:bg-linear-to-r not-data-[disabled]:active:before:from-transparent not-data-[disabled]:active:before:via-current not-data-[disabled]:active:before:to-transparent not-data-[disabled]:active:before:opacity-80 not-data-[disabled]:active:after:bg-transparent not-data-[disabled]:active:after:bg-linear-to-r not-data-[disabled]:active:after:from-transparent not-data-[disabled]:active:after:via-current not-data-[disabled]:active:after:to-transparent not-data-[disabled]:active:after:opacity-80",
  "data-[preview-state=active]:text-text-2 data-[preview-state=active]:before:bg-transparent data-[preview-state=active]:before:bg-linear-to-r data-[preview-state=active]:before:from-transparent data-[preview-state=active]:before:via-current data-[preview-state=active]:before:to-transparent data-[preview-state=active]:before:opacity-80 data-[preview-state=active]:after:bg-transparent data-[preview-state=active]:after:bg-linear-to-r data-[preview-state=active]:after:from-transparent data-[preview-state=active]:after:via-current data-[preview-state=active]:after:to-transparent data-[preview-state=active]:after:opacity-80",
  "data-[dragging=true]:before:bg-transparent data-[dragging=true]:before:bg-linear-to-r data-[dragging=true]:before:from-transparent data-[dragging=true]:before:via-current data-[dragging=true]:before:to-transparent data-[dragging=true]:before:opacity-80 data-[dragging=true]:after:bg-transparent data-[dragging=true]:after:bg-linear-to-r data-[dragging=true]:after:from-transparent data-[dragging=true]:after:via-current data-[dragging=true]:after:to-transparent data-[dragging=true]:after:opacity-80",
);

export const SplitterPanel = forwardRef<HTMLDivElement, SplitterPanelProps>(
  (
    {
      defaultSize: _defaultSize,
      min: _min,
      max: _max,
      collapsible: _collapsible,
      id: idProp,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const slot = useContext(SplitterPanelSlotContext);
    const isCollapsed = Boolean(slot?.collapsed);
    const panelStyle: CSSProperties | undefined = slot
      ? {
          flexGrow: isCollapsed ? 0 : slot.size,
          flexShrink: isCollapsed ? 0 : 1,
          flexBasis: 0,
          ...style,
        }
      : style;

    return (
      <div
        ref={ref}
        id={idProp ?? slot?.id}
        hidden={isCollapsed || undefined}
        data-panel-size={slot ? String(slot.size) : undefined}
        data-collapsed={isCollapsed ? "true" : undefined}
        className={cn(
          "min-w-0 min-h-0",
          isCollapsed ? "hidden overflow-hidden" : "overflow-auto",
          className,
        )}
        style={panelStyle}
        data-slot="splitter-panel"
        {...props}
      >
        {children}
      </div>
    );
  },
);
SplitterPanel.displayName = "Splitter.Panel";

interface ActiveDragState {
  handleIndex: number;
  pointerId: number | undefined;
  startPos: number;
  startSizes: number[];
  latestSizes: number[];
  availableExtent: number;
  moved: boolean;
  handleEl: HTMLDivElement | null;
}

const SplitterRoot = forwardRef<HTMLDivElement, SplitterProps>(
  (
    {
      orientation = "horizontal",
      sizes: controlledSizes,
      defaultSizes,
      onResize,
      onResizeEnd,
      step = DEFAULT_STEP,
      disabled = false,
      "data-preview-state": previewState,
      children,
      className,
      ...props
    },
    ref,
  ) => {
    const baseId = useId();
    const containerRef = useRef<HTMLDivElement | null>(null);
    const handleRefs = useRef<Array<HTMLDivElement | null>>([]);

    const handleRef = useCallback(
      (element: HTMLDivElement | null) => {
        containerRef.current = element;
        setRef(ref, element);
      },
      [ref],
    );

    const panels = useMemo(() => flattenPanels(children), [children]);
    const panelCount = panels.length;

    const constraints = useMemo(
      () => panels.map((panel) => panel.constraint),
      [panels],
    );

    const initialSizes = useMemo(() => {
      if (panelCount === 0) return [];
      if (defaultSizes && defaultSizes.length > 0) {
        return normalizeSplitterSizes(defaultSizes, panelCount);
      }
      const panelDefaults = panels.map((panel) => panel.defaultSize);
      return normalizeSplitterSizes(panelDefaults, panelCount);
    }, [defaultSizes, panels, panelCount]);

    const initialSizesRef = useRef(initialSizes);
    initialSizesRef.current = initialSizes;

    const isControlled = controlledSizes !== undefined;
    const [uncontrolledSizes, setUncontrolledSizes] = useState<number[]>(() => initialSizes);
    const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
    const [releasedIndex, setReleasedIndex] = useState<number | null>(null);
    const [pointerFocusIndex, setPointerFocusIndex] = useState<number | null>(null);

    useEffect(() => {
      if (!isControlled && uncontrolledSizes.length !== panelCount) {
        setUncontrolledSizes(initialSizesRef.current);
      }
    }, [isControlled, uncontrolledSizes.length, panelCount]);

    const activeSizes = useMemo(() => {
      if (panelCount === 0) return [];
      if (isControlled) {
        return normalizeSplitterSizes(controlledSizes, panelCount);
      }
      if (uncontrolledSizes.length !== panelCount) {
        return initialSizes;
      }
      return uncontrolledSizes;
    }, [panelCount, isControlled, controlledSizes, uncontrolledSizes, initialSizes]);

    const activeSizesRef = useRef(activeSizes);
    activeSizesRef.current = activeSizes;

    const constraintsRef = useRef(constraints);
    constraintsRef.current = constraints;

    const orientationRef = useRef(orientation);
    orientationRef.current = orientation;

    const isControlledRef = useRef(isControlled);
    isControlledRef.current = isControlled;

    const onResizeRef = useRef(onResize);
    onResizeRef.current = onResize;

    const onResizeEndRef = useRef(onResizeEnd);
    onResizeEndRef.current = onResizeEnd;

    const dragRef = useRef<ActiveDragState | null>(null);
    const cleanupListenersRef = useRef<(() => void) | null>(null);

    const teardownDrag = useCallback((emitEnd: boolean) => {
      cleanupListenersRef.current?.();
      cleanupListenersRef.current = null;

      const drag = dragRef.current;
      dragRef.current = null;
      setDraggingIndex(null);

      if (!drag) return;

      if (
        drag.handleEl &&
        drag.pointerId !== undefined &&
        typeof drag.handleEl.hasPointerCapture === "function" &&
        typeof drag.handleEl.releasePointerCapture === "function"
      ) {
        try {
          if (drag.handleEl.hasPointerCapture(drag.pointerId)) {
            drag.handleEl.releasePointerCapture(drag.pointerId);
          }
        } catch {
          // Synthetic pointer events in test environments may reject capture release.
        }
      }

      // A stationary pointer still matches :hover after release. Re-arm on the next entry.
      if (emitEnd && drag.handleEl) {
        let hovered = false;
        try {
          hovered = drag.handleEl.matches(":hover");
        } catch {
          hovered = false;
        }
        if (hovered) {
          setReleasedIndex(drag.handleIndex);
        }
      }

      if (emitEnd && drag.moved) {
        onResizeEndRef.current?.(drag.latestSizes);
      }
    }, []);

    useEffect(() => () => teardownDrag(false), [teardownDrag]);

    useEffect(() => {
      if (disabled && dragRef.current) {
        teardownDrag(false);
      }
    }, [disabled, teardownDrag]);

    useEffect(() => {
      if (dragRef.current) {
        teardownDrag(false);
      }
    }, [panelCount, orientation, teardownDrag]);

    const commitSizes = useCallback((nextSizes: number[], notifyEnd: boolean) => {
      if (sizesEqual(nextSizes, activeSizesRef.current)) return;
      if (!isControlledRef.current) {
        setUncontrolledSizes(nextSizes);
      }
      onResizeRef.current?.(nextSizes);
      if (notifyEnd) {
        onResizeEndRef.current?.(nextSizes);
      }
    }, []);

    const handlePointerDown = useCallback(
      (handleIndex: number, event: ReactPointerEvent<HTMLDivElement>) => {
        if (disabled || event.button !== 0 || typeof window === "undefined") return;
        const container = containerRef.current;
        if (!container) return;

        event.preventDefault();
        teardownDrag(false);

        const target = event.currentTarget;
        const pointerId = typeof event.pointerId === "number" ? event.pointerId : undefined;
        if (pointerId !== undefined && typeof target.setPointerCapture === "function") {
          try {
            target.setPointerCapture(pointerId);
          } catch {
            // Synthetic pointer events in tests may not map to an active native pointer.
          }
        }
        setReleasedIndex((prev) => (prev === handleIndex ? null : prev));
        setPointerFocusIndex(handleIndex);
        target.focus({ preventScroll: true });

        const isHorizontal = orientationRef.current === "horizontal";
        const containerRect = container.getBoundingClientRect();
        const containerExtent = isHorizontal ? containerRect.width : containerRect.height;
        let handlesExtent = 0;
        for (let i = 0; i < panelCount - 1; i += 1) {
          const h = handleRefs.current[i];
          if (!h) continue;
          const hRect = h.getBoundingClientRect();
          const rawExtent = isHorizontal ? hRect.width : hRect.height;
          handlesExtent += rawExtent > HANDLE_VISUAL_GAP_PX ? HANDLE_VISUAL_GAP_PX : rawExtent;
        }
        const availableExtent = Math.max(0, containerExtent - handlesExtent);
        const startPos = isHorizontal ? event.clientX : event.clientY;
        const startSizes = [...activeSizesRef.current];

        dragRef.current = {
          handleIndex,
          pointerId,
          startPos,
          startSizes,
          latestSizes: startSizes,
          availableExtent,
          moved: false,
          handleEl: target,
        };
        setDraggingIndex(handleIndex);

        const matchesPointer = (ev: PointerEvent | MouseEvent) => {
          const drag = dragRef.current;
          if (!drag) return false;
          const evPointerId =
            "pointerId" in ev && typeof ev.pointerId === "number" ? ev.pointerId : undefined;
          if (drag.pointerId !== undefined && evPointerId !== undefined) {
            return evPointerId === drag.pointerId;
          }
          return true;
        };

        const handleWindowMove = (ev: PointerEvent | MouseEvent) => {
          const drag = dragRef.current;
          if (!drag || !matchesPointer(ev) || drag.availableExtent <= 0) return;
          const currentPos = orientationRef.current === "horizontal" ? ev.clientX : ev.clientY;
          const deltaPx = currentPos - drag.startPos;
          const deltaPercent = (deltaPx / drag.availableExtent) * 100;
          const next = clampSplitterResize(
            drag.startSizes,
            drag.handleIndex,
            deltaPercent,
            constraintsRef.current,
          );
          if (!sizesEqual(next, drag.latestSizes)) {
            drag.latestSizes = next;
            drag.moved = true;
            if (!isControlledRef.current) {
              setUncontrolledSizes(next);
            }
            onResizeRef.current?.(next);
          }
        };

        const handleWindowEnd = (ev: PointerEvent | MouseEvent) => {
          if (!matchesPointer(ev)) return;
          teardownDrag(true);
        };

        const ownerWindow = container.ownerDocument.defaultView ?? window;
        ownerWindow.addEventListener("pointermove", handleWindowMove);
        ownerWindow.addEventListener("pointerup", handleWindowEnd);
        ownerWindow.addEventListener("pointercancel", handleWindowEnd);

        cleanupListenersRef.current = () => {
          ownerWindow.removeEventListener("pointermove", handleWindowMove);
          ownerWindow.removeEventListener("pointerup", handleWindowEnd);
          ownerWindow.removeEventListener("pointercancel", handleWindowEnd);
        };
      },
      [disabled, panelCount, teardownDrag],
    );

    const handleKeyDown = useCallback(
      (handleIndex: number, event: KeyboardEvent<HTMLDivElement>) => {
        setPointerFocusIndex((prev) => (prev === handleIndex ? null : prev));
        if (disabled) return;
        const current = activeSizesRef.current;
        if (handleIndex < 0 || handleIndex >= current.length - 1) return;

        const safeStep = Number.isFinite(step) && step > 0 ? step : DEFAULT_STEP;
        const stepDelta = event.shiftKey ? safeStep * 2 : safeStep;
        const pairSum = current[handleIndex] + current[handleIndex + 1];
        const isHorizontal = orientation === "horizontal";

        let delta: number | null = null;
        if (isHorizontal && event.key === "ArrowLeft") delta = -stepDelta;
        else if (isHorizontal && event.key === "ArrowRight") delta = stepDelta;
        else if (!isHorizontal && event.key === "ArrowUp") delta = -stepDelta;
        else if (!isHorizontal && event.key === "ArrowDown") delta = stepDelta;
        else if (event.key === "Home") delta = -pairSum;
        else if (event.key === "End") delta = pairSum;
        else if (event.key === "Enter") {
          const leftBounds = resolveBounds(constraints[handleIndex]);
          const rightBounds = resolveBounds(constraints[handleIndex + 1]);
          const leftCollapsed = leftBounds.collapsible && current[handleIndex] <= EPSILON;
          const rightCollapsed = rightBounds.collapsible && current[handleIndex + 1] <= EPSILON;
          if (leftCollapsed) {
            delta = Math.max(leftBounds.min, safeStep);
          } else if (rightCollapsed) {
            delta = -Math.max(rightBounds.min, safeStep);
          } else if (leftBounds.collapsible) {
            delta = -pairSum;
          } else if (rightBounds.collapsible) {
            delta = pairSum;
          }
        }

        if (delta === null) return;
        event.preventDefault();
        const next = clampSplitterResize(current, handleIndex, delta, constraints);
        commitSizes(next, true);
      },
      [disabled, step, orientation, constraints, commitSizes],
    );

    const handleDoubleClick = useCallback(() => {
      if (disabled) return;
      commitSizes(initialSizes, true);
    }, [disabled, initialSizes, commitSizes]);

    const isHorizontal = orientation === "horizontal";

    return (
      <div
        ref={handleRef}
        data-orientation={orientation}
        data-disabled={disabled ? "true" : undefined}
        data-preview-state={previewState}
        className={cn(
          "flex w-full min-w-0 min-h-0",
          isHorizontal ? "flex-row" : "flex-col",
          className,
        )}
        data-slot="splitter"
        {...props}
        data-odui-component="splitter"
      >
        {panels.map((entry, index) => {
          const size = activeSizes[index] ?? 0;
          const isCollapsed = size <= EPSILON;
          const panelId = entry.id ?? `${baseId}-panel-${index}`;
          const slotValue: SplitterPanelSlotContextValue = {
            id: panelId,
            size,
            collapsed: isCollapsed,
            orientation,
          };

          let handleNode: ReactNode = null;
          if (index < panelCount - 1) {
            const nextSize = activeSizes[index + 1] ?? 0;
            const pairSum = roundPercent(size + nextSize);
            const leftBounds = resolveBounds(constraints[index]);
            const rightBounds = resolveBounds(constraints[index + 1]);
            const minLeftNormal = Math.max(leftBounds.min, pairSum - rightBounds.max);
            const maxLeftNormal = Math.min(leftBounds.max, pairSum - rightBounds.min);

            let rawMin = leftBounds.collapsible ? 0 : Math.min(minLeftNormal, pairSum);
            let rawMax = rightBounds.collapsible ? pairSum : Math.max(0, maxLeftNormal);
            if (rawMin > rawMax) {
              rawMin = Math.min(rawMin, size);
              rawMax = Math.max(rawMax, size);
            }
            const ariaMin = roundAriaValue(Math.max(0, Math.min(rawMin, size)));
            const ariaMax = roundAriaValue(Math.min(100, Math.max(rawMax, size)));
            const ariaNow = roundAriaValue(size);
            const isDragging = draggingIndex === index;
            const isReleased = !isDragging && releasedIndex === index;
            const isPointerFocused = pointerFocusIndex === index;
            const handleLabel =
              panelCount === 2
                ? "Resize panels"
                : `Resize panel ${index + 1} and panel ${index + 2}`;

            handleNode = (
              <div
                ref={(el) => {
                  handleRefs.current[index] = el;
                }}
                role="separator"
                tabIndex={disabled ? -1 : 0}
                aria-orientation={isHorizontal ? "vertical" : "horizontal"}
                aria-controls={panelId}
                aria-label={handleLabel}
                aria-valuenow={ariaNow}
                aria-valuemin={ariaMin}
                aria-valuemax={ariaMax}
                aria-valuetext={`${Math.round(size)}%`}
                aria-disabled={disabled || undefined}
                data-orientation={isHorizontal ? "vertical" : "horizontal"}
                data-dragging={isDragging ? "true" : undefined}
                data-released={isReleased ? "" : undefined}
                data-pointer-focus={isPointerFocused ? "" : undefined}
                data-disabled={disabled ? "true" : undefined}
                data-preview-state={disabled ? undefined : previewState}
                data-slot="splitter-handle"
                className={cn(
                  handleBase,
                  isHorizontal ? handleHorizontalClasses : handleVerticalClasses,
                )}
                onPointerDown={(event) => handlePointerDown(index, event)}
                onLostPointerCapture={() => {
                  if (dragRef.current?.handleIndex === index) {
                    teardownDrag(true);
                  } else {
                    const el = handleRefs.current[index];
                    try {
                      if (el?.matches(":hover")) setReleasedIndex(index);
                    } catch {
                      // ignore unsupported :hover match
                    }
                  }
                }}
                onPointerLeave={() => {
                  setReleasedIndex((prev) => (prev === index ? null : prev));
                }}
                onBlur={() => {
                  setPointerFocusIndex((prev) => (prev === index ? null : prev));
                }}
                onKeyDown={(event) => handleKeyDown(index, event)}
                onDoubleClick={handleDoubleClick}
              />
            );
          }

          return (
            <Fragment key={entry.key}>
              {entry.isPanelComponent ? (
                <SplitterPanelSlotContext.Provider value={slotValue}>
                  {entry.node}
                </SplitterPanelSlotContext.Provider>
              ) : (
                <SplitterPanelSlotContext.Provider value={null}>
                  <div
                    id={panelId}
                    hidden={isCollapsed || undefined}
                    data-panel-size={String(size)}
                    data-collapsed={isCollapsed ? "true" : undefined}
                    data-slot="splitter-panel"
                    className={cn(
                      "min-w-0 min-h-0",
                      isCollapsed ? "hidden overflow-hidden" : "overflow-auto",
                    )}
                    style={{
                      flexGrow: isCollapsed ? 0 : size,
                      flexShrink: isCollapsed ? 0 : 1,
                      flexBasis: 0,
                    }}
                  >
                    {entry.node}
                  </div>
                </SplitterPanelSlotContext.Provider>
              )}
              {handleNode}
            </Fragment>
          );
        })}
      </div>
    );
  },
);
SplitterRoot.displayName = "Splitter";

export const Splitter = Object.assign(SplitterRoot, {
  Panel: SplitterPanel,
});
