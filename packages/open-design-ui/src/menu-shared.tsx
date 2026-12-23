/**
 * Internal shared menu primitives for Dropdown and ContextMenu.
 * Intentionally excluded from public package subpaths; bundled into shared chunks.
 */

import type { MutableRefObject, Ref } from "react";
import { cn } from "./cn.js";

export type MenuItemTone = "default" | "danger";
export type MenuDensity = "default" | "compact";

export const INLINE_PORTAL_HOST_STYLE = { display: "contents" } as const;

export function mergeMenuClassName<State>(
  base: string,
  className?: string | ((state: State) => string | undefined),
): string | ((state: State) => string | undefined) {
  if (typeof className === "function") {
    return (state) => cn(base, className(state));
  }
  return cn(base, className);
}

export function assignAnchorRef<T extends HTMLElement>(
  anchorRef: MutableRefObject<HTMLElement | null> | null,
  forwardedRef: Ref<T> | undefined,
  node: T | null,
): (() => void) | void {
  if (anchorRef) anchorRef.current = node;
  if (typeof forwardedRef === "function") {
    const cleanup = forwardedRef(node);
    if (typeof cleanup === "function") return cleanup;
    return;
  }
  if (forwardedRef) (forwardedRef as MutableRefObject<T | null>).current = node;
}

export const menuContentBase = cn(
  "min-w-32 p-1 rounded-(--r4) bg-raised border border-outline-border shadow-none text-text-0 font-sans text-step-14 font-medium outline-hidden",
  "transition-[opacity,transform] ease-out-quint duration-open data-[ending-style]:duration-close",
  "data-[starting-style]:opacity-0 data-[starting-style]:scale-[0.97]",
  "data-[ending-style]:opacity-0 data-[ending-style]:scale-[0.97]",
);

const menuItemFocus = cn(
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:-outline-offset-2 data-[preview-state=focus]:outline-ring",
);

export const menuItemBase = cn(
  "flex h-(--od-option-height) w-full shrink-0 items-center gap-1 px-2 rounded-(--r3) text-step-13 font-normal text-left whitespace-nowrap select-none cursor-pointer outline-hidden",
  "transition-[background-color,color] ease-out-quint duration-press",
  "data-[disabled]:bg-transparent data-[disabled]:text-foreground-disabled data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none",
  menuItemFocus,
);

export const menuItemDensities: Record<MenuDensity, string> = {
  default: "",
  compact: "h-ctl-sm text-step-12 rounded-sm",
};

export const menuItemTones: Record<MenuItemTone, string> = {
  default: cn(
    "text-text-0",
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

export function MenuChevronRightIcon() {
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

export function MenuCheckIcon() {
  return (
    <svg
      className="size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9.9997 15.1709L19.1921 5.97852L20.6063 7.39273L9.9997 17.9993L3.63574 11.6354L5.04996 10.2212L9.9997 15.1709Z" />
    </svg>
  );
}
