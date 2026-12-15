/**
 * Grid — 24-column CSS Grid system (`Row` / `Col`) wearing Open Design UI's
 * spacing tokens and responsive breakpoints (`sm`, `md`, `lg`, `xl`).
 *
 * Exported as both named primitives (`Row`, `Col`, `GridRow`, `GridCol`) and
 * compound `Grid` (`Grid`, `Grid.Row`, `Grid.Col`).
 */

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ForwardedRef,
  type HTMLAttributes,
} from "react";
import { cn } from "./cn.js";

export type GridGap = "none" | "xs" | "sm" | "md" | "lg" | "xl";
export type GridGutterValue = GridGap | number;
export type GridAlign = "start" | "center" | "end" | "stretch";
export type GridJustify = "start" | "center" | "end" | "between" | "around" | "evenly";

export type V33GridBreakpointId = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

export interface V33GridBreakpoint {
  readonly id: V33GridBreakpointId;
  readonly label: string;
  readonly minWidth: number;
}

/** v33 OpenDesign responsive grid breakpoints (320 / 480 / 640 / 1024 / 1366 / 1920 px). */
export const V33_GRID_BREAKPOINTS: readonly V33GridBreakpoint[] = [
  { id: "sm", label: "小", minWidth: 320 },
  { id: "md", label: "中", minWidth: 480 },
  { id: "lg", label: "大", minWidth: 640 },
  { id: "xl", label: "x-large", minWidth: 1024 },
  { id: "2xl", label: "xx-large", minWidth: 1366 },
  { id: "3xl", label: "xxx-large", minWidth: 1920 },
] as const;

/** v33 1920px-baseline 24-column grid specification (62px columns, 16px gutters, 32px margins). */
export const V33_GRID_SPEC = {
  width: 1920,
  columns: 24,
  margin: 32,
  gutter: 16,
  columnWidth: 62,
} as const;

export interface ResponsiveGridOptions {
  /** Fixed column width in pixels. Defaults to `V33_GRID_SPEC.columnWidth` (`62`). */
  columnWidth?: number;
  /** Fixed gutter width in pixels. Defaults to `V33_GRID_SPEC.gutter` (`16`). */
  gutter?: number;
  /** Minimum symmetric left/right margin in pixels. Defaults to `V33_GRID_SPEC.margin` (`32`). */
  minMargin?: number;
  /** Optional upper cap on resolved column count. */
  maxColumns?: number;
}

export interface ResponsiveGridMetrics {
  breakpoint: V33GridBreakpoint;
  columns: number;
  columnWidth: number;
  gutter: number;
  margin: number;
  gaps: number;
}

/**
 * Resolves the v33 whole-column responsive grid layout for a given viewport or
 * container width: keeps `columnWidth` and `gutter` constant, drops whole
 * columns when space tightens, and splits remaining width symmetrically into
 * left/right margins (`>= minMargin`).
 */
export function resolveResponsiveGridMetrics(
  viewportWidth: number,
  options?: ResponsiveGridOptions,
): ResponsiveGridMetrics {
  const safeWidth =
    Number.isFinite(viewportWidth) && viewportWidth >= 0 ? viewportWidth : V33_GRID_SPEC.width;
  const columnWidth =
    options?.columnWidth !== undefined &&
    Number.isFinite(options.columnWidth) &&
    options.columnWidth > 0
      ? options.columnWidth
      : V33_GRID_SPEC.columnWidth;
  const gutter =
    options?.gutter !== undefined && Number.isFinite(options.gutter) && options.gutter >= 0
      ? options.gutter
      : V33_GRID_SPEC.gutter;
  const minMargin =
    options?.minMargin !== undefined && Number.isFinite(options.minMargin) && options.minMargin >= 0
      ? options.minMargin
      : V33_GRID_SPEC.margin;

  let breakpoint = V33_GRID_BREAKPOINTS[0];
  for (const candidate of V33_GRID_BREAKPOINTS) {
    if (safeWidth >= candidate.minWidth) {
      breakpoint = candidate;
    }
  }

  const available = safeWidth - 2 * minMargin;
  let columns = Math.max(1, Math.floor((available + gutter) / (columnWidth + gutter)));
  if (
    options?.maxColumns !== undefined &&
    Number.isFinite(options.maxColumns) &&
    options.maxColumns >= 1
  ) {
    columns = Math.min(Math.floor(options.maxColumns), columns);
  }

  const gaps = Math.max(0, columns - 1);
  const used = columns * columnWidth + gaps * gutter;
  const margin = Math.max(0, (safeWidth - used) / 2);

  return {
    breakpoint,
    columns,
    columnWidth,
    gutter,
    margin,
    gaps,
  };
}

