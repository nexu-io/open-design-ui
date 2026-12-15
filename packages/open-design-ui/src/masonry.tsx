/**
 * Masonry — responsive multi-column masonry layout aligned with Open Design
 * v33's `grid-auto-rows: 1px` real-DOM height packing (`data-masonry-packed`),
 * `--Spacing-4` (8px = `"sm"`) default gap, and container-responsive column
 * reduction (`<= 500px -> min(cols, 2)`, `<= 300px -> 1`).
 *
 * In browsers where child heights are measurable, measures each item's real
 * `getBoundingClientRect().height` via `ResizeObserver` and image `load` events
 * to pack cards seamlessly into the shortest column without requiring manual
 * `estimatedHeight` hints. On SSR or zero-layout DOM environments, falls back
 * gracefully to balanced column placement (honoring `estimatedHeight` and
 * `sequential`) without remounting children.
 */

import {
  Children,
  Fragment,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ForwardedRef,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "./cn.js";

export type MasonryGapToken = "xs" | "sm" | "md" | "lg" | "xl";
export type MasonryGap = MasonryGapToken | number;
export type MasonryBreakpoint = "base" | "sm" | "md" | "lg" | "xl";
export type MasonryColumns = number | Partial<Record<MasonryBreakpoint, number>>;

export interface DistributeMasonryOptions<T> {
  /** Strictly assign items round-robin (`0..N-1`) in reading order, ignoring weights. */
  sequential?: boolean;
  /** Optional height or weight accessor used for shortest-column balancing when `sequential` is false. */
  getWeight?: (item: T, index: number) => number;
}

export interface MasonryProps extends HTMLAttributes<HTMLDivElement> {
  /** Column count or responsive container-width breakpoint map. Defaults to `3`. */
  columns?: MasonryColumns;
  /** Minimum column width in pixels for automatic container-fit column reduction. */
  minColumnWidth?: number;
  /**
   * Enables v33's default container-responsive column reduction (`<= 500px -> min(cols, 2)`,
   * `<= 300px -> 1`) when `columns` is a number and `minColumnWidth` is not set. Defaults to `true`.
   */
  responsive?: boolean;
  /** Spacing between columns and items: token step, pixel number, or `[column, row]` tuple. Defaults to `"sm"` (`8px` = `--Spacing-4`). */
  gap?: MasonryGap | readonly [MasonryGap, MasonryGap];
  /** Distribute items strictly round-robin (`0..N-1`) in row-first reading order. */
  sequential?: boolean;
  /** Fired whenever the resolved responsive column count changes. */
  onColumnsChange?: (columns: number) => void;
  children?: ReactNode;
}

export interface MasonryItemProps extends HTMLAttributes<HTMLDivElement> {
  /** Optional estimated height (in pixels or relative units) for SSR / fallback column balancing when `sequential` is false. */
  estimatedHeight?: number;
}

/** Named gap steps mapped to Open Design spacing tokens (4 / 8 / 12 / 18 / 32 px). */
export const masonryGaps: Record<MasonryGapToken, string> = {
  xs: "gap-(--od-space-4)",
  sm: "gap-(--od-space-8)",
  md: "gap-(--od-space-12)",
  lg: "gap-(--od-space-18)",
  xl: "gap-(--od-space-32)",
};

const masonryColumnGaps: Record<MasonryGapToken, string> = {
  xs: "gap-x-(--od-space-4)",
  sm: "gap-x-(--od-space-8)",
  md: "gap-x-(--od-space-12)",
  lg: "gap-x-(--od-space-18)",
  xl: "gap-x-(--od-space-32)",
};

const masonryRowGaps: Record<MasonryGapToken, string> = {
  xs: "gap-y-(--od-space-4)",
  sm: "gap-y-(--od-space-8)",
  md: "gap-y-(--od-space-12)",
  lg: "gap-y-(--od-space-18)",
  xl: "gap-y-(--od-space-32)",
};

const MASONRY_GAP_PX: Record<MasonryGapToken, number> = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 18,
  xl: 32,
};

const MASONRY_BREAKPOINTS: ReadonlyArray<readonly [MasonryBreakpoint, number]> = [
  ["base", 0],
  ["sm", 640],
  ["md", 768],
  ["lg", 1024],
  ["xl", 1280],
];

