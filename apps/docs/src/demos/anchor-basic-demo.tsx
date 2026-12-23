import { useLayoutEffect, useRef } from 'react';
import { Anchor } from 'open-design-ui/anchor';

const parts = [
  { href: '#part-1', title: 'Part 1', tint: 'var(--od-tag-3) 5%' },
  { href: '#part-2', title: 'Part 2', tint: 'var(--od-tag-2) 5%' },
  { href: '#part-3', title: 'Part 3', tint: 'var(--od-link) 3%' },
] as const;

// Paint each full-height section behind the transparent scrollbar as well.
const bands = parts.map(({ tint }, i) =>
  `color-mix(in oklab, ${tint}, transparent) ${100 * i / parts.length}% ${100 * (i + 1) / parts.length}%`
);

export function AnchorBasicDemo() {
  const panel = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const container = panel.current;
    if (container) container.scrollTo({ top: container.scrollHeight, behavior: 'instant' });
  }, []);

  return (
    <div className="overflow-hidden rounded-md border border-(--od-border-subtle) bg-bg-0">
      <div aria-hidden="true" className="flex h-7 items-center gap-2.5 bg-(--od-border-subtle) px-3">
        <span className="size-2.5 rounded-full bg-(--Error)/80" />
        <span className="size-2.5 rounded-full bg-(--Success)/80" />
        <span className="size-2.5 rounded-full bg-(--Warning)/70" />
        <span className="h-4 flex-1 rounded-sm bg-bg-0" />
      </div>
      <div className="grid grid-cols-[1fr_max(25%,5.5rem)] items-start">
        <div
          ref={panel}
          role="region"
          aria-label="章节内容"
          tabIndex={0}
          className="h-60 overflow-y-auto overscroll-contain bg-bottom [scrollbar-color:var(--od-border-strong)_transparent] motion-safe:scroll-smooth focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ring"
          style={{
            backgroundImage: `linear-gradient(${bands.join(', ')})`,
            backgroundSize: `100% ${parts.length * 100}%`,
          }}
          onScroll={({ currentTarget }) => {
            currentTarget.style.backgroundPositionY = `${-currentTarget.scrollTop}px`;
          }}
        >
          {parts.map(({ href, title }) => (
            <section key={href} id={href.slice(1)} className="flex h-full items-end p-4">
              <h3 className="text-step-14 font-medium text-text-2">{title}</h3>
            </section>
          ))}
        </div>
        <Anchor
          aria-label="章节导航"
          items={parts}
          containerRef={panel}
          defaultActiveHref="#part-3"
        />
      </div>
    </div>
  );
}
