/**
 * Breadcrumb — hierarchical path navigation wearing Open Design UI's semantic
 * tokens. Composable primitives keep link semantics, separators, ellipsis, and
 * `aria-current="page"` consistent across light and dark themes.
 */

import {
  createContext,
  forwardRef,
  useContext,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type LiHTMLAttributes,
  type OlHTMLAttributes,
  type ReactNode,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

const BreadcrumbSeparatorContext = createContext<ReactNode>("/");

function EllipsisDotsIcon() {
  return (
    <svg
      className="size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="5" cy="12" r="1.75" />
      <circle cx="12" cy="12" r="1.75" />
      <circle cx="19" cy="12" r="1.75" />
    </svg>
  );
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  /** Default separator rendered by `BreadcrumbSeparator` when it has no children. */
  separator?: ReactNode;
}

export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(
  ({ separator = "/", className, children, ...props }, ref) => {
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
          "font-sans text-step-14 font-medium text-text-2 break-words",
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
          "transition-colors ease-out-quint duration-press outline-hidden",
          "hover:text-text-0 hover:underline hover:underline-offset-4",
          "data-[preview-state=hover]:text-text-0 data-[preview-state=hover]:underline data-[preview-state=hover]:underline-offset-4",
          "active:text-text-0 data-[preview-state=active]:text-text-0",
          "focus-visible:text-text-0 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          "data-[preview-state=focus]:text-text-0 data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-accent",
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

export type BreadcrumbEllipsisProps = HTMLAttributes<HTMLSpanElement>;

export const BreadcrumbEllipsis = forwardRef<HTMLSpanElement, BreadcrumbEllipsisProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex size-5 items-center justify-center rounded-sm text-text-muted",
          className,
        )}
        data-slot="breadcrumb-ellipsis"
        {...props}
      >
        {children !== undefined ? (
          <span aria-hidden="true" className="inline-flex items-center justify-center">
            {children}
          </span>
        ) : (
          <EllipsisDotsIcon />
        )}
        <span className="sr-only">More</span>
      </span>
    );
  },
);
BreadcrumbEllipsis.displayName = "BreadcrumbEllipsis";
