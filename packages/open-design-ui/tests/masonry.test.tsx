import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, createRef, useEffect, useState } from "react";
import { renderToString } from "react-dom/server";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  distributeMasonryColumns,
  Masonry,
  MasonryItem,
  resolveMasonryColumns,
  type MasonryGapToken,
} from "../src/masonry.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const GAP_TOKENS: MasonryGapToken[] = ["xs", "sm", "md", "lg", "xl"];

afterEach(cleanupMounted);

const SRC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src");
const require = createRequire(import.meta.url);
const TAILWIND_DIR = path.dirname(require.resolve("tailwindcss/package.json"));

async function loadStylesheet(id: string, base: string) {
  let file: string;
  if (id === "tailwindcss") file = path.join(TAILWIND_DIR, "index.css");
  else if (id.startsWith("tailwindcss/")) {
    file = path.join(TAILWIND_DIR, id.slice("tailwindcss/".length));
  } else {
    file = path.resolve(base, id);
  }
  return { path: file, base: path.dirname(file), content: readFileSync(file, "utf8") };
}

let compileLibraryCss: (candidates: string[]) => string;

beforeAll(async () => {
  const compiled = await compile(readFileSync(path.join(SRC_DIR, "styles.css"), "utf8"), {
    base: SRC_DIR,
    loadStylesheet,
  });
  const themeCss = readFileSync(path.join(SRC_DIR, "theme.css"), "utf8");
  compileLibraryCss = (candidates) => compiled.build(candidates) + themeCss;
});

function unresolved(candidates: string[]): string[] {
  const css = compileLibraryCss(candidates);
  return candidates.filter((candidate) => !css.includes(CSS.escape(candidate)));
}

function undefinedCssVars(candidates: string[]): string[] {
  const tokensCss = readFileSync(path.join(SRC_DIR, "tokens.css"), "utf8");
  const missing: string[] = [];
  for (const candidate of candidates) {
    for (const match of candidate.matchAll(/--[A-Za-z0-9-]+/g)) {
      if (!tokensCss.includes(`${match[0]}:`)) missing.push(match[0]);
    }
  }
  return missing;
}

function collectClasses(host: HTMLElement): string[] {
  const emitted = new Set<string>();
  for (const el of host.querySelectorAll("*")) {
    for (const cls of el.classList) emitted.add(cls);
  }
  return [...emitted];
}

function groupCellsByColumn(host: HTMLElement, colCount: number): string[] {
  const buckets = Array.from({ length: colCount }, () => "");
  const cells = host.querySelectorAll<HTMLElement>('[data-slot="masonry-cell"]');
  for (const cell of cells) {
    const col = Number(cell.getAttribute("data-column-index"));
    buckets[col] += cell.textContent ?? "";
  }
  return buckets;
}

describe("distributeMasonryColumns", () => {
  it("returns empty column arrays when items is empty", () => {
    expect(distributeMasonryColumns([], 3)).toEqual([[], [], []]);
  });

  it("distributes items in row-first reading order by default", () => {
    expect(distributeMasonryColumns(["a", "b", "c", "d", "e", "f", "g"], 3)).toEqual([
      ["a", "d", "g"],
      ["b", "e"],
      ["c", "f"],
    ]);
  });

  it("balances into shortest column when getWeight is supplied and sequential is false", () => {
    const items = [
      { id: "tall", h: 300 },
      { id: "s1", h: 100 },
      { id: "s2", h: 100 },
      { id: "s3", h: 100 },
      { id: "s4", h: 100 },
    ];
    const balanced = distributeMasonryColumns(items, 3, {
      getWeight: (item) => item.h,
    });
    expect(balanced.map((col) => col.map((item) => item.id))).toEqual([
      ["tall"],
      ["s1", "s3"],
      ["s2", "s4"],
    ]);

    const sequential = distributeMasonryColumns(items, 3, {
      sequential: true,
      getWeight: (item) => item.h,
    });
    expect(sequential.map((col) => col.map((item) => item.id))).toEqual([
      ["tall", "s3"],
      ["s1", "s4"],
      ["s2"],
    ]);
  });

  it("guards non-finite column counts and non-finite weights", () => {
    expect(distributeMasonryColumns(["a", "b"], Number.NaN)).toEqual([["a", "b"]]);
    expect(distributeMasonryColumns(["a", "b"], 0)).toEqual([["a", "b"]]);
    expect(distributeMasonryColumns(["a", "b"], -4)).toEqual([["a", "b"]]);
    expect(distributeMasonryColumns(["a", "b", "c"], 2.9)).toEqual([["a", "c"], ["b"]]);

    const cols = distributeMasonryColumns(["a", "b", "c"], 2, {
      getWeight: () => Number.NaN,
    });
    expect(cols).toEqual([["a", "c"], ["b"]]);
  });
});