export interface ColResponsiveSpec {
  /** Number of grid tracks this column spans (`1`–`24`). */
  span?: number;
  /** Number of leading tracks to skip before this column (`0`–`23`). `0` resets to auto placement. */
  offset?: number;
  /** Visual order (`0`–`24` for responsive breakpoints). */
  order?: number;
}

export type ColBreakpointValue = number | ColResponsiveSpec;

export interface RowProps extends HTMLAttributes<HTMLDivElement> {
  /** Gap between columns/rows: a token step, pixel number, or `[column, row]` tuple. */
  gutter?: GridGutterValue | readonly [GridGutterValue, GridGutterValue];
  /** Cross-axis alignment of items within each row (`align-items`). */
  align?: GridAlign;
  /** Inline-axis distribution of grid tracks (`justify-content`). */
  justify?: GridJustify;
  /** Total column tracks in the grid. Defaults to `24`. */
  columns?: number;
  /** Whether items wrap onto new grid rows (`true`) or flow into a single horizontal track (`false`). */
  wrap?: boolean;
  /**
   * Enables v33's whole-column responsive grid mode with fixed column widths
   * and symmetric left/right margins (`>= minMargin`) computed from container width.
   */
  fluidMargin?: boolean;
  /** Fixed column width in pixels used when `fluidMargin` is `true`. Defaults to `62`. */
  columnWidth?: number;
  /** Minimum symmetric inline margin in pixels used when `fluidMargin` is `true`. Defaults to `32`. */
  minMargin?: number;
}

export type GridRowProps = RowProps;
export type GridProps = RowProps;

export interface ColProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of tracks this column spans (`1`–`columns`). Defaults to spanning the full row. */
  span?: number;
  /** Number of leading tracks to offset (`0`–`columns - 1`), mapped to CSS Grid start line `offset + 1`. */
  offset?: number;
  /** Flex/grid visual order of the column. */
  order?: number;
  /** Responsive layout override from the `sm` breakpoint (`>= 40rem`). */
  sm?: ColBreakpointValue;
  /** Responsive layout override from the `md` breakpoint (`>= 48rem`). */
  md?: ColBreakpointValue;
  /** Responsive layout override from the `lg` breakpoint (`>= 64rem`). */
  lg?: ColBreakpointValue;
  /** Responsive layout override from the `xl` breakpoint (`>= 80rem`). */
  xl?: ColBreakpointValue;
}

export type GridColProps = ColProps;

/** Named gutter steps mapped to Open Design spacing tokens (0 / 4 / 8 / 12 / 18 / 32 px). */
export const gridGutters: Record<GridGap, string> = {
  none: "gap-0",
  xs: "gap-(--od-space-4)",
  sm: "gap-(--od-space-8)",
  md: "gap-(--od-space-12)",
  lg: "gap-(--od-space-18)",
  xl: "gap-(--od-space-32)",
};

const gridColumnGutters: Record<GridGap, string> = {
  none: "gap-x-0",
  xs: "gap-x-(--od-space-4)",
  sm: "gap-x-(--od-space-8)",
  md: "gap-x-(--od-space-12)",
  lg: "gap-x-(--od-space-18)",
  xl: "gap-x-(--od-space-32)",
};

const gridRowGutters: Record<GridGap, string> = {
  none: "gap-y-0",
  xs: "gap-y-(--od-space-4)",
  sm: "gap-y-(--od-space-8)",
  md: "gap-y-(--od-space-12)",
  lg: "gap-y-(--od-space-18)",
  xl: "gap-y-(--od-space-32)",
};

const alignClasses: Record<GridAlign, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
};

const justifyClasses: Record<GridJustify, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
  evenly: "justify-evenly",
};

