import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactPortal,
} from "react";
import { createPortal } from "react-dom";
import registry from "open-design-ui/registry.json";
import { Button } from "../button.js";
import { IconButton } from "../icon-button.js";
import { INSPECTOR_STYLES } from "./styles.js";

export interface InspectorLabels {
  /** Launcher button text. */
  title: string;
  /** Helper text displayed above the control list. */
  hint: string;
  /** Accessible label for the close button. */
  close: string;
  /** Tooltip text for dragging or arrow-key positioning. */
  dragHint: string;
  /** Label for the built-in unmigrated `<button>` group. */
  nativeButtons: string;
  /** Label for the built-in unmigrated `<input type="range">` group. */
  nativeSliders: string;
}

export const DEFAULT_INSPECTOR_LABELS: Readonly<InspectorLabels> = {
  title: "UI inspector",
  hint: "Select to outline mounted controls.",
  close: "Close",
  dragHint: "Drag or use arrow keys to move",
  nativeButtons: "Native buttons",
  nativeSliders: "Native sliders",
};

export interface InspectorGroup {
  /** Stable key used to preserve selection across label/i18n updates. */
  id?: string;
  /** Display label rendered in the inspector row. */
  title: string;
  /** CSS selector matching elements in this group. Inspector DOM is excluded automatically. */
  selector: string;
  /**
   * Highlight style:
   * - `false` (default): solid accent outline for shared design-system controls.
   * - `true`: dashed warning outline for native / unmigrated controls (also excludes `[data-odui-component]` subtrees).
   */
  native?: boolean;
}

export type InspectorMountLayer = (layer: HTMLElement) => void | (() => void);

export interface ComponentInspectorProps {
  /** Partial label overrides for host i18n integration. */
  labels?: Partial<InspectorLabels>;
  /** Custom DOM container for the inspector portal (defaults to `document.body`). */
  container?: HTMLElement | null;
  /**
   * Optional layer mounting hook invoked after the inspector element is appended to the DOM
   * (for hosts that promote transient overlays into top-layer dialogs/popovers).
   * May return a cleanup function.
   */
  mountLayer?: InspectorMountLayer;
  /**
   * Overrides the default unmigrated native control groups (`button`, `input[type="range"]`).
   * Elements inside `[data-odui-component]` subtrees and the inspector itself are excluded automatically.
   */
  nativeControls?: readonly InspectorGroup[];
  /** Additional custom groups appended after registry and native controls. */
  extraGroups?: readonly InspectorGroup[];
  /** Whether the control list panel starts expanded (default: `false`). */
  defaultOpen?: boolean;
  /** Optional callback fired when the user clicks the close button. */
  onClose?: () => void;
  /** Optional extra class name applied to the inspector portal root. */
  className?: string;
}

interface ResolvedInspectorGroup {
  id: string;
  title: string;
  rawSelector: string;
  selector: string;
  native: boolean;
  excludeComponents: boolean;
}

const OUTSIDE_INSPECTOR = ":not(.odui-inspector, .odui-inspector *)";
const OUTSIDE_COMPONENT = ":not([data-odui-component], [data-odui-component] *)";
const BASE_ATTRIBUTE_FILTER = ["data-odui-component", "type"] as const;
const KEY_STEP_PX = 16;
const DRAG_THRESHOLD_PX = 4;

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function scopeSelector(selector: string, excludeComponents: boolean): string {
  const trimmed = selector.trim();
  if (!trimmed) return "";
  const base = trimmed.includes(",") ? `:is(${trimmed})` : trimmed;
  const withComponentGuard = excludeComponents ? `${base}${OUTSIDE_COMPONENT}` : base;
  return `${withComponentGuard}${OUTSIDE_INSPECTOR}`;
}

function isValidSelector(doc: Document, selector: string): boolean {
  if (!selector || /[{}]/.test(selector)) return false;
  try {
    doc.querySelector(selector);
    return true;
  } catch {
    return false;
  }
}