const DEFAULT_COLUMNS = 3;
const DEFAULT_GAP: MasonryGapToken = "sm";
const DEFAULT_GAP_PX = MASONRY_GAP_PX[DEFAULT_GAP];
const V33_NARROW_2COL_MAX_WIDTH = 500;
const V33_NARROW_1COL_MAX_WIDTH = 300;

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function sanitizeColumns(value: number | undefined, fallback = DEFAULT_COLUMNS): number {
  if (value === undefined || !Number.isFinite(value)) return Math.max(1, Math.floor(fallback));
  return Math.max(1, Math.floor(value));
}

function sanitizeGapPx(value: MasonryGap): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? Math.max(0, value) : DEFAULT_GAP_PX;
  }
  return MASONRY_GAP_PX[value] ?? DEFAULT_GAP_PX;
}

function isGapToken(value: MasonryGap): value is MasonryGapToken {
  return typeof value === "string" && value in masonryColumnGaps;
}

function resolveGapConfig(gap: MasonryProps["gap"]): {
  columnGapClass?: string;
  columnGapStyle?: CSSProperties;
  rowGapClass?: string;
  rowGapStyle?: CSSProperties;
  columnGapPx: number;
  rowGapPx: number;
} {
  const raw = gap ?? DEFAULT_GAP;
  const [rawCol, rawRow]: readonly [MasonryGap, MasonryGap] = Array.isArray(raw)
    ? [raw[0], raw[1]]
    : [raw as MasonryGap, raw as MasonryGap];

  let columnGapClass: string | undefined;
  let columnGapStyle: CSSProperties | undefined;
  let rowGapClass: string | undefined;
  let rowGapStyle: CSSProperties | undefined;

  if (typeof rawCol === "number") {
    const px = sanitizeGapPx(rawCol);
    columnGapStyle = { columnGap: `${px}px` };
  } else if (isGapToken(rawCol)) {
    columnGapClass = masonryColumnGaps[rawCol];
  } else {
    columnGapClass = masonryColumnGaps[DEFAULT_GAP];
  }

  if (typeof rawRow === "number") {
    const px = sanitizeGapPx(rawRow);
    rowGapStyle = { rowGap: `${px}px` };
  } else if (isGapToken(rawRow)) {
    rowGapClass = masonryRowGaps[rawRow];
  } else {
    rowGapClass = masonryRowGaps[DEFAULT_GAP];
  }

  return {
    columnGapClass,
    columnGapStyle,
    rowGapClass,
    rowGapStyle,
    columnGapPx: sanitizeGapPx(rawCol),
    rowGapPx: sanitizeGapPx(rawRow),
  };
}

/**
 * Resolves the active column count from a numeric or breakpoint `columns`
 * configuration, an optional measured container width, an optional
 * `minColumnWidth` constraint, and v33's default container-responsive reduction
 * (`<= 500px -> min(cols, 2)`, `<= 300px -> 1`).
 */
export function resolveMasonryColumns(
  columns: MasonryColumns | undefined,
  containerWidth: number | null,
  minColumnWidth?: number,
  gapPx = DEFAULT_GAP_PX,
  responsive = true,
): number {
  const safeGap = Number.isFinite(gapPx) ? Math.max(0, gapPx) : DEFAULT_GAP_PX;
  const hasMeasuredWidth =
    containerWidth !== null && Number.isFinite(containerWidth) && containerWidth > 0;
  const hasMinWidth =
    minColumnWidth !== undefined && Number.isFinite(minColumnWidth) && minColumnWidth > 0;

  let target: number;
  const isNumericColumns = typeof columns === "number" || columns === undefined;
  if (isNumericColumns) {
    target = sanitizeColumns(columns, DEFAULT_COLUMNS);
  } else if (!hasMeasuredWidth) {
    const fallback =
      columns.base ?? columns.sm ?? columns.md ?? columns.lg ?? columns.xl ?? DEFAULT_COLUMNS;
    target = sanitizeColumns(fallback, DEFAULT_COLUMNS);
  } else {
    let matched: number | undefined;
    for (const [key, threshold] of MASONRY_BREAKPOINTS) {
      if (containerWidth >= threshold) {
        const candidate = columns[key];
        if (candidate !== undefined && Number.isFinite(candidate)) {
          matched = candidate;
        }
      }
    }
    target = sanitizeColumns(matched, 1);
  }

  if (hasMeasuredWidth && hasMinWidth) {
    const maxFitting = Math.floor((containerWidth + safeGap) / (minColumnWidth + safeGap));
    return Math.max(1, Math.min(target, maxFitting));
  }

  if (hasMeasuredWidth && isNumericColumns && responsive !== false) {
    if (containerWidth <= V33_NARROW_1COL_MAX_WIDTH) {
      return 1;
    }
    if (containerWidth <= V33_NARROW_2COL_MAX_WIDTH) {
      return Math.min(target, 2);
    }
  }

  return target;
}