const rowColumnsClasses: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
  7: "grid-cols-7",
  8: "grid-cols-8",
  9: "grid-cols-9",
  10: "grid-cols-10",
  11: "grid-cols-11",
  12: "grid-cols-12",
  13: "grid-cols-13",
  14: "grid-cols-14",
  15: "grid-cols-15",
  16: "grid-cols-16",
  17: "grid-cols-17",
  18: "grid-cols-18",
  19: "grid-cols-19",
  20: "grid-cols-20",
  21: "grid-cols-21",
  22: "grid-cols-22",
  23: "grid-cols-23",
  24: "grid-cols-24",
};

const colSpanClasses: Record<number, string> = {
  1: "col-span-1",
  2: "col-span-2",
  3: "col-span-3",
  4: "col-span-4",
  5: "col-span-5",
  6: "col-span-6",
  7: "col-span-7",
  8: "col-span-8",
  9: "col-span-9",
  10: "col-span-10",
  11: "col-span-11",
  12: "col-span-12",
  13: "col-span-13",
  14: "col-span-14",
  15: "col-span-15",
  16: "col-span-16",
  17: "col-span-17",
  18: "col-span-18",
  19: "col-span-19",
  20: "col-span-20",
  21: "col-span-21",
  22: "col-span-22",
  23: "col-span-23",
  24: "col-span-24",
};

const colStartClasses: Record<number, string> = {
  0: "col-start-auto",
  2: "col-start-2",
  3: "col-start-3",
  4: "col-start-4",
  5: "col-start-5",
  6: "col-start-6",
  7: "col-start-7",
  8: "col-start-8",
  9: "col-start-9",
  10: "col-start-10",
  11: "col-start-11",
  12: "col-start-12",
  13: "col-start-13",
  14: "col-start-14",
  15: "col-start-15",
  16: "col-start-16",
  17: "col-start-17",
  18: "col-start-18",
  19: "col-start-19",
  20: "col-start-20",
  21: "col-start-21",
  22: "col-start-22",
  23: "col-start-23",
  24: "col-start-24",
};

const colOrderClasses: Record<number, string> = {
  0: "order-0",
  1: "order-1",
  2: "order-2",
  3: "order-3",
  4: "order-4",
  5: "order-5",
  6: "order-6",
  7: "order-7",
  8: "order-8",
  9: "order-9",
  10: "order-10",
  11: "order-11",
  12: "order-12",
  13: "order-13",
  14: "order-14",
  15: "order-15",
  16: "order-16",
  17: "order-17",
  18: "order-18",
  19: "order-19",
  20: "order-20",
  21: "order-21",
  22: "order-22",
  23: "order-23",
  24: "order-24",
};

type GridBreakpoint = "sm" | "md" | "lg" | "xl";