function collectAttributeFilter(groups: readonly InspectorGroup[]): string[] {
  const attrs = new Set<string>(BASE_ATTRIBUTE_FILTER);
  for (const group of groups) {
    for (const match of group.selector.matchAll(/\[([a-zA-Z_:][\w:.-]*)/g)) {
      if (match[1]) attrs.add(match[1]);
    }
    const withoutAttrs = group.selector.replace(/\[[^\]]*\]/g, "");
    if (withoutAttrs.includes(".")) attrs.add("class");
    if (withoutAttrs.includes("#")) attrs.add("id");
  }
  return Array.from(attrs);
}

function safeCount(doc: Document, group: ResolvedInspectorGroup): number {
  if (!group.rawSelector) return 0;
  try {
    const matches = doc.querySelectorAll(group.rawSelector);
    let total = 0;
    for (const node of matches) {
      if (node.closest(".odui-inspector")) continue;
      if (group.excludeComponents && node.closest("[data-odui-component]")) continue;
      total += 1;
    }
    return total;
  } catch {
    return 0;
  }
}

function isInsideInspector(node: Node | null): boolean {
  const element = node instanceof Element ? node : node?.parentElement;
  return element?.closest(".odui-inspector") != null;
}

function isInspectorMutation(record: MutationRecord): boolean {
  if (isInsideInspector(record.target)) return true;
  if (record.type !== "childList") return false;
  const changedNodes = [...Array.from(record.addedNodes), ...Array.from(record.removedNodes)];
  return changedNodes.length > 0 && changedNodes.every((node) => isInsideInspector(node));
}

function readPosition(layer: HTMLElement): { left: number; top: number } {
  const rect = layer.getBoundingClientRect();
  const parsedLeft = Number.parseFloat(layer.style.left);
  const parsedTop = Number.parseFloat(layer.style.top);
  const left = Number.isFinite(parsedLeft) ? parsedLeft : rect.left || layer.offsetLeft;
  const top = Number.isFinite(parsedTop) ? parsedTop : rect.top || layer.offsetTop;
  return { left, top };
}

function moveLayer(layer: HTMLElement, left: number, top: number) {
  const win = layer.ownerDocument.defaultView ?? window;
  const rect = layer.getBoundingClientRect();
  const width = layer.offsetWidth || rect.width;
  const height = layer.offsetHeight || rect.height;
  const maxLeft = Math.max(0, win.innerWidth - width);
  const maxTop = Math.max(0, win.innerHeight - height);
  layer.style.left = `${Math.max(0, Math.min(left, maxLeft))}px`;
  layer.style.top = `${Math.max(0, Math.min(top, maxTop))}px`;
  layer.style.right = "auto";
}

function HighlightPanel({
  panelId,
  hint,
  groups,
  attributeFilter,
  ownerDoc,
}: {
  panelId: string;
  hint: string;
  groups: readonly ResolvedInspectorGroup[];
  attributeFilter: readonly string[];
  ownerDoc: Document;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [counts, setCounts] = useState<number[]>(() =>
    groups.map((group) => safeCount(ownerDoc, group)),
  );

  useIsomorphicLayoutEffect(() => {
    const win = ownerDoc.defaultView ?? window;
    const countAll = () => groups.map((group) => safeCount(ownerDoc, group));
    const syncCounts = () => {
      const next = countAll();
      setCounts((prev) =>
        prev.length === next.length && next.every((n, i) => n === prev[i]) ? prev : next,
      );
    };

    let frame = 0;
    const observer = new MutationObserver((records) => {
      if (frame || records.every((record) => isInspectorMutation(record))) return;
      frame = win.requestAnimationFrame(() => {
        frame = 0;
        syncCounts();
      });
    });

    const target = ownerDoc.body ?? ownerDoc.documentElement;
    if (target) {
      observer.observe(target, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: [...attributeFilter],
      });
    }
    syncCounts();

    return () => {
      observer.disconnect();
      if (frame) win.cancelAnimationFrame(frame);
    };
  }, [groups, attributeFilter, ownerDoc]);

  const highlightCss = useMemo(
    () =>
      groups
        .filter(
          (group) =>
            selected.includes(group.id) &&
            isValidSelector(ownerDoc, group.rawSelector) &&
            isValidSelector(ownerDoc, group.selector),
        )
        .map(
          (group) =>
            `${group.selector} { outline: 2px ${group.native ? "dashed var(--motion-warning)" : "solid var(--motion-accent)"} !important; outline-offset: 0 !important; }`,
        )
        .join("\n"),
    [groups, selected, ownerDoc],
  );

  return (
    <section id={panelId} className="odui-inspector-panel">
      <p className="odui-inspector-hint">{hint}</p>
      <style data-odui-inspector-highlights="">{highlightCss}</style>
      {groups.map(({ id, title, native }, index) => {
        const active = selected.includes(id);
        return (
          <Button
            key={id}
            type="button"
            variant="plain"
            className="odui-inspector-row"
            data-native={native ? "true" : undefined}
            aria-pressed={active}
            onClick={() =>
              setSelected((prev) =>
                prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
              )
            }
          >
            <span className={native ? "odui-swatch native" : "odui-swatch"} aria-hidden="true" />
            <span>{title}</span>
            <span className="odui-count">{counts[index] ?? 0}</span>
          </Button>
        );
      })}
    </section>
  );
}