/**
 * Distributes items across `columnCount` columns in row-first reading order
 * (`sequential: true` or uniform items) or by shortest accumulated column
 * weight when `getWeight` is provided and `sequential` is false.
 */
export function distributeMasonryColumns<T>(
  items: readonly T[],
  columnCount: number,
  options?: DistributeMasonryOptions<T>,
): T[][] {
  const safeCount = sanitizeColumns(columnCount, 1);
  const columns: T[][] = Array.from({ length: safeCount }, () => []);
  if (items.length === 0) return columns;

  const sequential = options?.sequential ?? false;
  const getWeight = options?.getWeight;

  if (sequential || !getWeight) {
    for (let index = 0; index < items.length; index += 1) {
      columns[index % safeCount].push(items[index]);
    }
    return columns;
  }

  const heights = new Array<number>(safeCount).fill(0);
  for (let index = 0; index < items.length; index += 1) {
    let shortestIndex = 0;
    for (let col = 1; col < safeCount; col += 1) {
      if (heights[col] < heights[shortestIndex]) {
        shortestIndex = col;
      }
    }
    const item = items[index];
    columns[shortestIndex].push(item);
    const rawWeight = getWeight(item, index);
    const weight = Number.isFinite(rawWeight) && rawWeight > 0 ? rawWeight : 1;
    heights[shortestIndex] += weight;
  }

  return columns;
}

interface FlattenedChild {
  node: ReactNode;
  key: string;
}

function flattenChildren(
  children: ReactNode,
  prefix = "",
  seenKeys = new Set<string>(),
): FlattenedChild[] {
  const result: FlattenedChild[] = [];
  let index = 0;
  Children.forEach(children, (child) => {
    const slotKey = prefix ? `${prefix}.${index}` : `${index}`;
    index += 1;
    if (child === null || child === undefined || typeof child === "boolean" || child === "") {
      return;
    }
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) {
      const fragmentPrefix = child.key != null ? `${slotKey}:k:${String(child.key)}` : slotKey;
      result.push(...flattenChildren(child.props.children, fragmentPrefix, seenKeys));
      return;
    }
    const baseKey =
      isValidElement(child) && child.key != null ? `k:${String(child.key)}` : `p:${slotKey}`;
    let key = baseKey;
    if (seenKeys.has(key)) {
      let suffix = 2;
      while (seenKeys.has(`${baseKey}#${suffix}`)) {
        suffix += 1;
      }
      key = `${baseKey}#${suffix}`;
    }
    seenKeys.add(key);
    result.push({ node: child, key });
  });
  return result;
}

function getEstimatedHeight(node: ReactNode): number | undefined {
  if (!isValidElement<MasonryItemProps>(node)) return undefined;
  const value = node.props.estimatedHeight;
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return value;
  }
  return undefined;
}

function setRef<T>(ref: ForwardedRef<T> | undefined, value: T | null): void {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref != null) {
    ref.current = value;
  }
}

interface PackedCellPlacement {
  col: number;
  start: number;
  span: number;
}

function placementsEqual(
  a: readonly PackedCellPlacement[] | null,
  b: readonly PackedCellPlacement[] | null,
): boolean {
  if (a === b) return true;
  if (!a || !b || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i].col !== b[i].col || a[i].start !== b[i].start || a[i].span !== b[i].span) {
      return false;
    }
  }
  return true;
}