const responsiveSpanClasses: Record<GridBreakpoint, Record<number, string>> = {
  sm: {
    1: "sm:col-span-1",
    2: "sm:col-span-2",
    3: "sm:col-span-3",
    4: "sm:col-span-4",
    5: "sm:col-span-5",
    6: "sm:col-span-6",
    7: "sm:col-span-7",
    8: "sm:col-span-8",
    9: "sm:col-span-9",
    10: "sm:col-span-10",
    11: "sm:col-span-11",
    12: "sm:col-span-12",
    13: "sm:col-span-13",
    14: "sm:col-span-14",
    15: "sm:col-span-15",
    16: "sm:col-span-16",
    17: "sm:col-span-17",
    18: "sm:col-span-18",
    19: "sm:col-span-19",
    20: "sm:col-span-20",
    21: "sm:col-span-21",
    22: "sm:col-span-22",
    23: "sm:col-span-23",
    24: "sm:col-span-24",
  },
  md: {
    1: "md:col-span-1",
    2: "md:col-span-2",
    3: "md:col-span-3",
    4: "md:col-span-4",
    5: "md:col-span-5",
    6: "md:col-span-6",
    7: "md:col-span-7",
    8: "md:col-span-8",
    9: "md:col-span-9",
    10: "md:col-span-10",
    11: "md:col-span-11",
    12: "md:col-span-12",
    13: "md:col-span-13",
    14: "md:col-span-14",
    15: "md:col-span-15",
    16: "md:col-span-16",
    17: "md:col-span-17",
    18: "md:col-span-18",
    19: "md:col-span-19",
    20: "md:col-span-20",
    21: "md:col-span-21",
    22: "md:col-span-22",
    23: "md:col-span-23",
    24: "md:col-span-24",
  },
  lg: {
    1: "lg:col-span-1",
    2: "lg:col-span-2",
    3: "lg:col-span-3",
    4: "lg:col-span-4",
    5: "lg:col-span-5",
    6: "lg:col-span-6",
    7: "lg:col-span-7",
    8: "lg:col-span-8",
    9: "lg:col-span-9",
    10: "lg:col-span-10",
    11: "lg:col-span-11",
    12: "lg:col-span-12",
    13: "lg:col-span-13",
    14: "lg:col-span-14",
    15: "lg:col-span-15",
    16: "lg:col-span-16",
    17: "lg:col-span-17",
    18: "lg:col-span-18",
    19: "lg:col-span-19",
    20: "lg:col-span-20",
    21: "lg:col-span-21",
    22: "lg:col-span-22",
    23: "lg:col-span-23",
    24: "lg:col-span-24",
  },
  xl: {
    1: "xl:col-span-1",
    2: "xl:col-span-2",
    3: "xl:col-span-3",
    4: "xl:col-span-4",
    5: "xl:col-span-5",
    6: "xl:col-span-6",
    7: "xl:col-span-7",
    8: "xl:col-span-8",
    9: "xl:col-span-9",
    10: "xl:col-span-10",
    11: "xl:col-span-11",
    12: "xl:col-span-12",
    13: "xl:col-span-13",
    14: "xl:col-span-14",
    15: "xl:col-span-15",
    16: "xl:col-span-16",
    17: "xl:col-span-17",
    18: "xl:col-span-18",
    19: "xl:col-span-19",
    20: "xl:col-span-20",
    21: "xl:col-span-21",
    22: "xl:col-span-22",
    23: "xl:col-span-23",
    24: "xl:col-span-24",
  },
};

const responsiveStartClasses: Record<GridBreakpoint, Record<number, string>> = {
  sm: {
    0: "sm:col-start-auto",
    2: "sm:col-start-2",
    3: "sm:col-start-3",
    4: "sm:col-start-4",
    5: "sm:col-start-5",
    6: "sm:col-start-6",
    7: "sm:col-start-7",
    8: "sm:col-start-8",
    9: "sm:col-start-9",
    10: "sm:col-start-10",
    11: "sm:col-start-11",
    12: "sm:col-start-12",
    13: "sm:col-start-13",
    14: "sm:col-start-14",
    15: "sm:col-start-15",
    16: "sm:col-start-16",
    17: "sm:col-start-17",
    18: "sm:col-start-18",
    19: "sm:col-start-19",
    20: "sm:col-start-20",
    21: "sm:col-start-21",
    22: "sm:col-start-22",
    23: "sm:col-start-23",
    24: "sm:col-start-24",
  },
  md: {
    0: "md:col-start-auto",
    2: "md:col-start-2",
    3: "md:col-start-3",
    4: "md:col-start-4",
    5: "md:col-start-5",
    6: "md:col-start-6",
    7: "md:col-start-7",
    8: "md:col-start-8",
    9: "md:col-start-9",
    10: "md:col-start-10",
    11: "md:col-start-11",
    12: "md:col-start-12",
    13: "md:col-start-13",
    14: "md:col-start-14",
    15: "md:col-start-15",
    16: "md:col-start-16",
    17: "md:col-start-17",
    18: "md:col-start-18",
    19: "md:col-start-19",
    20: "md:col-start-20",
    21: "md:col-start-21",
    22: "md:col-start-22",
    23: "md:col-start-23",
    24: "md:col-start-24",
  },
  lg: {
    0: "lg:col-start-auto",
    2: "lg:col-start-2",
    3: "lg:col-start-3",
    4: "lg:col-start-4",
    5: "lg:col-start-5",
    6: "lg:col-start-6",
    7: "lg:col-start-7",
    8: "lg:col-start-8",
    9: "lg:col-start-9",
    10: "lg:col-start-10",
    11: "lg:col-start-11",
    12: "lg:col-start-12",
    13: "lg:col-start-13",
    14: "lg:col-start-14",
    15: "lg:col-start-15",
    16: "lg:col-start-16",
    17: "lg:col-start-17",
    18: "lg:col-start-18",
    19: "lg:col-start-19",
    20: "lg:col-start-20",
    21: "lg:col-start-21",
    22: "lg:col-start-22",
    23: "lg:col-start-23",
    24: "lg:col-start-24",
  },
  xl: {
    0: "xl:col-start-auto",
    2: "xl:col-start-2",
    3: "xl:col-start-3",
    4: "xl:col-start-4",
    5: "xl:col-start-5",
    6: "xl:col-start-6",
    7: "xl:col-start-7",
    8: "xl:col-start-8",
    9: "xl:col-start-9",
    10: "xl:col-start-10",
    11: "xl:col-start-11",
    12: "xl:col-start-12",
    13: "xl:col-start-13",
    14: "xl:col-start-14",
    15: "xl:col-start-15",
    16: "xl:col-start-16",
    17: "xl:col-start-17",
    18: "xl:col-start-18",
    19: "xl:col-start-19",
    20: "xl:col-start-20",
    21: "xl:col-start-21",
    22: "xl:col-start-22",
    23: "xl:col-start-23",
    24: "xl:col-start-24",
  },
};