function InspectorControls({
  layer,
  ownerDoc,
  labels,
  groups,
  attributeFilter,
  defaultOpen,
  onClose,
}: {
  layer: HTMLElement;
  ownerDoc: Document;
  labels: InspectorLabels;
  groups: readonly ResolvedInspectorGroup[];
  attributeFilter: readonly string[];
  defaultOpen: boolean;
  onClose: () => void;
}) {
  const panelId = useId();
  const [open, setOpen] = useState(defaultOpen);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const moved = useRef(false);

  useIsomorphicLayoutEffect(() => {
    const win = layer.ownerDocument.defaultView ?? window;
    const fit = () => {
      if (layer.style.left || layer.style.top) {
        const { left, top } = readPosition(layer);
        moveLayer(layer, left, top);
      }
    };
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fit) : null;
    resizeObserver?.observe(layer);
    win.addEventListener("resize", fit);
    return () => {
      resizeObserver?.disconnect();
      win.removeEventListener("resize", fit);
    };
  }, [layer]);

  function start(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    const { left, top } = readPosition(layer);
    drag.current = { x: event.clientX, y: event.clientY, left, top };
    moved.current = false;
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // Synthetic PointerEvents in test environments may not have an active pointerId.
    }
  }

  function slide(event: PointerEvent<HTMLButtonElement>) {
    if (!drag.current || !event.isPrimary) return;
    const { x, y, left, top } = drag.current;
    const dx = event.clientX - x;
    const dy = event.clientY - y;
    if (!moved.current && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
    moved.current = true;
    moveLayer(layer, left + dx, top + dy);
  }

  function stop() {
    drag.current = null;
  }

  function keyMove(event: KeyboardEvent<HTMLButtonElement>) {
    const deltas: Record<string, readonly [number, number]> = {
      ArrowLeft: [-KEY_STEP_PX, 0],
      ArrowRight: [KEY_STEP_PX, 0],
      ArrowUp: [0, -KEY_STEP_PX],
      ArrowDown: [0, KEY_STEP_PX],
    };
    const delta = deltas[event.key];
    if (!delta) return;
    event.preventDefault();
    event.stopPropagation();
    const { left, top } = readPosition(layer);
    moveLayer(layer, left + delta[0], top + delta[1]);
  }

  return (
    <>
      <style data-odui-inspector-styles="">{INSPECTOR_STYLES}</style>
      <div className="odui-inspector-bar">
        <Button
          type="button"
          variant="ghost"
          className="odui-inspector-launcher"
          title={labels.dragHint}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onPointerDown={start}
          onPointerMove={slide}
          onPointerUp={stop}
          onPointerCancel={stop}
          onLostPointerCapture={stop}
          onKeyDown={keyMove}
          onClick={(event) => {
            if (event.detail && moved.current) {
              moved.current = false;
              return;
            }
            moved.current = false;
            setOpen((value) => !value);
          }}
        >
          {labels.title}
        </Button>
        <IconButton
          type="button"
          size="sm"
          className="odui-inspector-close"
          aria-label={labels.close}
          icon={<span aria-hidden="true">×</span>}
          onClick={onClose}
        />
      </div>
      {open ? (
        <HighlightPanel
          panelId={panelId}
          hint={labels.hint}
          groups={groups}
          attributeFilter={attributeFilter}
          ownerDoc={ownerDoc}
        />
      ) : null}
    </>
  );
}

