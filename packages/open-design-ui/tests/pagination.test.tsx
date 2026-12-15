import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, useState } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  getPaginationRange,
  Pagination,
  type PaginationSize,
} from "../src/pagination.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const SIZES: PaginationSize[] = ["sm", "md"];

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

describe("getPaginationRange", () => {
  it("returns empty array when totalPages <= 0", () => {
    expect(getPaginationRange(1, 0)).toEqual([]);
    expect(getPaginationRange(1, -3)).toEqual([]);
  });

  it("shows all pages without ellipsis when totalPages fits in window", () => {
    expect(getPaginationRange(1, 1)).toEqual([1]);
    expect(getPaginationRange(3, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPaginationRange(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("folds with trailing, both, or leading ellipsis while keeping slot count stable", () => {
    expect(getPaginationRange(1, 20, 1)).toEqual([1, 2, 3, 4, 5, "ellipsis", 20]);
    expect(getPaginationRange(4, 20, 1)).toEqual([1, 2, 3, 4, 5, "ellipsis", 20]);
    expect(getPaginationRange(5, 20, 1)).toEqual([1, "ellipsis", 4, 5, 6, "ellipsis", 20]);
    expect(getPaginationRange(10, 20, 1)).toEqual([1, "ellipsis", 9, 10, 11, "ellipsis", 20]);
    expect(getPaginationRange(17, 20, 1)).toEqual([1, "ellipsis", 16, 17, 18, 19, 20]);
    expect(getPaginationRange(20, 20, 1)).toEqual([1, "ellipsis", 16, 17, 18, 19, 20]);
  });

  it("respects custom siblingCount and clamps out-of-range pages", () => {
    expect(getPaginationRange(5, 10, 0)).toEqual([1, "ellipsis", 5, "ellipsis", 10]);
    expect(getPaginationRange(10, 20, 2)).toEqual([1, "ellipsis", 8, 9, 10, 11, 12, "ellipsis", 20]);
    expect(getPaginationRange(99, 10, 1)).toEqual([1, "ellipsis", 6, 7, 8, 9, 10]);
    expect(getPaginationRange(-4, 10, 1)).toEqual([1, 2, 3, 4, 5, "ellipsis", 10]);
  });
});

describe("Pagination classes", () => {
  it("emits only classes defined by the library stylesheet across sizes and modes", () => {
    const emitted = new Set<string>();

    for (const size of SIZES) {
      for (const simple of [false, true]) {
        const host = mountHost(
          <Pagination
            total={200}
            defaultPage={5}
            size={size}
            simple={simple}
            showSizeChanger
          />,
        );
        for (const el of host.querySelectorAll("*")) {
          for (const cls of el.classList) emitted.add(cls);
        }
        cleanupMounted();
      }
    }

    expect(emitted.size).toBeGreaterThan(20);
    expect(unresolved([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["bg-not-a-token", "text-step-999"])).toEqual([
      "bg-not-a-token",
      "text-step-999",
    ]);
  });

  it("keeps every interactive state paired with data-preview-state on pagination buttons", () => {
    const realPrefix = {
      hover: ["enabled:hover:", "hover:"],
      active: ["enabled:active:", "active:"],
      focus: ["focus-visible:"],
    };

    const host = mountHost(<Pagination total={200} defaultPage={5} />);
    const buttons = [...host.querySelectorAll("button")];
    expect(buttons.length).toBeGreaterThan(3);

    for (const button of buttons) {
      const classes = [...button.classList];
      for (const [state, prefixes] of Object.entries(realPrefix)) {
        const previewPrefix = `data-[preview-state=${state}]:`;
        const preview = classes
          .filter((cls) => cls.startsWith(previewPrefix))
          .map((cls) => cls.slice(previewPrefix.length));
        const real = classes
          .filter((cls) => prefixes.some((prefix) => cls.startsWith(prefix)))
          .map((cls) => cls.slice(cls.lastIndexOf(":") + 1));

        expect([...preview].sort(), `${button.getAttribute("aria-label")} ${state}`).toEqual(
          [...real].sort(),
        );
        expect(preview.length, `${button.getAttribute("aria-label")} ${state}`).toBeGreaterThan(0);
      }
    }
  });
});

describe("Pagination behaviour and accessibility", () => {
  it("exposes data-odui-component and data-slot and lets callers override data-slot", () => {
    const host = mountHost(
      <>
        <Pagination total={50} />
        <Pagination
          total={50}
          aria-label="Table pages"
          data-slot="table-pagination"
          data-odui-component="custom-pagination"
        />
      </>,
    );

    const navs = host.querySelectorAll("nav");
    expect(navs[0].getAttribute("aria-label")).toBe("Pagination");
    expect(navs[0].getAttribute("data-slot")).toBe("pagination");
    expect(navs[0].getAttribute("data-odui-component")).toBe("pagination");

    expect(navs[1].getAttribute("aria-label")).toBe("Table pages");
    expect(navs[1].getAttribute("data-slot")).toBe("table-pagination");
    expect(navs[1].getAttribute("data-odui-component")).toBe("pagination");
  });

  it("navigates pages in uncontrolled mode and enforces boundary disabled states", () => {
    const events: Array<[number, number]> = [];
    const host = mountHost(
      <Pagination
        total={50}
        defaultPage={1}
        defaultPageSize={10}
        onChange={(nextPage, nextSize) => events.push([nextPage, nextSize])}
      />,
    );

    const prev = () => host.querySelector<HTMLButtonElement>('[aria-label="Previous page"]')!;
    const next = () => host.querySelector<HTMLButtonElement>('[aria-label="Next page"]')!;
    const pageBtn = (n: number) =>
      host.querySelector<HTMLButtonElement>(`[aria-label="Page ${n}"]`)!;

    expect(prev().disabled).toBe(true);
    expect(prev().getAttribute("aria-disabled")).toBe("true");
    expect(pageBtn(1).getAttribute("aria-current")).toBe("page");
    expect(pageBtn(2).getAttribute("aria-current")).toBeNull();

    // Clicking active page is a no-op
    act(() => pageBtn(1).click());
    expect(events).toEqual([]);

    // Next moves to page 2
    act(() => next().click());
    expect(pageBtn(2).getAttribute("aria-current")).toBe("page");
    expect(prev().disabled).toBe(false);
    expect(events).toEqual([[2, 10]]);

    // Jump to last page disables Next
    act(() => pageBtn(5).click());
    expect(pageBtn(5).getAttribute("aria-current")).toBe("page");
    expect(next().disabled).toBe(true);
    expect(events).toEqual([
      [2, 10],
      [5, 10],
    ]);

    // Prev moves back to page 4
    act(() => prev().click());
    expect(pageBtn(4).getAttribute("aria-current")).toBe("page");
    expect(next().disabled).toBe(false);
  });

  it("supports controlled page without mutating internally", () => {
    const events: Array<[number, number]> = [];
    const host = mountHost(
      <Pagination
        total={100}
        page={3}
        pageSize={10}
        onChange={(nextPage, nextSize) => events.push([nextPage, nextSize])}
      />,
    );

    const page4 = host.querySelector<HTMLButtonElement>('[aria-label="Page 4"]')!;
    act(() => page4.click());

    expect(events).toEqual([[4, 10]]);
    // Still controlled at page 3 until parent updates props
    expect(
      host.querySelector<HTMLButtonElement>('[aria-label="Page 3"]')!.getAttribute("aria-current"),
    ).toBe("page");
  });

  it("preserves the first visible record when changing page size", () => {
    const events: Array<[number, number]> = [];
    const host = mountHost(
      <Pagination
        total={200}
        defaultPage={5}
        defaultPageSize={10}
        showSizeChanger
        pageSizeOptions={[10, 20, 50]}
        onChange={(nextPage, nextSize) => events.push([nextPage, nextSize])}
      />,
    );

    const select = host.querySelector<HTMLSelectElement>('select[aria-label="Items per page"]')!;
    expect(select.value).toBe("10");

    act(() => {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        "value",
      )?.set;
      valueSetter?.call(select, "20");
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });

    // Page 5 @ 10/page starts at record index 40 -> @ 20/page that is page 3.
    expect(events).toEqual([[3, 20]]);
    expect(
      host.querySelector<HTMLButtonElement>('[aria-label="Page 3"]')!.getAttribute("aria-current"),
    ).toBe("page");
  });

  it("renders simple mode, custom icons, and blocks interaction when disabled", () => {
    const events: Array<[number, number]> = [];
    const host = mountHost(
      <Pagination
        total={35}
        defaultPage={2}
        defaultPageSize={10}
        simple
        prevIcon={<span data-testid="custom-prev">Prev</span>}
        nextIcon={<span data-testid="custom-next">Next</span>}
        onChange={(nextPage, nextSize) => events.push([nextPage, nextSize])}
      />,
    );

    expect(host.querySelector('[data-testid="custom-prev"]')?.textContent).toBe("Prev");
    expect(host.querySelector('[data-testid="custom-next"]')?.textContent).toBe("Next");
    const simpleIndicator = host.querySelector('[data-slot="pagination-simple"]')!;
    expect(simpleIndicator.getAttribute("aria-current")).toBe("page");
    expect(simpleIndicator.textContent?.replace(/\s+/g, "")).toBe("2/4");

    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Next page"]')!.click());
    expect(events).toEqual([[3, 10]]);
    expect(simpleIndicator.textContent?.replace(/\s+/g, "")).toBe("3/4");

    cleanupMounted();

    const disabledEvents: Array<[number, number]> = [];
    const disabledHost = mountHost(
      <Pagination
        total={50}
        defaultPage={2}
        disabled
        showSizeChanger
        onChange={(nextPage, nextSize) => disabledEvents.push([nextPage, nextSize])}
      />,
    );

    for (const btn of disabledHost.querySelectorAll("button")) {
      expect(btn.disabled).toBe(true);
      expect(btn.getAttribute("aria-disabled")).toBe("true");
      act(() => btn.click());
    }
    expect(disabledHost.querySelector<HTMLSelectElement>("select")!.disabled).toBe(true);
    expect(disabledEvents).toEqual([]);
  });

  it("preserves leading-none, forwards data-preview-state to enabled controls, reconciles shrinking total, and guards non-finite inputs", () => {
    const previewHost = mountHost(
      <Pagination total={50} defaultPage={1} showSizeChanger data-preview-state="hover" />,
    );
    const prevBtn = previewHost.querySelector<HTMLButtonElement>('[data-slot="pagination-prev"]')!;
    const page1Btn = previewHost.querySelector<HTMLButtonElement>('[aria-label="Page 1"]')!;
    const nextBtn = previewHost.querySelector<HTMLButtonElement>('[data-slot="pagination-next"]')!;
    const sizeSelect = previewHost.querySelector<HTMLSelectElement>('[data-slot="pagination-size-select"]')!;

    expect(prevBtn.disabled).toBe(true);
    expect(prevBtn.getAttribute("data-preview-state")).toBeNull();
    expect(page1Btn.getAttribute("data-preview-state")).toBe("hover");
    expect(page1Btn.classList.contains("leading-none")).toBe(true);
    expect(nextBtn.getAttribute("data-preview-state")).toBe("hover");
    expect(sizeSelect.getAttribute("data-preview-state")).toBe("hover");
    cleanupMounted();

    let setTotalExternal!: (next: number) => void;
    function DynamicTotal() {
      const [total, setTotal] = useState(50);
      setTotalExternal = setTotal;
      return <Pagination total={total} defaultPage={5} defaultPageSize={10} />;
    }

    const dynamicHost = mountHost(<DynamicTotal />);
    expect(
      dynamicHost.querySelector<HTMLButtonElement>('[aria-label="Page 5"]')!.getAttribute("aria-current"),
    ).toBe("page");

    act(() => setTotalExternal(20));
    expect(
      dynamicHost.querySelector<HTMLButtonElement>('[aria-label="Page 2"]')!.getAttribute("aria-current"),
    ).toBe("page");

    // Re-growing total must stay at reconciled page 2 rather than jumping back to stale page 5
    act(() => setTotalExternal(50));
    expect(
      dynamicHost.querySelector<HTMLButtonElement>('[aria-label="Page 2"]')!.getAttribute("aria-current"),
    ).toBe("page");
    cleanupMounted();

    const nanHost = mountHost(
      <Pagination
        total={Number.NaN}
        defaultPage={Number.NaN}
        showSizeChanger
        pageSizeOptions={[10.2, 10.8, 20, Number.NaN, 0.4]}
      />,
    );
    expect(nanHost.querySelectorAll('[data-slot="pagination-page"]')).toHaveLength(1);
    const optionValues = [...nanHost.querySelectorAll("option")].map((opt) => opt.value);
    expect(optionValues).toEqual(["10", "20"]);
  });
});