const responsiveOrderClasses: Record<GridBreakpoint, Record<number, string>> = {
  sm: {
    0: "sm:order-0",
    1: "sm:order-1",
    2: "sm:order-2",
    3: "sm:order-3",
    4: "sm:order-4",
    5: "sm:order-5",
    6: "sm:order-6",
    7: "sm:order-7",
    8: "sm:order-8",
    9: "sm:order-9",
    10: "sm:order-10",
    11: "sm:order-11",
    12: "sm:order-12",
    13: "sm:order-13",
    14: "sm:order-14",
    15: "sm:order-15",
    16: "sm:order-16",
    17: "sm:order-17",
    18: "sm:order-18",
    19: "sm:order-19",
    20: "sm:order-20",
    21: "sm:order-21",
    22: "sm:order-22",
    23: "sm:order-23",
    24: "sm:order-24",
  },
  md: {
    0: "md:order-0",
    1: "md:order-1",
    2: "md:order-2",
    3: "md:order-3",
    4: "md:order-4",
    5: "md:order-5",
    6: "md:order-6",
    7: "md:order-7",
    8: "md:order-8",
    9: "md:order-9",
    10: "md:order-10",
    11: "md:order-11",
    12: "md:order-12",
    13: "md:order-13",
    14: "md:order-14",
    15: "md:order-15",
    16: "md:order-16",
    17: "md:order-17",
    18: "md:order-18",
    19: "md:order-19",
    20: "md:order-20",
    21: "md:order-21",
    22: "md:order-22",
    23: "md:order-23",
    24: "md:order-24",
  },
  lg: {
    0: "lg:order-0",
    1: "lg:order-1",
    2: "lg:order-2",
    3: "lg:order-3",
    4: "lg:order-4",
    5: "lg:order-5",
    6: "lg:order-6",
    7: "lg:order-7",
    8: "lg:order-8",
    9: "lg:order-9",
    10: "lg:order-10",
    11: "lg:order-11",
    12: "lg:order-12",
    13: "lg:order-13",
    14: "lg:order-14",
    15: "lg:order-15",
    16: "lg:order-16",
    17: "lg:order-17",
    18: "lg:order-18",
    19: "lg:order-19",
    20: "lg:order-20",
    21: "lg:order-21",
    22: "lg:order-22",
    23: "lg:order-23",
    24: "lg:order-24",
  },
  xl: {
    0: "xl:order-0",
    1: "xl:order-1",
    2: "xl:order-2",
    3: "xl:order-3",
    4: "xl:order-4",
    5: "xl:order-5",
    6: "xl:order-6",
    7: "xl:order-7",
    8: "xl:order-8",
    9: "xl:order-9",
    10: "xl:order-10",
    11: "xl:order-11",
    12: "xl:order-12",
    13: "xl:order-13",
    14: "xl:order-14",
    15: "xl:order-15",
    16: "xl:order-16",
    17: "xl:order-17",
    18: "xl:order-18",
    19: "xl:order-19",
    20: "xl:order-20",
    21: "xl:order-21",
    22: "xl:order-22",
    23: "xl:order-23",
    24: "xl:order-24",
  },
};

