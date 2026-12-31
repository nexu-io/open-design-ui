/**
 * Card & CardStack (Banner stacking) — semantic card surfaces and Sonner-style
 * stacked banner cards with rise + cross-blur + depth pushback and pointer
 * hover-spread geometry.
 */

import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export type CardVariant = "default" | "raised";
export type CardPadding = "sm" | "md" | "lg";

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Optional header title rendered above the body. */
  title?: ReactNode;
  /** Optional trailing header slot (actions, metadata, badges). */
  extra?: ReactNode;
  /** Surface elevation: inline `"default"` or floating `"raised"` (adds a soft shadow). Both share the `bg-card` fill. */
  variant?: CardVariant;
  /** Inner padding scale. Defaults to `"md"`. */
  padding?: CardPadding;
  /** Enables interactive hover elevation/border feedback. */
  hoverable?: boolean;
  "data-preview-state"?: PreviewState;
}

const cardPaddingClasses: Record<CardPadding, string> = {
  sm: "p-3",
  md: "p-4",
  lg: "p-5",
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      title,
      extra,
      variant = "default",
      padding = "md",
      hoverable = false,
      className,
      children,
      "data-preview-state": previewState,
      ...props
    },
    ref,
  ) => {
    const hasHeader = title !== undefined || extra !== undefined;
    return (
      <div
        ref={ref}
        data-slot="card"
        data-variant={variant}
        data-preview-state={previewState}
        className={cn(
          "rounded-xl border border-outline-border bg-card font-sans text-step-14 text-text-0",
          variant === "raised" && "shadow-popover-v33",
          hoverable &&
            cn(
              "transition-[border-color,background-color] ease-out-quint duration-press",
              "hover:border-border-strong data-[preview-state=hover]:border-border-strong",
            ),
          cardPaddingClasses[padding],
          className,
        )}
        {...props}
        data-odui-component="card"
      >
        {hasHeader ? (
          <div
            data-slot="card-header"
            className={cn("flex items-center justify-between gap-3", children ? "mb-3" : undefined)}
          >
            {title !== undefined ? (
              <div data-slot="card-title" className="min-w-0 font-semibold text-text-0">
                {title}
              </div>
            ) : (
              <span />
            )}
            {extra !== undefined ? (
              <div data-slot="card-extra" className="shrink-0 text-step-12 text-text-2">
                {extra}
              </div>
            ) : null}
          </div>
        ) : null}
        {children !== undefined ? (
          <div data-slot="card-body" className="text-step-13 text-text-1">
            {children}
          </div>
        ) : null}
      </div>
    );
  },
);
Card.displayName = "Card";

export interface CardStackItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}

export interface CardStackProps extends HTMLAttributes<HTMLDivElement> {
  /** Ordered newest-first items to display (up to 3 visible; older arrivals exit smoothly). */
  items: readonly CardStackItem[];
  /** Controlled spread state; omit to use pointer hover-spread geometry. */
  spread?: boolean;
  /** Called whenever hover/focus spread changes. */
  onSpreadChange?: (spread: boolean) => void;
  /** Custom renderer for the inner content of each `.t-stack-banner` card. */
  renderItem?: (item: CardStackItem, depth: number) => ReactNode;
}

interface StackEntry {
  item: CardStackItem;
  depth: number;
  leaving: boolean;
}

const MAX_VISIBLE = 3;

function readCssMs(el: Element | null, name: string, fallback: number): number {
  if (typeof window === "undefined") return fallback;
  const target = el ?? document.documentElement;
  const raw = getComputedStyle(target).getPropertyValue(name).trim();
  const parsed = Number.parseFloat(raw);
  if (!Number.isFinite(parsed)) return fallback;
  return raw.endsWith("s") && !raw.endsWith("ms") ? parsed * 1000 : parsed;
}

