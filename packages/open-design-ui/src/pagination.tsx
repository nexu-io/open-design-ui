/**
 * Pagination — page navigation with v33 circular active indicator, compact
 * ellipsis folding, pill Dropdown page-size selector, and simple `current / total`
 * mode wearing Open Design UI's semantic tokens.
 */

import {
  forwardRef,
  useEffect,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";
import {
  Dropdown,
  DropdownContent,
  DropdownRadioGroup,
  DropdownRadioItem,
  DropdownTrigger,
} from "./dropdown.js";

export type PaginationSize = "sm" | "md";
export type PaginationRangeItem = number | "ellipsis";

function range(start: number, end: number): number[] {
  const result: number[] = [];
  for (let value = start; value <= end; value += 1) {
    result.push(value);
  }
  return result;
}

function toSafeInt(value: number | undefined, fallback: number, min: number): number {
  if (value === undefined || !Number.isFinite(value)) return Math.max(min, Math.floor(fallback));
  return Math.max(min, Math.floor(value));
}

function clampPage(page: number, totalPages: number): number {
  if (!Number.isFinite(totalPages) || totalPages <= 0) return 1;
  const safeTotal = Math.floor(totalPages);
  const safePage = Number.isFinite(page) ? Math.floor(page) : 1;
  return Math.min(Math.max(1, safePage), safeTotal);
}

/**
 * Computes the visible page numbers and `"ellipsis"` slots for a given page,
 * total page count, and sibling window while keeping total slot width stable.
 */
export function getPaginationRange(
  currentPage: number,
  totalPages: number,
  siblingCount = 1,
): PaginationRangeItem[] {
  const safeTotal = Number.isFinite(totalPages) ? Math.floor(totalPages) : 0;
  if (safeTotal <= 0) return [];

  const siblings = Number.isFinite(siblingCount) ? Math.max(0, Math.floor(siblingCount)) : 1;
  const page = clampPage(currentPage, safeTotal);
  const edgeCount = 2 * siblings + 3;

  if (safeTotal <= edgeCount + 2) {
    return range(1, safeTotal);
  }

  if (page <= edgeCount - siblings) {
    return [...range(1, edgeCount), "ellipsis", safeTotal];
  }

  if (page > safeTotal - edgeCount + siblings) {
    return [1, "ellipsis", ...range(safeTotal - edgeCount + 1, safeTotal)];
  }

  return [1, "ellipsis", ...range(page - siblings, page + siblings), "ellipsis", safeTotal];
}

function ChevronLeftIcon() {
  return (
    <svg
      className="size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M10.8284 12.0007L15.7782 16.9504L14.364 18.3646L8 12.0007L14.364 5.63672L15.7782 7.05093L10.8284 12.0007Z" />
    </svg>
  );
}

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

const pageButtonFocus = cn(
  "outline-hidden",
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:-outline-offset-2 data-[preview-state=focus]:outline-ring",
);

const pageButtonBase = cn(
  "inline-flex shrink-0 items-center justify-center select-none font-sans font-medium tabular-nums",
  "m-0 p-0 border-0 rounded-full appearance-none bg-transparent cursor-pointer",
  "ease-out-quint duration-press",
  "disabled:bg-transparent disabled:text-(--od-tab-disabled) disabled:cursor-not-allowed",
  pageButtonFocus,
);

const pageButtonIdle = cn(
  "text-(--od-tab-idle)",
  "enabled:hover:bg-hover enabled:hover:text-text-0 data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
  "enabled:active:scale-[0.96] data-[preview-state=active]:scale-[0.96]",
);

const pageButtonCurrent = cn(
  "bg-(--od-pagination-current-bg) text-text-0 font-medium",
  "enabled:hover:bg-(--od-pagination-current-bg) data-[preview-state=hover]:bg-(--od-pagination-current-bg)",
  "enabled:active:scale-[0.96] data-[preview-state=active]:scale-[0.96]",
);

const arrowButton = cn(
  pageButtonBase,
  pageButtonIdle,
  "transition-[background-color,color,transform,scale]",
);

const itemSizes: Record<PaginationSize, string> = {
  sm: "size-6 min-w-6 text-step-12 leading-none",
  md: "size-8 min-w-8 text-step-14 leading-none",
};

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
const DEFAULT_FORMAT_PAGE_SIZE = (size: number) => `${size} / page`;

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, "onChange"> {
  /** Controlled 1-based current page. */
  page?: number;
  /** Initial 1-based page when uncontrolled. */
  defaultPage?: number;
  /** Total number of items across all pages. */
  total: number;
  /** Controlled items per page. */
  pageSize?: number;
  /** Initial items per page when uncontrolled. */
  defaultPageSize?: number;
  /** Fired whenever the current page or page size changes. */
  onChange?: (page: number, pageSize: number) => void;
  /** Number of sibling pages displayed on each side of the current page. */
  siblingCount?: number;
  /** Displays a v33 pill Dropdown page-size selector beside the page controls. */
  showSizeChanger?: boolean;
  /** Available options for the page-size selector (defaults to `[10, 20, 50, 100]`). */
  pageSizeOptions?: number[];
  /** Formats each page-size option label (defaults to `"{size} / page"`). */
  formatPageSize?: (size: number) => string;
  /** Accessible label for the page-size dropdown trigger. */
  pageSizeLabel?: string;
  /** Compact `current / total` display instead of individual page buttons. */
  simple?: boolean;
  /** Disables all pagination controls. */
  disabled?: boolean;
  /** Control size matching Open Design UI's control height scale. */
  size?: PaginationSize;
  /** Custom icon for the previous-page button. */
  prevIcon?: ReactNode;
  /** Custom icon for the next-page button. */
  nextIcon?: ReactNode;
  "data-preview-state"?: PreviewState;
}

export const Pagination = forwardRef<HTMLElement, PaginationProps>(
  (
    {
      page: controlledPage,
      defaultPage = 1,
      total,
      pageSize: controlledPageSize,
      defaultPageSize = 10,
      onChange,
      siblingCount = 1,
      showSizeChanger = false,
      pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
      formatPageSize = DEFAULT_FORMAT_PAGE_SIZE,
      pageSizeLabel = "Items per page",
      simple = false,
      disabled = false,
      size = "md",
      prevIcon,
      nextIcon,
      className,
      "data-preview-state": previewState,
      ...props
    },
    ref,
  ) => {
    const safeTotal = toSafeInt(total, 0, 0);
    const [uncontrolledPageSize, setUncontrolledPageSize] = useState(() =>
      toSafeInt(defaultPageSize, 10, 1),
    );
    const activePageSize = toSafeInt(
      controlledPageSize !== undefined ? controlledPageSize : uncontrolledPageSize,
      10,
      1,
    );
    const totalPages = Math.max(1, Math.ceil(safeTotal / activePageSize));

    const [uncontrolledPage, setUncontrolledPage] = useState(() =>
      clampPage(defaultPage, totalPages),
    );

    useEffect(() => {
      if (controlledPage === undefined && uncontrolledPage > totalPages) {
        setUncontrolledPage(totalPages);
      }
    }, [controlledPage, uncontrolledPage, totalPages]);

    const currentPage = clampPage(
      controlledPage !== undefined ? controlledPage : uncontrolledPage,
      totalPages,
    );

    const items = useMemo(
      () => (simple ? [] : getPaginationRange(currentPage, totalPages, siblingCount)),
      [simple, currentPage, totalPages, siblingCount],
    );

    const normalizedSizeOptions = useMemo(() => {
      const valid = Array.from(
        new Set(
          pageSizeOptions
            .filter((option) => Number.isFinite(option) && option >= 1)
            .map((option) => Math.floor(option)),
        ),
      );
      if (!valid.includes(activePageSize)) {
        return [...valid, activePageSize].sort((a, b) => a - b);
      }
      return valid;
    }, [pageSizeOptions, activePageSize]);

    const goToPage = (next: number) => {
      if (disabled) return;
      const clamped = clampPage(next, totalPages);
      if (clamped === currentPage) return;
      if (controlledPage === undefined) {
        setUncontrolledPage(clamped);
      }
      onChange?.(clamped, activePageSize);
    };

    const handlePageSizeSelect = (rawSize: number) => {
      if (disabled) return;
      const nextSize = Math.max(1, Math.floor(rawSize));
      if (!Number.isFinite(nextSize) || nextSize === activePageSize) return;

      const firstRecordIndex = (currentPage - 1) * activePageSize;
      const nextTotalPages = Math.max(1, Math.ceil(safeTotal / nextSize));
      const nextPage = clampPage(Math.floor(firstRecordIndex / nextSize) + 1, nextTotalPages);

      if (controlledPageSize === undefined) {
        setUncontrolledPageSize(nextSize);
      }
      if (controlledPage === undefined) {
        setUncontrolledPage(nextPage);
      }
      onChange?.(nextPage, nextSize);
    };

    const isPrevDisabled = disabled || currentPage <= 1;
    const isNextDisabled = disabled || currentPage >= totalPages;

    return (
      <nav
        ref={ref}
        aria-label="Pagination"
        className={cn(
          "inline-flex flex-wrap items-center font-sans",
          size === "sm" ? "gap-2" : "gap-4",
          className,
        )}
        data-size={size}
        data-preview-state={previewState}
        data-slot="pagination"
        {...props}
        data-odui-component="pagination"
      >
        <ul
          className="m-0 p-0 list-none flex items-center gap-1 max-w-full overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          data-slot="pagination-list"
        >
          <li>
            <button
              type="button"
              disabled={isPrevDisabled}
              aria-disabled={isPrevDisabled || undefined}
              aria-label="Previous page"
              onClick={() => goToPage(currentPage - 1)}
              className={cn(arrowButton, itemSizes[size])}
              data-preview-state={isPrevDisabled ? undefined : previewState}
              data-slot="pagination-prev"
            >
              {prevIcon ?? <ChevronLeftIcon />}
            </button>
          </li>

          {simple ? (
            <li className="inline-flex items-center px-2">
              <span
                aria-current="page"
                className={cn(
                  "font-medium tabular-nums text-text-0 select-none",
                  size === "sm" ? "text-step-12" : "text-step-14",
                  disabled && "text-(--od-tab-disabled)",
                )}
                data-slot="pagination-simple"
              >
                {currentPage}
                <span className="mx-1 text-(--od-tab-idle)" aria-hidden="true">
                  /
                </span>
                <span className="text-(--od-tab-idle)">{totalPages}</span>
              </span>
            </li>
          ) : (
            items.map((item, index) => {
              if (item === "ellipsis") {
                return (
                  <li key={`ellipsis-${index}`}>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex shrink-0 items-center justify-center select-none text-(--od-tab-idle)",
                        itemSizes[size],
                      )}
                      data-slot="pagination-ellipsis"
                    >
                      …
                    </span>
                  </li>
                );
              }

              const isCurrent = item === currentPage;
              return (
                <li key={item}>
                  <button
                    type="button"
                    disabled={disabled}
                    aria-disabled={disabled || undefined}
                    aria-label={`Page ${item}`}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={() => goToPage(item)}
                    className={cn(
                      pageButtonBase,
                      // Page buttons move when the range shifts. Fading their colors would move the old highlight too.
                      "transition-[scale]",
                      isCurrent ? pageButtonCurrent : pageButtonIdle,
                      itemSizes[size],
                    )}
                    data-preview-state={disabled ? undefined : previewState}
                    data-slot="pagination-page"
                  >
                    {item}
                  </button>
                </li>
              );
            })
          )}

          <li>
            <button
              type="button"
              disabled={isNextDisabled}
              aria-disabled={isNextDisabled || undefined}
              aria-label="Next page"
              onClick={() => goToPage(currentPage + 1)}
              className={cn(arrowButton, itemSizes[size])}
              data-preview-state={isNextDisabled ? undefined : previewState}
              data-slot="pagination-next"
            >
              {nextIcon ?? <ChevronRightIcon />}
            </button>
          </li>
        </ul>

        {showSizeChanger ? (
          <div className="relative inline-flex items-center" data-slot="pagination-size-changer">
            <Dropdown>
              <DropdownTrigger
                disabled={disabled}
                aria-label={`${pageSizeLabel}, ${formatPageSize(activePageSize)}`}
                data-slot="pagination-size-trigger"
                data-preview-state={disabled ? undefined : previewState}
                className={cn(
                  size === "sm" && "min-h-7 px-2.5 py-1 text-step-12",
                )}
              >
                <span data-slot="pagination-size-value">{formatPageSize(activePageSize)}</span>
                <ChevronDownIcon />
              </DropdownTrigger>
              <DropdownContent placement="bottom-end" data-slot="pagination-size-menu">
                <DropdownRadioGroup
                  value={String(activePageSize)}
                  onValueChange={(nextValue) => handlePageSizeSelect(Number(nextValue))}
                >
                  {normalizedSizeOptions.map((option) => (
                    <DropdownRadioItem key={option} value={String(option)}>
                      {formatPageSize(option)}
                    </DropdownRadioItem>
                  ))}
                </DropdownRadioGroup>
              </DropdownContent>
            </Dropdown>
          </div>
        ) : null}
      </nav>
    );
  },
);
Pagination.displayName = "Pagination";