interface GridContextValue {
  inGrid: boolean;
  columns: number;
}

const GridContext = createContext<GridContextValue>({ inGrid: false, columns: 24 });

function isGridGap(value: unknown): value is GridGap {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(gridGutters, value);
}

function toSafePx(value: number): string | undefined {
  if (!Number.isFinite(value)) return undefined;
  return `${Math.max(0, value)}px`;
}

function resolveColumns(columns: number | undefined): number {
  if (columns === undefined || !Number.isFinite(columns)) return 24;
  return Math.max(1, Math.floor(columns));
}

function clampSpan(span: number | undefined, maxColumns: number): number | undefined {
  if (span === undefined || !Number.isFinite(span)) return undefined;
  return Math.min(maxColumns, Math.max(1, Math.floor(span)));
}

function clampOffset(offset: number | undefined, maxColumns: number): number | undefined {
  if (offset === undefined || !Number.isFinite(offset)) return undefined;
  const maxOffset = Math.max(0, maxColumns - 1);
  return Math.min(maxOffset, Math.max(0, Math.floor(offset)));
}

function resolveGutter(gutter: RowProps["gutter"]): {
  gutterClass?: string;
  gutterStyle?: CSSProperties;
} {
  const resolved = gutter ?? "md";

  if (Array.isArray(resolved)) {
    const [columnGutter, rowGutter] = resolved;
    const classes: string[] = [];
    const gutterStyle: CSSProperties = {};

    if (typeof columnGutter === "number") {
      const px = toSafePx(columnGutter);
      if (px !== undefined) gutterStyle.columnGap = px;
    } else if (isGridGap(columnGutter)) {
      classes.push(gridColumnGutters[columnGutter]);
    }

    if (typeof rowGutter === "number") {
      const px = toSafePx(rowGutter);
      if (px !== undefined) gutterStyle.rowGap = px;
    } else if (isGridGap(rowGutter)) {
      classes.push(gridRowGutters[rowGutter]);
    }

    return {
      gutterClass: classes.length > 0 ? cn(classes) : undefined,
      gutterStyle: Object.keys(gutterStyle).length > 0 ? gutterStyle : undefined,
    };
  }

  if (typeof resolved === "number") {
    const px = toSafePx(resolved);
    return px !== undefined ? { gutterStyle: { gap: px } } : {};
  }

  if (isGridGap(resolved)) {
    return { gutterClass: gridGutters[resolved] };
  }

  return {};
}

function resolveResponsiveClasses(
  breakpoint: GridBreakpoint,
  value: ColBreakpointValue | undefined,
  columns: number,
  inheritedOffset: number,
): { classes: string[]; nextOffset: number } {
  if (value === undefined) return { classes: [], nextOffset: inheritedOffset };
  const spec: ColResponsiveSpec = typeof value === "number" ? { span: value } : value;
  const classes: string[] = [];
  const staticLimit = Math.min(columns, 24);

  const safeSpan = clampSpan(spec.span, staticLimit);
  if (safeSpan !== undefined) {
    classes.push(responsiveSpanClasses[breakpoint][safeSpan]);
  }

  const safeOffset = clampOffset(spec.offset, staticLimit);
  let nextOffset = inheritedOffset;
  if (safeOffset !== undefined) {
    nextOffset = safeOffset;
    classes.push(
      safeOffset === 0
        ? responsiveStartClasses[breakpoint][0]
        : responsiveStartClasses[breakpoint][safeOffset + 1],
    );
  } else if (safeSpan !== undefined && inheritedOffset > 0 && inheritedOffset + 1 <= staticLimit) {
    classes.push(responsiveStartClasses[breakpoint][inheritedOffset + 1]);
  }

  if (spec.order !== undefined && Number.isFinite(spec.order)) {
    const safeOrder = Math.min(24, Math.max(0, Math.trunc(spec.order)));
    classes.push(responsiveOrderClasses[breakpoint][safeOrder]);
  }

  return { classes, nextOffset };
}