describe("resolveMasonryColumns", () => {
  it("handles numeric columns and guards non-finite or non-positive values", () => {
    expect(resolveMasonryColumns(undefined, null)).toBe(3);
    expect(resolveMasonryColumns(4, null)).toBe(4);
    expect(resolveMasonryColumns(Number.NaN, null)).toBe(3);
    expect(resolveMasonryColumns(Number.POSITIVE_INFINITY, null)).toBe(3);
    expect(resolveMasonryColumns(0, null)).toBe(1);
    expect(resolveMasonryColumns(-2, null)).toBe(1);
    expect(resolveMasonryColumns(3.8, null)).toBe(3);
  });

  it("applies v33 default container-responsive column reduction (<=500 -> min(cols,2), <=300 -> 1) unless responsive=false", () => {
    expect(resolveMasonryColumns(4, 600)).toBe(4);
    expect(resolveMasonryColumns(4, 500)).toBe(2);
    expect(resolveMasonryColumns(4, 350)).toBe(2);
    expect(resolveMasonryColumns(1, 450)).toBe(1);
    expect(resolveMasonryColumns(4, 300)).toBe(1);
    expect(resolveMasonryColumns(4, 180)).toBe(1);
    // Opt-out via responsive = false keeps fixed count
    expect(resolveMasonryColumns(4, 180, undefined, 8, false)).toBe(4);
  });

  it("reduces columns with minColumnWidth when container shrinks and falls back cleanly on SSR", () => {
    expect(resolveMasonryColumns(4, null, 200, 12)).toBe(4);
    expect(resolveMasonryColumns(4, 0, 200, 12)).toBe(4);
    expect(resolveMasonryColumns(4, 900, 200, 12)).toBe(4);
    expect(resolveMasonryColumns(4, 450, 200, 12)).toBe(2);
    expect(resolveMasonryColumns(4, 180, 200, 12)).toBe(1);
    // Invalid minColumnWidth with responsive=false is safely ignored
    expect(resolveMasonryColumns(4, 180, Number.NaN, 12, false)).toBe(4);
    expect(resolveMasonryColumns(4, 180, 0, 12, false)).toBe(4);
  });

  it("resolves responsive breakpoint maps and combines with minColumnWidth", () => {
    const map = { base: 1, sm: 2, md: 3, lg: 4 };
    expect(resolveMasonryColumns(map, null)).toBe(1);
    expect(resolveMasonryColumns(map, 500)).toBe(1);
    expect(resolveMasonryColumns(map, 640)).toBe(2);
    expect(resolveMasonryColumns(map, 768)).toBe(3);
    expect(resolveMasonryColumns(map, 1024)).toBe(4);
    expect(resolveMasonryColumns(map, 1440)).toBe(4);
    expect(resolveMasonryColumns(map, 768, 360, 12)).toBe(2);
    expect(resolveMasonryColumns({ md: 3 }, 400)).toBe(1);
    expect(resolveMasonryColumns({ md: 3 }, null)).toBe(3);
  });
});