export function ComponentInspector({
  labels,
  container,
  mountLayer,
  nativeControls,
  extraGroups,
  defaultOpen = false,
  onClose,
  className,
}: ComponentInspectorProps): ReactPortal | null {
  const [closed, setClosed] = useState(false);
  const [layer, setLayer] = useState<HTMLDivElement | null>(null);
  const mountLayerRef = useRef(mountLayer);
  mountLayerRef.current = mountLayer;
  const classNameRef = useRef(className);
  classNameRef.current = className;

  const mergedLabels = useMemo<InspectorLabels>(
    () => ({
      ...DEFAULT_INSPECTOR_LABELS,
      ...labels,
    }),
    [
      labels?.title,
      labels?.hint,
      labels?.close,
      labels?.dragHint,
      labels?.nativeButtons,
      labels?.nativeSliders,
    ],
  );

  const groups = useMemo<ResolvedInspectorGroup[]>(() => {
    const registryGroups: ResolvedInspectorGroup[] = registry.items.map(({ name, title }) => {
      const rawSelector = `[data-odui-component="${name}"]`;
      return {
        id: `component:${name}`,
        title,
        rawSelector,
        selector: scopeSelector(rawSelector, false),
        native: false,
        excludeComponents: false,
      };
    });

    const resolvedNativeControls: ResolvedInspectorGroup[] =
      nativeControls === undefined
        ? [
            {
              id: "native:buttons",
              title: mergedLabels.nativeButtons,
              rawSelector: "button",
              selector: scopeSelector("button", true),
              native: true,
              excludeComponents: true,
            },
            {
              id: "native:sliders",
              title: mergedLabels.nativeSliders,
              rawSelector: 'input[type="range"]',
              selector: scopeSelector('input[type="range"]', true),
              native: true,
              excludeComponents: true,
            },
          ]
        : nativeControls.map((group, index) => {
            const rawSelector = group.selector.trim();
            return {
              id: group.id ?? `native:${group.title}:${index}`,
              title: group.title,
              rawSelector,
              selector: scopeSelector(rawSelector, true),
              native: group.native ?? true,
              excludeComponents: true,
            };
          });

    const resolvedExtraGroups: ResolvedInspectorGroup[] = (extraGroups ?? []).map((group, index) => {
      const rawSelector = group.selector.trim();
      const isNative = Boolean(group.native);
      return {
        id: group.id ?? `extra:${group.title}:${index}`,
        title: group.title,
        rawSelector,
        selector: scopeSelector(rawSelector, isNative),
        native: isNative,
        excludeComponents: isNative,
      };
    });

    return [...registryGroups, ...resolvedNativeControls, ...resolvedExtraGroups];
  }, [mergedLabels.nativeButtons, mergedLabels.nativeSliders, nativeControls, extraGroups]);

  const attributeFilter = useMemo(
    () => collectAttributeFilter([...(nativeControls ?? []), ...(extraGroups ?? [])]),
    [nativeControls, extraGroups],
  );

  useIsomorphicLayoutEffect(() => {
    if (closed || typeof document === "undefined") {
      setLayer(null);
      return;
    }
    const host = container ?? document.body;
    if (!host) return;
    const el = host.ownerDocument.createElement("div");
    el.className = classNameRef.current ? `odui-inspector ${classNameRef.current}` : "odui-inspector";
    el.setAttribute("data-odui-inspector", "");
    host.append(el);
    const unmount = mountLayerRef.current?.(el);
    setLayer(el);
    return () => {
      setLayer(null);
      unmount?.();
      el.remove();
    };
  }, [closed, container]);

  useIsomorphicLayoutEffect(() => {
    if (!layer) return;
    layer.className = className ? `odui-inspector ${className}` : "odui-inspector";
  }, [layer, className]);

  if (closed || !layer) return null;

  return createPortal(
    <InspectorControls
      layer={layer}
      ownerDoc={layer.ownerDocument}
      labels={mergedLabels}
      groups={groups}
      attributeFilter={attributeFilter}
      defaultOpen={defaultOpen}
      onClose={() => {
        setClosed(true);
        onClose?.();
      }}
    />,
    layer,
  );
}

ComponentInspector.displayName = "ComponentInspector";

export default ComponentInspector;