const GRID_GAP_PX: Record<GridGap, number> = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 18,
  xl: 32,
};

function resolveGutterPx(gutter: RowProps["gutter"]): number {
  if (gutter === undefined) return V33_GRID_SPEC.gutter;
  const columnGutter = Array.isArray(gutter) ? gutter[0] : gutter;
  if (typeof columnGutter === "number") {
    return Number.isFinite(columnGutter) ? Math.max(0, columnGutter) : V33_GRID_SPEC.gutter;
  }
  if (isGridGap(columnGutter)) {
    return GRID_GAP_PX[columnGutter];
  }
  return V33_GRID_SPEC.gutter;
}

function setElementRef<T>(ref: ForwardedRef<T> | undefined, value: T | null): void {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref != null) {
    ref.current = value;
  }
}

export const Row = forwardRef<HTMLDivElement, RowProps>(
  (
    {
      gutter,
      align = "stretch",
      justify,
      columns = 24,
      wrap = true,
      fluidMargin = false,
      columnWidth,
      minMargin,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const { inGrid } = useContext(GridContext);
    const rowRef = useRef<HTMLDivElement | null>(null);
    const [measuredWidth, setMeasuredWidth] = useState<number | null>(null);

    const handleRef = useCallback(
      (element: HTMLDivElement | null) => {
        rowRef.current = element;
        setElementRef(ref, element);
      },
      [ref],
    );

    useEffect(() => {
      if (!fluidMargin || typeof window === "undefined") return;
      const element = rowRef.current;
      if (!element) return;

      const updateWidth = (rawWidth: number) => {
        if (!Number.isFinite(rawWidth) || rawWidth <= 0) return;
        setMeasuredWidth((prev) => (prev === rawWidth ? prev : rawWidth));
      };

      updateWidth(element.getBoundingClientRect().width);

      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        const borderBoxWidth = entry.borderBoxSize?.[0]?.inlineSize;
        const rectWidth = element.getBoundingClientRect().width;
        updateWidth(
          borderBoxWidth && borderBoxWidth > 0
            ? borderBoxWidth
            : rectWidth > 0
              ? rectWidth
              : entry.contentRect.width,
        );
      });
      try {
        observer.observe(element, { box: "border-box" });
      } catch {
        observer.observe(element);
      }
      return () => observer.disconnect();
    }, [fluidMargin]);

    const fluidGutterPx = resolveGutterPx(gutter);
    const safeMinMargin =
      minMargin !== undefined && Number.isFinite(minMargin) && minMargin >= 0
        ? minMargin
        : V33_GRID_SPEC.margin;

    const fluidMetrics = useMemo(() => {
      if (!fluidMargin || measuredWidth === null) return null;
      return resolveResponsiveGridMetrics(measuredWidth, {
        columnWidth,
        gutter: fluidGutterPx,
        minMargin: safeMinMargin,
      });
    }, [fluidMargin, measuredWidth, columnWidth, fluidGutterPx, safeMinMargin]);

    const safeColumns = fluidMetrics ? fluidMetrics.columns : resolveColumns(columns);
    const contextValue = useMemo<GridContextValue>(
      () => ({ inGrid: true, columns: safeColumns }),
      [safeColumns],
    );
    const effectiveGutter = gutter !== undefined ? gutter : fluidMargin ? V33_GRID_SPEC.gutter : "md";
    const { gutterClass, gutterStyle } = resolveGutter(effectiveGutter);

    const columnsClass =
      !fluidMetrics && safeColumns <= 24 ? rowColumnsClasses[safeColumns] : undefined;
    const computedStyle: CSSProperties = {
      ...gutterStyle,
      ...(fluidMargin
        ? {
            paddingInline: `${fluidMetrics ? fluidMetrics.margin : safeMinMargin}px`,
            ...(fluidMetrics
              ? { gridTemplateColumns: `repeat(${fluidMetrics.columns}, minmax(0, 1fr))` }
              : safeColumns > 24
                ? { gridTemplateColumns: `repeat(${safeColumns}, minmax(0, 1fr))` }
                : undefined),
          }
        : safeColumns > 24
          ? { gridTemplateColumns: `repeat(${safeColumns}, minmax(0, 1fr))` }
          : undefined),
    };
    const hasComputedStyle = Object.keys(computedStyle).length > 0;
    const mergedStyle = hasComputedStyle ? { ...computedStyle, ...style } : style;

    return (
      <GridContext.Provider value={contextValue}>
        <div
          ref={handleRef}
          data-columns={safeColumns}
          data-wrap={wrap ? "true" : "false"}
          data-fluid-margin={fluidMargin ? "true" : undefined}
          data-breakpoint={fluidMetrics?.breakpoint.id}
          data-margin={fluidMargin ? String(fluidMetrics ? fluidMetrics.margin : safeMinMargin) : undefined}
          className={cn(
            "grid w-full min-w-0",
            columnsClass,
            wrap ? "grid-flow-row" : "grid-flow-col",
            alignClasses[align],
            justify ? justifyClasses[justify] : undefined,
            gutterClass,
            className,
          )}
          style={mergedStyle}
          data-slot="grid-row"
          {...props}
          data-odui-component={inGrid ? undefined : "grid"}
        >
          {children}
        </div>
      </GridContext.Provider>
    );
  },
);
Row.displayName = "Grid.Row";

