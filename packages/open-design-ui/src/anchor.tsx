import {
  forwardRef,
  useEffect,
  useState,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import type { PreviewState } from "./button.js";
import { cn } from "./cn.js";

export interface AnchorItem {
  href: `#${string}`;
  title: ReactNode;
  children?: readonly AnchorItem[];
  "data-preview-state"?: PreviewState;
}

export interface AnchorProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "onClick"> {
  items: readonly AnchorItem[];
  defaultActiveHref?: string;
  containerRef?: RefObject<HTMLElement | null>;
  onClick?: (event: MouseEvent<HTMLAnchorElement>, item: AnchorItem) => void;
}

function findTarget(href: string, container?: HTMLElement | null) {
  const target = document.getElementById(href.slice(1));
  return container && !container.contains(target) ? null : target;
}

function collectTargets(items: readonly AnchorItem[], container?: HTMLElement | null): HTMLElement[] {
  return items.flatMap(({ href, children }) => {
    const target = findTarget(href, container);
    const nested = children ? collectTargets(children, container) : [];
    return target ? [target, ...nested] : nested;
  });
}

function viewportTop(container: HTMLElement) {
  return container.getBoundingClientRect().top + container.clientTop;
}

export const Anchor = forwardRef<HTMLElement, AnchorProps>(function Anchor(
  { items, defaultActiveHref, containerRef, onClick, className, ...props },
  ref,
) {
  const [activeHref, setActiveHref] = useState(defaultActiveHref);

  useEffect(() => {
    const container = containerRef?.current;
    if (containerRef && !container) return;
    const targets = collectTargets(items, container).reverse();
    if (!targets.length) return;
    const viewport = container ?? window;

    function sync() {
      const top = container ? viewportTop(container) : 0;
      const height = container ? container.clientHeight : window.innerHeight;
      const scroller = container ?? document.documentElement;
      const atEnd = scroller.scrollTop > 0 && scroller.scrollTop + height >= scroller.scrollHeight - 1;
      const current = atEnd
        ? targets[0]
        : targets.find((target) => target.getBoundingClientRect().top <= top + height / 3);
      setActiveHref(current ? `#${current.id}` : defaultActiveHref);
    }

    sync();
    viewport.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      viewport.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [items, containerRef, defaultActiveHref]);

  function activate(event: MouseEvent<HTMLAnchorElement>, item: AnchorItem) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    onClick?.(event, item);
    const container = containerRef?.current;
    if (containerRef && !event.defaultPrevented) {
      event.preventDefault();
      const target = container && findTarget(item.href, container);
      if (target) {
        container.scrollTo({ top: container.scrollTop + target.getBoundingClientRect().top - viewportTop(container) });
        return;
      }
    }
    setActiveHref(item.href);
  }

  function renderLinks(links: readonly AnchorItem[]): ReactNode {
    return links.map((item) => {
      const current = item.href === activeHref;
      return (
        <li key={item.href}>
          <a
            data-slot="anchor-link"
            data-preview-state={item["data-preview-state"]}
            href={item.href}
            aria-current={current ? "location" : undefined}
            onClick={(event) => activate(event, item)}
            className={cn(
              "flex items-center py-1 leading-(--od-space-22) no-underline",
              "motion-safe:transition-colors motion-safe:duration-(--od-duration-control) ease-standard",
              current ? "text-link" : "text-text-0 hover:text-link data-[preview-state=hover]:text-link",
              "active:opacity-80 data-[preview-state=active]:opacity-80",
              "focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-ring",
              "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-1 data-[preview-state=focus]:outline-ring",
            )}
          >
            {current && (
              <span
                data-slot="anchor-indicator"
                aria-hidden="true"
                className="absolute -start-0.5 h-(--od-space-22) w-0.5 bg-link"
              />
            )}
            <span className="truncate">{item.title}</span>
          </a>
          {item.children?.length ? (
            <ul className="m-0 list-none p-0 ps-4">{renderLinks(item.children)}</ul>
          ) : null}
        </li>
      );
    });
  }

  return (
    <nav
      aria-label="On this page"
      {...props}
      ref={ref}
      data-slot="anchor"
      data-odui-component="anchor"
      className={cn("w-fit min-w-0 max-w-full font-sans text-step-14 font-normal", className)}
    >
      <ul className="relative m-0 list-none border-s-2 border-(--od-border-subtle) p-0 ps-4">
        {renderLinks(items)}
      </ul>
    </nav>
  );
});