describe("Masonry classes", () => {
  it("emits only classes defined by the library stylesheet across gap tokens and tuples", () => {
    const emitted = new Set<string>();

    for (const token of GAP_TOKENS) {
      const host = mountHost(
        <>
          <Masonry columns={3} gap={token}>
            <Masonry.Item>Card A</Masonry.Item>
            <Masonry.Item>Card B</Masonry.Item>
            <Masonry.Item>Card C</Masonry.Item>
          </Masonry>
          <Masonry columns={2} gap={[token, 16]}>
            <MasonryItem>Card D</MasonryItem>
          </Masonry>
        </>,
      );
      for (const cls of collectClasses(host)) emitted.add(cls);
      cleanupMounted();
    }

    expect(emitted.size).toBeGreaterThan(8);
    expect(unresolved([...emitted])).toEqual([]);
    expect(undefinedCssVars([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["gap-x-not-a-token"])).toEqual(["gap-x-not-a-token"]);
  });

  it("defaults gap to v33 --Spacing-4 (sm / 8px) and lets callers override gap classes via cn", () => {
    const host = mountHost(
      <>
        <Masonry>
          <Masonry.Item>Default</Masonry.Item>
        </Masonry>
        <Masonry gap="md" className="gap-x-6">
          <Masonry.Item>Override</Masonry.Item>
        </Masonry>
      </>,
    );
    const [defaultRoot, overrideRoot] = host.querySelectorAll('[data-odui-component="masonry"]');
    expect(defaultRoot.classList.contains("gap-x-(--od-space-8)")).toBe(true);
    expect(defaultRoot.classList.contains("gap-y-(--od-space-8)")).toBe(true);

    expect(overrideRoot.classList.contains("gap-x-6")).toBe(true);
    expect(overrideRoot.classList.contains("gap-x-(--od-space-12)")).toBe(false);
  });
});

describe("Masonry behaviour, real DOM packing, and responsive layout", () => {
  it("falls back deterministically in zero-height DOM honoring estimatedHeight vs sequential", () => {
    const host = mountHost(
      <Masonry columns={3}>
        <Masonry.Item estimatedHeight={300}>Tall</Masonry.Item>
        <Masonry.Item estimatedHeight={100}>Short 1</Masonry.Item>
        <Masonry.Item estimatedHeight={100}>Short 2</Masonry.Item>
        <Masonry.Item estimatedHeight={100}>Short 3</Masonry.Item>
      </Masonry>,
    );

    const root = host.querySelector('[data-odui-component="masonry"]')!;
    expect(root.getAttribute("data-masonry-packed")).toBeNull();
    expect(groupCellsByColumn(host, 3)).toEqual(["Tall", "Short 1Short 3", "Short 2"]);

    const firstItem = host.querySelector('[data-slot="masonry-item"]')!;
    expect(firstItem.hasAttribute("estimatedheight")).toBe(false);
    expect(firstItem.classList.contains("min-w-0")).toBe(true);
    expect(firstItem.classList.contains("break-inside-avoid")).toBe(true);
    cleanupMounted();

    const seqHost = mountHost(
      <Masonry columns={3} sequential>
        <Masonry.Item estimatedHeight={300}>Tall</Masonry.Item>
        <Masonry.Item estimatedHeight={100}>Short 1</Masonry.Item>
        <Masonry.Item estimatedHeight={100}>Short 2</Masonry.Item>
        <Masonry.Item estimatedHeight={100}>Short 3</Masonry.Item>
      </Masonry>,
    );
    expect(groupCellsByColumn(seqHost, 3)).toEqual(["TallShort 3", "Short 1", "Short 2"]);
  });

  it("packs items via CSS Grid grid-auto-rows:1px using real measured DOM heights and repacks on image load", () => {
    const heightByText: Record<string, number> = {
      "Card 1": 240,
      "Card 2": 100,
      "Card 3": 120,
      "Card 4": 90,
    };
    const rectSpy = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockImplementation(function (this: HTMLElement) {
        const text = this.textContent?.trim() ?? "";
        const h = this.getAttribute("data-slot") === "masonry-cell" ? (heightByText[text] ?? 0) : 0;
        const w = this.getAttribute("data-slot") === "masonry" ? 720 : 220;
        return {
          left: 0,
          top: 0,
          right: w,
          bottom: h,
          width: w,
          height: h,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        };
      });

    try {
      const host = mountHost(
        <Masonry columns={3} gap="sm">
          <Masonry.Item>
            <img alt="" />
            Card 1
          </Masonry.Item>
          <Masonry.Item>Card 2</Masonry.Item>
          <Masonry.Item>Card 3</Masonry.Item>
          <Masonry.Item>Card 4</Masonry.Item>
        </Masonry>,
      );

      const root = host.querySelector<HTMLElement>('[data-odui-component="masonry"]')!;
      const cells = host.querySelectorAll<HTMLElement>('[data-slot="masonry-cell"]');

      expect(root.getAttribute("data-masonry-packed")).toBe("true");
      expect(root.style.gridAutoRows).toBe("1px");
      expect(root.style.rowGap).toBe("0px");

      // gap="sm" = 8px:
      // Card 1 -> col 1, 1 / span 248 (next col0=249)
      // Card 2 -> col 2, 1 / span 108 (next col1=109)
      // Card 3 -> col 3, 1 / span 128 (next col2=129)
      // Card 4 -> shortest is col 2 (109), 109 / span 98
      expect(cells[0].style.gridColumn).toBe("1");
      expect(cells[0].style.gridRow).toBe("1 / span 248");
      expect(cells[1].style.gridColumn).toBe("2");
      expect(cells[1].style.gridRow).toBe("1 / span 108");
      expect(cells[2].style.gridColumn).toBe("3");
      expect(cells[2].style.gridRow).toBe("1 / span 128");
      expect(cells[3].style.gridColumn).toBe("2");
      expect(cells[3].style.gridRow).toBe("109 / span 98");

      // Image finishes loading and changes Card 1 height -> capture load triggers repack
      heightByText["Card 1"] = 60;
      const img = host.querySelector("img")!;
      act(() => {
        img.dispatchEvent(new Event("load", { bubbles: false }));
      });
      expect(cells[0].style.gridRow).toBe("1 / span 68");
      // Card 4 now packs under Card 1 in col 1 (row 69)!
      expect(cells[3].style.gridColumn).toBe("1");
      expect(cells[3].style.gridRow).toBe("69 / span 98");
    } finally {
      rectSpy.mockRestore();
    }
  });

  it("supports numeric gaps, zero gap, [column, row] tuples, and guards NaN gaps", () => {
    const host = mountHost(
      <>
        <Masonry gap={20} columns={2}>
          <span>A</span>
          <span>B</span>
        </Masonry>
        <Masonry gap={0} columns={2}>
          <span>C</span>
        </Masonry>
        <Masonry gap={["sm", 16]} columns={2}>
          <span>D</span>
        </Masonry>
        <Masonry gap={[Number.NaN, -5]} columns={2}>
          <span>E</span>
        </Masonry>
      </>,
    );

    const roots = host.querySelectorAll<HTMLElement>('[data-odui-component="masonry"]');
    expect(roots[0].style.columnGap).toBe("20px");
    expect(roots[0].style.rowGap).toBe("20px");

    expect(roots[1].style.columnGap).toBe("0px");
    expect(roots[1].style.rowGap).toBe("0px");

    expect(roots[2].classList.contains("gap-x-(--od-space-8)")).toBe(true);
    expect(roots[2].style.rowGap).toBe("16px");

    expect(roots[3].style.columnGap).toBe("8px");
    expect(roots[3].style.rowGap).toBe("0px");
  });

  it("scopes data-odui-component to root only, forwards refs, and allows overriding data-slot", () => {
    const rootRef = createRef<HTMLDivElement>();
    const itemRef = createRef<HTMLDivElement>();

    const host = mountHost(
      <Masonry ref={rootRef} data-slot="gallery-wall" data-odui-component="custom-masonry">
        <Masonry.Item ref={itemRef} data-slot="gallery-card">
          Card 1
        </Masonry.Item>
      </Masonry>,
    );

    const root = host.querySelector('[data-odui-component="masonry"]')!;
    const item = host.querySelector('[data-slot="gallery-card"]')!;
    const tagged = host.querySelectorAll("[data-odui-component]");

    expect(tagged).toHaveLength(1);
    expect(rootRef.current).toBe(root);
    expect(itemRef.current).toBe(item);
    expect(root.getAttribute("data-slot")).toBe("gallery-wall");
    expect(root.getAttribute("data-odui-component")).toBe("masonry");
    expect(item.getAttribute("data-odui-component")).toBeNull();
  });

  it("flattens fragments cleanly without React key collisions when sibling fragments share keys", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const host = mountHost(
        <Masonry columns={2}>
          {null}
          {false}
          <>
            <Masonry.Item key="dup">A</Masonry.Item>
          </>
          <>
            <Masonry.Item key="dup">B</Masonry.Item>
            {0}
          </>
          {""}
        </Masonry>,
      );
      expect(groupCellsByColumn(host, 2)).toEqual(["A0", "B"]);
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });

  it("adapts column count via ResizeObserver (both minColumnWidth and v33 responsive defaults) and disconnects on unmount", () => {
    const originalRO = globalThis.ResizeObserver;
    let observerCallback: ResizeObserverCallback | null = null;
    const disconnectSpy = vi.fn();
    const observeSpy = vi.fn();

    class MockResizeObserver {
      constructor(cb: ResizeObserverCallback) {
        observerCallback = cb;
      }
      observe = observeSpy;
      unobserve = vi.fn();
      disconnect = disconnectSpy;
    }

    globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;

    try {
      const changed: number[] = [];
      const host = mountHost(
        <Masonry columns={4} gap="sm" onColumnsChange={(n) => changed.push(n)}>
          <Masonry.Item>1</Masonry.Item>
          <Masonry.Item>2</Masonry.Item>
          <Masonry.Item>3</Masonry.Item>
          <Masonry.Item>4</Masonry.Item>
        </Masonry>,
      );

      const root = host.querySelector('[data-odui-component="masonry"]')!;
      expect(observeSpy).toHaveBeenCalledWith(root);
      expect(root.getAttribute("data-columns")).toBe("4");

      // Shrink container to 480px (<= 500px) -> min(4, 2) = 2
      act(() => {
        observerCallback?.(
          [
            {
              target: root,
              contentRect: { width: 480 } as DOMRectReadOnly,
            } as ResizeObserverEntry,
          ],
          {} as ResizeObserver,
        );
      });
      expect(root.getAttribute("data-columns")).toBe("2");
      expect(changed).toEqual([2]);

      // Shrink further to 280px (<= 300px) -> 1 column
      act(() => {
        observerCallback?.(
          [
            {
              target: root,
              contentRect: { width: 280 } as DOMRectReadOnly,
            } as ResizeObserverEntry,
          ],
          {} as ResizeObserver,
        );
      });
      expect(root.getAttribute("data-columns")).toBe("1");
      expect(changed).toEqual([2, 1]);

      cleanupMounted();
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    } finally {
      globalThis.ResizeObserver = originalRO;
    }
  });

  it("renders cleanly on SSR without ResizeObserver", () => {
    const html = renderToString(
      <Masonry columns={3} minColumnWidth={160} gap="sm">
        <Masonry.Item>One</Masonry.Item>
        <Masonry.Item>Two</Masonry.Item>
        <Masonry.Item>Three</Masonry.Item>
      </Masonry>,
    );
    expect(html).toContain('data-odui-component="masonry"');
    expect(html).toContain('data-columns="3"');
    expect(html).toContain("One");
    expect(html).toContain("Three");
  });

  it("preserves keyed item mount identity when earlier siblings are removed or column count changes", () => {
    const mounts: string[] = [];
    function TrackedCard({ id }: { id: string }) {
      useEffect(() => {
        mounts.push(id);
      }, [id]);
      return <Masonry.Item>{id}</Masonry.Item>;
    }

    let setIdsExternal!: (ids: string[]) => void;
    let setColsExternal!: (cols: number) => void;
    function DynamicList() {
      const [ids, setIds] = useState(["a", "b"]);
      const [cols, setCols] = useState(3);
      setIdsExternal = setIds;
      setColsExternal = setCols;
      return (
        <Masonry columns={cols}>
          {ids.map((id) => (
            <TrackedCard key={id} id={id} />
          ))}
        </Masonry>
      );
    }

    mountHost(<DynamicList />);
    expect(mounts).toEqual(["a", "b"]);

    act(() => setColsExternal(2));
    act(() => setIdsExternal(["b"]));
    // Card "b" must NOT remount on column changes or when "a" is deleted
    expect(mounts).toEqual(["a", "b"]);
  });
});
