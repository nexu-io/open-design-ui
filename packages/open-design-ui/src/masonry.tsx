/**
 * Masonry — responsive multi-column masonry layout aligned with the Open Design
 * spacing scale (`--od-space-4`, `--od-space-8`, `--od-space-12`,
 * `--od-space-18`, `--od-space-32`).
 *
 * Distributes variable-height items across columns in row-first reading order
 * (or balanced by optional `MasonryItem` `estimatedHeight` hints when
 * `sequential` is `false`), with SSR-safe container-responsive column reduction
 * via breakpoint maps or `minColumnWidth`.
 */

import {
  Children,
  Fragment,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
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
  /** Spacing between columns and items: token step, pixel number, or `[column, row]` tuple. Defaults to `"md"`. */
  gap?: MasonryGap | readonly [MasonryGap, MasonryGap];
  /** Distribute items strictly round-robin (`0..N-1`) in row-first reading order. */
  sequential?: boolean;
  /** Fired whenever the resolved responsive column count changes. */
  onColumnsChange?: (columns: number) => void;
  children?: ReactNode;
}

export interface MasonryItemProps extends HTMLAttributes<HTMLDivElement> {
  /** Optional estimated height (in pixels or relative units) for shortest-column balancing when `sequential` is false. */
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
const DEFAULT_GAP_PX = MASONRY_GAP_PX.md;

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
} {
  const raw = gap ?? "md";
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
    columnGapClass = masonryColumnGaps.md;
  }

  if (typeof rawRow === "number") {
    const px = sanitizeGapPx(rawRow);
    rowGapStyle = { rowGap: `${px}px` };
  } else if (isGapToken(rawRow)) {
    rowGapClass = masonryRowGaps[rawRow];
  } else {
    rowGapClass = masonryRowGaps.md;
  }

  return {
    columnGapClass,
    columnGapStyle,
    rowGapClass,
    rowGapStyle,
    columnGapPx: sanitizeGapPx(rawCol),
  };
}

/**
 * Resolves the active column count from a numeric or breakpoint `columns`
 * configuration, an optional measured container width, and an optional
 * `minColumnWidth` constraint.
 */
export function resolveMasonryColumns(
  columns: MasonryColumns | undefined,
  containerWidth: number | null,
  minColumnWidth?: number,
  gapPx = DEFAULT_GAP_PX,
): number {
  const safeGap = Number.isFinite(gapPx) ? Math.max(0, gapPx) : DEFAULT_GAP_PX;
  const hasMeasuredWidth =
    containerWidth !== null && Number.isFinite(containerWidth) && containerWidth > 0;
  const hasMinWidth =
    minColumnWidth !== undefined && Number.isFinite(minColumnWidth) && minColumnWidth > 0;

  let target: number;
  if (typeof columns === "number" || columns === undefined) {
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
      gap = "md",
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
    const [containerWidth, setContainerWidth] = useState<number | null>(null);

    const handleRef = useCallback(
      (element: HTMLDivElement | null) => {
        containerRef.current = element;
        setRef(ref, element);
      },
      [ref],
    );

    const needsObserver =
      (typeof columns === "object" && columns !== null) ||
      (minColumnWidth !== undefined && Number.isFinite(minColumnWidth) && minColumnWidth > 0);

    useEffect(() => {
      if (!needsObserver || typeof window === "undefined") return;
      const element = containerRef.current;
      if (!element) return;

      const updateWidth = (rawWidth: number) => {
        if (!Number.isFinite(rawWidth) || rawWidth <= 0) return;
        setContainerWidth((prev) => (prev === rawWidth ? prev : rawWidth));
      };

      const initialWidth = element.getBoundingClientRect().width;
      updateWidth(initialWidth);

      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        updateWidth(entry.contentRect.width);
      });
      observer.observe(element);
      return () => observer.disconnect();
    }, [needsObserver]);

    const { columnGapClass, columnGapStyle, rowGapClass, rowGapStyle, columnGapPx } = useMemo(
      () => resolveGapConfig(gap),
      [gap],
    );

    const resolvedColumns = useMemo(
      () =>
        resolveMasonryColumns(
          columns,
          needsObserver ? containerWidth : null,
          minColumnWidth,
          columnGapPx,
        ),
      [columns, needsObserver, containerWidth, minColumnWidth, columnGapPx],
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

    const distributed = useMemo(() => {
      const items = flattenChildren(children);
      const hasHeightHints =
        !sequential && items.some((entry) => getEstimatedHeight(entry.node) !== undefined);
      return distributeMasonryColumns(items, resolvedColumns, {
        sequential: sequential || !hasHeightHints,
        getWeight: hasHeightHints ? (entry) => getEstimatedHeight(entry.node) ?? 1 : undefined,
      });
    }, [children, resolvedColumns, sequential]);

    const mergedStyle: CSSProperties = {
      gridTemplateColumns: `repeat(${resolvedColumns}, minmax(0, 1fr))`,
      ...columnGapStyle,
      ...style,
    };

    return (
      <div
        ref={handleRef}
        data-columns={resolvedColumns}
        className={cn("grid w-full min-w-0 items-start", columnGapClass, className)}
        style={mergedStyle}
        data-slot="masonry"
        {...props}
        data-odui-component="masonry"
      >
        {distributed.map((columnItems, columnIndex) => (
          <div
            key={columnIndex}
            data-column-index={columnIndex}
            data-slot="masonry-column"
            className={cn("flex min-w-0 flex-col", rowGapClass)}
            style={rowGapStyle}
          >
            {columnItems.map(({ node, key }) => (
              <Fragment key={key}>{node}</Fragment>
            ))}
          </div>
        ))}
      </div>
    );
  },
);
MasonryRoot.displayName = "Masonry";

export const Masonry = Object.assign(MasonryRoot, {
  Item: MasonryItem,
});