export const Col = forwardRef<HTMLDivElement, ColProps>(
  (
    {
      span,
      offset,
      order,
      sm,
      md,
      lg,
      xl,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const { inGrid, columns } = useContext(GridContext);
    const contextValue = useMemo<GridContextValue>(
      () => ({ inGrid: true, columns }),
      [columns],
    );
    const safeSpan = clampSpan(span, columns);
    const safeOffset = clampOffset(offset, columns);
    const safeOrder = order !== undefined && Number.isFinite(order) ? Math.trunc(order) : undefined;

    const classes: string[] = ["min-w-0"];
    const computedStyle: CSSProperties = {};

    if (safeSpan === undefined) {
      classes.push("col-span-full");
    } else if (safeSpan <= 24) {
      classes.push(colSpanClasses[safeSpan]);
    } else {
      computedStyle.gridColumn = `span ${safeSpan} / span ${safeSpan}`;
    }

    if (safeOffset !== undefined && safeOffset > 0) {
      const startLine = safeOffset + 1;
      if (startLine <= 24 && (safeSpan === undefined || safeSpan <= 24)) {
        classes.push(colStartClasses[startLine]);
      } else if (safeSpan !== undefined) {
        computedStyle.gridColumn = `${startLine} / span ${safeSpan}`;
      } else {
        computedStyle.gridColumnStart = startLine;
      }
    }

    if (safeOrder !== undefined) {
      if (safeOrder >= 0 && safeOrder <= 24) {
        classes.push(colOrderClasses[safeOrder]);
      } else {
        computedStyle.order = safeOrder;
      }
    }

    let activeOffset = safeOffset !== undefined && safeOffset > 0 ? safeOffset : 0;
    for (const [bp, bpValue] of [
      ["sm", sm],
      ["md", md],
      ["lg", lg],
      ["xl", xl],
    ] as const) {
      const resolved = resolveResponsiveClasses(bp, bpValue, columns, activeOffset);
      classes.push(...resolved.classes);
      activeOffset = resolved.nextOffset;
    }

    const hasComputedStyle = Object.keys(computedStyle).length > 0;
    const mergedStyle = hasComputedStyle ? { ...computedStyle, ...style } : style;

    return (
      <GridContext.Provider value={contextValue}>
        <div
          ref={ref}
          data-span={safeSpan}
          data-offset={safeOffset && safeOffset > 0 ? safeOffset : undefined}
          className={cn(classes, className)}
          style={mergedStyle}
          data-slot="grid-col"
          {...props}
          data-odui-component={inGrid ? undefined : "grid"}
        >
          {children}
        </div>
      </GridContext.Provider>
    );
  },
);
Col.displayName = "Grid.Col";

export const GridRow = Row;
export const GridCol = Col;

export const Grid = Object.assign(Row, {
  Row,
  Col,
});
