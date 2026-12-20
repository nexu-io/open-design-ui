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
  it("emits only classes defined by the library stylesheet across sizes, modes, and open size dropdown", () => {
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
        const sizeTrigger = host.querySelector<HTMLButtonElement>('[data-slot="pagination-size-trigger"]')!;
        act(() => sizeTrigger.click());
        for (const el of document.body.querySelectorAll("*")) {
          for (const cls of el.classList) emitted.add(cls);
        }
        cleanupMounted();
      }
    }

    expect(emitted.size).toBeGreaterThan(25);
    expect(unresolved([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["bg-not-a-token", "text-step-999"])).toEqual([
      "bg-not-a-token",
      "text-step-999",
    ]);
  });

  it("keeps every interactive state paired with data-preview-state and uses v33 circle active + blue outline-ring", () => {
    const realPrefix = {
      hover: ["enabled:hover:", "hover:"],
      active: ["enabled:active:", "active:"],
      focus: ["focus-visible:"],
    };

    const host = mountHost(<Pagination total={200} defaultPage={5} showSizeChanger />);
    const buttons = [...host.querySelectorAll("button")];
    expect(buttons.length).toBeGreaterThan(4);

    for (const button of buttons) {
      const classes = [...button.classList];
      expect(button.classList.contains("focus-visible:outline-ring")).toBe(true);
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

    const list = host.querySelector('[data-slot="pagination-list"]')!;
    expect(list.classList.contains("[scrollbar-width:none]")).toBe(true);
    expect(list.classList.contains("overflow-x-auto")).toBe(true);

    const currentBtn = host.querySelector('[aria-current="page"]')!;
    expect(currentBtn.classList.contains("rounded-full")).toBe(true);
    expect(currentBtn.classList.contains("bg-(--od-pagination-current-bg)")).toBe(true);
    expect(currentBtn.classList.contains("size-8")).toBe(true);

    const idleBtn = host.querySelector('[aria-label="Page 1"]')!;
    expect(idleBtn.classList.contains("rounded-full")).toBe(true);
    expect(idleBtn.classList.contains("text-(--od-tab-idle)")).toBe(true);
    expect(idleBtn.classList.contains("disabled:text-(--od-tab-disabled)")).toBe(true);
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

  it("switches the highlight immediately and keeps focus on the chosen page when the range shifts", () => {
    const host = mountHost(
      <Pagination total={200} defaultPage={7} siblingCount={2} showSizeChanger />,
    );
    const seven = host.querySelector<HTMLButtonElement>('[aria-label="Page 7"]')!;
    const eight = host.querySelector<HTMLButtonElement>('[aria-label="Page 8"]')!;
    const pages = () => [...host.querySelectorAll('[data-slot="pagination-page"]')];
    const index = pages().indexOf(seven);

    eight.focus();
    act(() => eight.click());
    expect(host.querySelector('[aria-current="page"]')).toBe(eight);
    expect(document.activeElement).toBe(eight);
    expect(pages()[index]).toBe(eight);
    expect(seven.hasAttribute("aria-current")).toBe(false);
    for (const button of [seven, eight]) {
      expect([...button.classList].filter((cls) => cls.startsWith("transition-"))).toEqual([
        "transition-[scale]",
      ]);
    }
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
    expect(
      host.querySelector<HTMLButtonElement>('[aria-label="Page 3"]')!.getAttribute("aria-current"),
    ).toBe("page");
  });

  it("uses v33 pill Dropdown page-size changer with [10, 20, 50, 100] default and preserves first visible record", () => {
    const events: Array<[number, number]> = [];
    const host = mountHost(
      <Pagination
        total={200}
        defaultPage={5}
        defaultPageSize={10}
        showSizeChanger
        onChange={(nextPage, nextSize) => events.push([nextPage, nextSize])}
      />,
    );

    expect(host.querySelector("select")).toBeNull();
    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="pagination-size-trigger"]')!;
    expect(trigger.getAttribute("aria-label")).toBe("Items per page, 10 / page");
    expect(trigger.classList.contains("rounded-full")).toBe(true);
    expect(trigger.querySelector('[data-slot="pagination-size-value"]')?.textContent).toBe(
      "10 / page",
    );

    act(() => trigger.click());

    const radioItems = [...document.body.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
    expect(radioItems.map((item) => item.textContent?.trim())).toEqual([
      "10 / page",
      "20 / page",
      "50 / page",
      "100 / page",
    ]);
    expect(radioItems[0].getAttribute("aria-checked")).toBe("true");

    act(() => radioItems[1].click());

    // Page 5 @ 10/page starts at record index 40 -> @ 20/page that is page 3.
    expect(events).toEqual([[3, 20]]);
    expect(
      host.querySelector<HTMLButtonElement>('[aria-label="Page 3"]')!.getAttribute("aria-current"),
    ).toBe("page");
    expect(trigger.querySelector('[data-slot="pagination-size-value"]')?.textContent).toBe(
      "20 / page",
    );
  });

  it("supports formatPageSize customization on the pill Dropdown page-size changer", () => {
    const host = mountHost(
      <Pagination
        total={200}
        defaultPage={1}
        showSizeChanger
        formatPageSize={(n) => `${n} 条/页`}
        pageSizeLabel="每页条数"
      />,
    );

    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="pagination-size-trigger"]')!;
    expect(trigger.getAttribute("aria-label")).toBe("每页条数, 10 条/页");
    expect(trigger.querySelector('[data-slot="pagination-size-value"]')?.textContent).toBe("10 条/页");

    act(() => trigger.click());
    const options = [...document.body.querySelectorAll<HTMLElement>('[role="menuitemradio"]')].map((el) =>
      el.textContent?.trim(),
    );
    expect(options).toEqual(["10 条/页", "20 条/页", "50 条/页", "100 条/页"]);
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
    expect(document.body.querySelector('[role="menu"]')).toBeNull();
    expect(disabledEvents).toEqual([]);
  });

  it("preserves leading-none, forwards data-preview-state to enabled controls, reconciles shrinking total, and guards non-finite inputs", () => {
    const previewHost = mountHost(
      <Pagination total={50} defaultPage={1} showSizeChanger data-preview-state="hover" />,
    );
    const prevBtn = previewHost.querySelector<HTMLButtonElement>('[data-slot="pagination-prev"]')!;
    const page1Btn = previewHost.querySelector<HTMLButtonElement>('[aria-label="Page 1"]')!;
    const nextBtn = previewHost.querySelector<HTMLButtonElement>('[data-slot="pagination-next"]')!;
    const sizeTrigger = previewHost.querySelector<HTMLButtonElement>('[data-slot="pagination-size-trigger"]')!;

    expect(prevBtn.disabled).toBe(true);
    expect(prevBtn.getAttribute("data-preview-state")).toBeNull();
    expect(page1Btn.getAttribute("data-preview-state")).toBe("hover");
    expect(page1Btn.classList.contains("leading-none")).toBe(true);
    expect(nextBtn.getAttribute("data-preview-state")).toBe("hover");
    expect(sizeTrigger.getAttribute("data-preview-state")).toBe("hover");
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
    const nanTrigger = nanHost.querySelector<HTMLButtonElement>('[data-slot="pagination-size-trigger"]')!;
    act(() => nanTrigger.click());
    const optionTexts = [...document.body.querySelectorAll<HTMLElement>('[role="menuitemradio"]')].map(
      (opt) => opt.textContent?.trim(),
    );
    expect(optionTexts).toEqual(["10 / page", "20 / page"]);
  });
});