export const MasonryItem = forwardRef<HTMLDivElement, MasonryItemProps>(
  ({ estimatedHeight: _estimatedHeight, className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("min-w-0 break-inside-avoid", className)}
        data-slot="masonry-item"
        {...props}
      >
        {children}
      </div>
    );
  },
);
MasonryItem.displayName = "Masonry.Item";

const MasonryRoot = forwardRef<HTMLDivElement, MasonryProps>(
  (
    {
      columns = DEFAULT_COLUMNS,
      minColumnWidth,
      responsive = true,
      gap = DEFAULT_GAP,
      sequential = false,
      onColumnsChange,
      children,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const cellRefs = useRef<Array<HTMLDivElement | null>>([]);
    const [containerWidth, setContainerWidth] = useState<number | null>(null);
    const [packedPlacements, setPackedPlacements] = useState<PackedCellPlacement[] | null>(null);

    const handleRef = useCallback(
      (element: HTMLDivElement | null) => {
        containerRef.current = element;
        setRef(ref, element);
      },
      [ref],
    );

    const items = useMemo(() => flattenChildren(children), [children]);
    cellRefs.current.length = items.length;

    const { columnGapClass, columnGapStyle, rowGapClass, rowGapStyle, columnGapPx, rowGapPx } =
      useMemo(() => resolveGapConfig(gap), [gap]);

    const resolvedColumns = useMemo(
      () =>
        resolveMasonryColumns(
          columns,
          containerWidth,
          minColumnWidth,
          columnGapPx,
          responsive,
        ),
      [columns, containerWidth, minColumnWidth, columnGapPx, responsive],
    );

    const prevColumnsRef = useRef<number>(resolvedColumns);
    const onColumnsChangeRef = useRef(onColumnsChange);
    onColumnsChangeRef.current = onColumnsChange;

    useEffect(() => {
      if (prevColumnsRef.current !== resolvedColumns) {
        prevColumnsRef.current = resolvedColumns;
        onColumnsChangeRef.current?.(resolvedColumns);
      }
    }, [resolvedColumns]);

    // Deterministic SSR / zero-height fallback placement (preserves balanced estimatedHeight & sequential order).
    const fallbackPlacements = useMemo(() => {
      const indexed = items.map((entry, index) => ({ entry, index }));
      const hasHeightHints =
        !sequential && items.some((entry) => getEstimatedHeight(entry.node) !== undefined);
      const distributed = distributeMasonryColumns(indexed, resolvedColumns, {
        sequential: sequential || !hasHeightHints,
        getWeight: hasHeightHints
          ? (item) => getEstimatedHeight(item.entry.node) ?? 1
          : undefined,
      });

      const placementByIndex: Array<{ col: number; rowIndex: number }> = new Array(items.length);
      distributed.forEach((colItems, col) => {
        colItems.forEach((item, rowIndex) => {
          placementByIndex[item.index] = { col, rowIndex };
        });
      });
      return placementByIndex;
    }, [items, resolvedColumns, sequential]);

    const packMetricsRef = useRef({
      resolvedColumns,
      rowGapPx,
      sequential,
      itemCount: items.length,
    });
    packMetricsRef.current = {
      resolvedColumns,
      rowGapPx,
      sequential,
      itemCount: items.length,
    };

    const measureAndPack = useCallback(() => {
      const wall = containerRef.current;
      if (!wall || !wall.isConnected) return;

      const {
        resolvedColumns: colCount,
        rowGapPx: gapY,
        sequential: isSequential,
        itemCount,
      } = packMetricsRef.current;

      if (itemCount === 0) {
        setPackedPlacements((prev) => (prev === null ? prev : null));
        return;
      }

      const heights: number[] = [];
      let anyMeasurable = false;
      for (let i = 0; i < itemCount; i += 1) {
        const cell = cellRefs.current[i];
        const height = cell ? cell.getBoundingClientRect().height : 0;
        if (Number.isFinite(height) && height > 0) {
          anyMeasurable = true;
          heights.push(height);
        } else {
          heights.push(0);
        }
      }

      if (!anyMeasurable) {
        setPackedPlacements((prev) => (prev === null ? prev : null));
        return;
      }

      const nextRows = new Array<number>(colCount).fill(1);
      const next: PackedCellPlacement[] = new Array(itemCount);
      for (let i = 0; i < itemCount; i += 1) {
        const span = Math.max(1, Math.ceil(heights[i] + gapY));
        let col: number;
        if (isSequential) {
          col = i % colCount;
        } else {
          const minRow = Math.min(...nextRows);
          col = nextRows.indexOf(minRow);
        }
        const start = nextRows[col];
        next[i] = { col, start, span };
        nextRows[col] += span;
      }

      setPackedPlacements((prev) => (placementsEqual(prev, next) ? prev : next));
    }, []);

    const itemKeysSignature = items.map((item) => item.key).join("\0");

    useIsomorphicLayoutEffect(() => {
      if (typeof window === "undefined") return;
      const element = containerRef.current;
      if (!element) return;

      const initialWidth = element.getBoundingClientRect().width;
      if (Number.isFinite(initialWidth) && initialWidth > 0) {
        setContainerWidth((prev) => (prev === initialWidth ? prev : initialWidth));
      }

      measureAndPack();
    }, [measureAndPack, resolvedColumns, rowGapPx, sequential, itemKeysSignature]);

    useEffect(() => {
      if (typeof window === "undefined") return;
      const element = containerRef.current;
      if (!element) return;

      const handleImageLoad = (event: Event) => {
        if ((event.target as HTMLElement | null)?.tagName === "IMG") {
          measureAndPack();
        }
      };
      element.addEventListener("load", handleImageLoad, true);

      let observer: ResizeObserver | null = null;
      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver((entries) => {
          let shouldPack = false;
          for (const entry of entries) {
            if (entry.target === element) {
              const nextWidth = entry.contentRect.width;
              if (Number.isFinite(nextWidth) && nextWidth > 0) {
                setContainerWidth((prev) => (prev === nextWidth ? prev : nextWidth));
              }
              shouldPack = true;
            } else {
              shouldPack = true;
            }
          }
          if (shouldPack) {
            measureAndPack();
          }
        });
        observer.observe(element);
        for (const cell of cellRefs.current) {
          if (cell) observer.observe(cell);
        }
      }

      return () => {
        element.removeEventListener("load", handleImageLoad, true);
        observer?.disconnect();
      };
    }, [measureAndPack, itemKeysSignature]);

    const isPacked = packedPlacements !== null && packedPlacements.length === items.length;

    const mergedStyle: CSSProperties = {
      gridTemplateColumns: `repeat(${resolvedColumns}, minmax(0, 1fr))`,
      ...columnGapStyle,
      ...(isPacked ? { gridAutoRows: "1px", rowGap: "0px" } : rowGapStyle),
      ...style,
    };

    return (
      <div
        ref={handleRef}
        data-columns={resolvedColumns}
        data-masonry-packed={isPacked ? "true" : undefined}
        className={cn(
          "grid w-full min-w-0 items-start",
          columnGapClass,
          !isPacked ? rowGapClass : undefined,
          className,
        )}
        style={mergedStyle}
        data-slot="masonry"
        {...props}
        data-odui-component="masonry"
      >
        {items.map(({ node, key }, index) => {
          const packed = isPacked ? packedPlacements[index] : undefined;
          const fallback = fallbackPlacements[index];
          const colIndex = packed ? packed.col : (fallback?.col ?? index % resolvedColumns);
          const cellStyle: CSSProperties = packed
            ? {
                gridColumn: String(packed.col + 1),
                gridRow: `${packed.start} / span ${packed.span}`,
              }
            : {
                gridColumn: String(colIndex + 1),
                gridRow: String((fallback?.rowIndex ?? Math.floor(index / resolvedColumns)) + 1),
              };

          return (
            <div
              key={key}
              ref={(el) => {
                cellRefs.current[index] = el;
              }}
              data-slot="masonry-cell"
              data-column-index={colIndex}
              className="min-w-0 self-start"
              style={cellStyle}
            >
              {node}
            </div>
          );
        })}
      </div>
    );
  },
);
MasonryRoot.displayName = "Masonry";

export const Masonry = Object.assign(MasonryRoot, {
  Item: MasonryItem,
});