function readCssPx(el: Element | null, name: string, fallback: number): number {
  if (typeof window === "undefined") return fallback;
  const target = el ?? document.documentElement;
  const parsed = Number.parseFloat(getComputedStyle(target).getPropertyValue(name));
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const CardStack = forwardRef<HTMLDivElement, CardStackProps>(
  (
    {
      items,
      spread: controlledSpread,
      onSpreadChange,
      renderItem,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const stageRef = useRef<HTMLDivElement | null>(null);
    const stackRef = useRef<HTMLDivElement | null>(null);
    const bannerRefs = useRef<Map<string, HTMLDivElement>>(new Map());
    const leaveTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
    const enteredIdsRef = useRef<Set<string>>(new Set(items.slice(0, MAX_VISIBLE).map((it) => it.id)));
    const [uncontrolledSpread, setUncontrolledSpread] = useState(false);
    const [stackHeight, setStackHeight] = useState<number>(72);
    const [entries, setEntries] = useState<StackEntry[]>(() =>
      items.slice(0, MAX_VISIBLE).map((item, depth) => ({ item, depth, leaving: false })),
    );

    const isSpread = controlledSpread ?? uncontrolledSpread;
    const isSpreadRef = useRef(isSpread);
    isSpreadRef.current = isSpread;

    const setSpread = useCallback(
      (next: boolean) => {
        if (next === isSpreadRef.current) return;
        if (controlledSpread === undefined) setUncontrolledSpread(next);
        onSpreadChange?.(next);
      },
      [controlledSpread, onSpreadChange],
    );

    const visibleItems = items.slice(0, MAX_VISIBLE);
    const visibleKey = visibleItems.map((it) => it.id).join("\0");

    useEffect(() => {
      const nextVisible = items.slice(0, MAX_VISIBLE);
      const nextIds = new Set(nextVisible.map((it) => it.id));
      const closeDuration = readCssMs(stackRef.current, "--stack-close", 250) + 60;

      // Cancel any pending removal if an item re-entered visible items.
      for (const id of nextIds) {
        const timer = leaveTimersRef.current.get(id);
        if (timer) {
          clearTimeout(timer);
          leaveTimersRef.current.delete(id);
        }
      }

      setEntries((prev) => {
        const prevMap = new Map(prev.map((entry) => [entry.item.id, entry]));
        const leavingEntries: StackEntry[] = [];

        for (const entry of prev) {
          if (nextIds.has(entry.item.id)) continue;
          if (!leaveTimersRef.current.has(entry.item.id)) {
            const id = entry.item.id;
            const timer = setTimeout(() => {
              leaveTimersRef.current.delete(id);
              enteredIdsRef.current.delete(id);
              setEntries((current) => current.filter((item) => !(item.leaving && item.item.id === id)));
            }, closeDuration);
            leaveTimersRef.current.set(id, timer);
          }
          leavingEntries.push({ ...entry, leaving: true });
        }

        const activeEntries: StackEntry[] = nextVisible.map((item, depth) => {
          const existing = prevMap.get(item.id);
          return existing
            ? { item, depth, leaving: false }
            : { item, depth, leaving: false };
        });

        return [...activeEntries, ...leavingEntries];
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [visibleKey, items]);

    useEffect(
      () => () => {
        for (const timer of leaveTimersRef.current.values()) clearTimeout(timer);
        leaveTimersRef.current.clear();
      },
      [],
    );

    // Flush the pre-open .is-enter rest state, then release it in the same task
    // so new cards always animate even under throttled rAF clocks.
    useClientLayoutEffect(() => {
      for (const entry of entries) {
        if (entry.leaving || enteredIdsRef.current.has(entry.item.id)) continue;
        const el = bannerRefs.current.get(entry.item.id);
        if (!el) continue;
        void el.offsetWidth;
        el.classList.remove("is-enter");
        enteredIdsRef.current.add(entry.item.id);
      }
    }, [entries]);

    const frontId = entries.find((entry) => !entry.leaving && entry.depth === 0)?.item.id;
    useClientLayoutEffect(() => {
      if (!frontId) return;
      const frontEl = bannerRefs.current.get(frontId);
      if (!frontEl) return;

      const measure = () => {
        const h = frontEl.offsetHeight;
        if (h > 0) setStackHeight(h);
      };
      measure();
      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(measure);
      observer.observe(frontEl);
      return () => observer.disconnect();
    }, [frontId, entries]);

    const visibleCount = entries.filter((entry) => !entry.leaving).length;
    const spreadSpanCount = Math.max(0, visibleCount - 1);

    // Hover spread uses pointer geometry so gaps between fanned banners never collapse the stack.
    useEffect(() => {
      const stage = stageRef.current;
      const stack = stackRef.current;
      if (!stage || !stack) return;

      const spreadHeight = () => {
        if (spreadSpanCount === 0) return 0;
        const gap = readCssPx(stack, "--stack-spread-gap", 8);
        return (stack.offsetHeight + gap) * spreadSpanCount;
      };

      const within = (event: PointerEvent, above: number) => {
        const rect = stack.getBoundingClientRect();
        return (
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY <= rect.bottom &&
          event.clientY >= rect.top - above
        );
      };

      const onMove = (event: PointerEvent) => {
        if (spreadSpanCount === 0) return;
        if (isSpreadRef.current) {
          if (!within(event, spreadHeight())) setSpread(false);
        } else if (within(event, 0)) {
          setSpread(true);
        }
      };

      const onLeave = () => {
        setSpread(false);
      };

      stage.addEventListener("pointermove", onMove);
      stage.addEventListener("pointerleave", onLeave);
      return () => {
        stage.removeEventListener("pointermove", onMove);
        stage.removeEventListener("pointerleave", onLeave);
      };
    }, [spreadSpanCount, setSpread]);

    const setMergedStageRef = (node: HTMLDivElement | null) => {
      stageRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };

    return (
      <div
        ref={setMergedStageRef}
        data-slot="card-stack"
        data-spread={isSpread ? "true" : undefined}
        onFocus={() => {
          if (spreadSpanCount > 0) setSpread(true);
        }}
        onBlur={(event) => {
          if (!stageRef.current?.contains(event.relatedTarget as Node | null)) {
            setSpread(false);
          }
        }}
        className={cn("relative flex w-full max-w-[380px] flex-col justify-end font-sans", className)}
        style={{
          minHeight: Math.max(stackHeight, stackHeight * MAX_VISIBLE + 24),
          ...style,
        }}
        {...props}
        data-odui-component="card"
      >
        <div
          ref={stackRef}
          className={cn("t-stack", isSpread && "is-spread")}
          style={{ height: stackHeight }}
        >
          {entries.map((entry) => {
            const shouldEnter = !entry.leaving && !enteredIdsRef.current.has(entry.item.id);
            return (
              <div
                key={entry.item.id}
                ref={(node) => {
                  if (node) bannerRefs.current.set(entry.item.id, node);
                  else bannerRefs.current.delete(entry.item.id);
                }}
                data-slot="card-stack-banner"
                data-depth={entry.leaving ? undefined : String(entry.depth)}
                className={cn(
                  "t-stack-banner rounded-xl border border-outline-border bg-raised px-4 py-3 text-text-0 shadow-popover-v33",
                  shouldEnter && "is-enter",
                  entry.leaving && "is-leaving",
                )}
              >
                {renderItem ? (
                  renderItem(entry.item, entry.depth)
                ) : (
                  <div className="flex items-start gap-3">
                    {entry.item.icon !== undefined ? (
                      <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-hover text-text-0 [&>svg]:size-4">
                        {entry.item.icon}
                      </div>
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="truncate text-step-13 font-semibold text-text-0">
                          {entry.item.title}
                        </div>
                        {entry.item.meta !== undefined ? (
                          <span className="shrink-0 text-step-11 text-text-muted tabular-nums">
                            {entry.item.meta}
                          </span>
                        ) : null}
                      </div>
                      {entry.item.description !== undefined ? (
                        <p className="m-0 mt-0.5 truncate text-step-12 text-text-2">
                          {entry.item.description}
                        </p>
                      ) : null}
                    </div>
                    {entry.item.action !== undefined ? (
                      <div className="shrink-0 self-center">{entry.item.action}</div>
                    ) : null}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  },
);
CardStack.displayName = "CardStack";

export { CardStack as BannerStack };
export type { CardStackItem as BannerStackItem, CardStackProps as BannerStackProps };
