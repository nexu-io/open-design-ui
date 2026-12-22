import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  Breadcrumb,
  BreadcrumbDropdown,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../src/breadcrumb.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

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

function assertPreviewParity(el: Element, label: string) {
  const realPrefix = {
    hover: ["enabled:hover:", "hover:"],
    active: ["enabled:active:", "active:"],
    focus: ["focus-visible:"],
  };
  const classes = [...el.classList];
  for (const [state, prefixes] of Object.entries(realPrefix)) {
    const previewPrefix = `data-[preview-state=${state}]:`;
    const preview = classes
      .filter((cls) => cls.startsWith(previewPrefix))
      .map((cls) => cls.slice(previewPrefix.length));
    const real = classes
      .filter((cls) => prefixes.some((prefix) => cls.startsWith(prefix)))
      .map((cls) => cls.slice(cls.lastIndexOf(":") + 1));

    expect([...preview].sort(), `${label} ${state}`).toEqual([...real].sort());
    expect(preview.length, `${label} ${state}`).toBeGreaterThan(0);
  }
}

describe("Breadcrumb classes", () => {
  it("emits only classes defined by the library stylesheet including dropdown and expandable ellipsis", () => {
    const emitted = new Set<string>();
    const host = mountHost(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis items={["Explore", "Topics"]} />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbDropdown
              label="Channel"
              items={[
                { value: "news", label: "News" },
                { value: "events", label: "Events", disabled: true },
              ]}
            />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>News</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );

    const ellipsisBtn = host.querySelector<HTMLButtonElement>('[data-slot="breadcrumb-ellipsis-trigger"]')!;
    const dropdownBtn = host.querySelector<HTMLButtonElement>('[data-slot="breadcrumb-dropdown-trigger"]')!;
    act(() => {
      ellipsisBtn.click();
      dropdownBtn.click();
    });

    for (const el of host.querySelectorAll("*")) {
      for (const cls of el.classList) emitted.add(cls);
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

  it("keeps every interactive state paired with data-preview-state and uses blue outline-ring", () => {
    const host = mountHost(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis items={["Explore"]} />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbDropdown
              label="Channel"
              items={[{ value: "news", label: "News", "data-preview-state": "hover" }]}
            />
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );

    const link = host.querySelector("a")!;
    const ellipsisTrigger = host.querySelector('[data-slot="breadcrumb-ellipsis-trigger"]')!;
    const dropdownTrigger = host.querySelector<HTMLButtonElement>('[data-slot="breadcrumb-dropdown-trigger"]')!;

    assertPreviewParity(link, "BreadcrumbLink");
    assertPreviewParity(ellipsisTrigger, "BreadcrumbEllipsis trigger");
    assertPreviewParity(dropdownTrigger, "BreadcrumbDropdown trigger");
    act(() => dropdownTrigger.click());
    const menuItem = host.querySelector('[data-slot="breadcrumb-dropdown-item"]')!;
    expect(menuItem.getAttribute("data-preview-state")).toBe("hover");
    assertPreviewParity(menuItem, "BreadcrumbDropdown item");
    expect(link.classList.contains("focus-visible:outline-ring")).toBe(true);
    expect(dropdownTrigger.classList.contains("focus-visible:outline-ring")).toBe(true);
    expect(ellipsisTrigger.classList.contains("focus-visible:outline-ring")).toBe(true);
  });
});

describe("Breadcrumb behaviour and accessibility", () => {
  it("renders semantic nav, ordered list, default chevron separators, static ellipsis and current page", () => {
    const host = mountHost(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Laptop</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );

    const nav = host.querySelector("nav")!;
    expect(nav.getAttribute("aria-label")).toBe("Breadcrumb");
    expect(nav.getAttribute("data-slot")).toBe("breadcrumb");
    expect(nav.getAttribute("data-odui-component")).toBe("breadcrumb");

    const list = nav.querySelector("ol")!;
    expect(list.getAttribute("data-slot")).toBe("breadcrumb-list");

    const separators = nav.querySelectorAll('[data-slot="breadcrumb-separator"]');
    expect(separators).toHaveLength(2);
    const chevronSvg = separators[0].querySelector("svg");
    expect(chevronSvg).not.toBeNull();
    expect(chevronSvg?.getAttribute("aria-hidden")).toBe("true");
    expect(separators[0].getAttribute("role")).toBe("presentation");
    expect(separators[0].getAttribute("aria-hidden")).toBe("true");

    const ellipsis = nav.querySelector('[data-slot="breadcrumb-ellipsis"]')!;
    expect(ellipsis.tagName).toBe("SPAN");
    expect(ellipsis.getAttribute("aria-hidden")).toBeNull();
    expect(ellipsis.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(ellipsis.querySelector(".sr-only")?.textContent).toBe("More");

    const page = nav.querySelector('[data-slot="breadcrumb-page"]')!;
    expect(page.tagName).toBe("SPAN");
    expect(page.getAttribute("role")).toBe("link");
    expect(page.getAttribute("aria-disabled")).toBe("true");
    expect(page.getAttribute("aria-current")).toBe("page");
    expect(page.textContent).toBe("Laptop");
  });

  it("propagates custom separator from Breadcrumb and allows per-separator overrides", () => {
    const host = mountHost(
      <Breadcrumb separator="/">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#docs">Docs</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>·</BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbPage>Tokens</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );

    const separators = host.querySelectorAll('[data-slot="breadcrumb-separator"]');
    expect(separators[0].textContent).toBe("/");
    expect(separators[1].textContent).toBe("·");
  });

  it("opens BreadcrumbDropdown, supports keyboard navigation, item selection, Escape and outside-click close", () => {
    const onSelect = vi.fn();
    const onEventsSelect = vi.fn();
    const host = mountHost(
      <div>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#home">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbDropdown
                label="Channel"
                onSelect={onSelect}
                items={[
                  { value: "news", label: "News" },
                  { value: "events", label: "Events", onSelect: onEventsSelect },
                  { value: "archived", label: "Archived", disabled: true },
                ]}
              />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>News</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <button type="button" data-testid="outside">
          Outside
        </button>
      </div>,
    );

    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="breadcrumb-dropdown-trigger"]')!;
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(host.querySelector('[data-slot="breadcrumb-dropdown-menu"]')).toBeNull();

    // Open with ArrowDown and move to second item
    act(() => {
      trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    });
    const menu = host.querySelector<HTMLUListElement>('[data-slot="breadcrumb-dropdown-menu"]')!;
    expect(menu).not.toBeNull();
    expect(menu.classList.contains("rounded-lg")).toBe(true);
    expect(menu.classList.contains("min-w-32")).toBe(true);
    const items = menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');
    expect(items).toHaveLength(3);
    for (const item of items) expect(item.classList).toContain("h-(--od-option-height)");
    expect(items[2].disabled).toBe(true);
    expect(document.activeElement).toBe(items[0]);

    act(() => {
      menu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    });
    expect(document.activeElement).toBe(items[1]);

    // Click disabled item does nothing
    act(() => items[2].click());
    expect(onSelect).not.toHaveBeenCalled();

    // Click Events fires callbacks, closes menu, restores focus
    act(() => items[1].click());
    expect(onEventsSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith("events", expect.objectContaining({ value: "events" }));
    expect(host.querySelector('[data-slot="breadcrumb-dropdown-menu"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);

    // Open and close via Escape
    act(() => trigger.click());
    expect(host.querySelector('[data-slot="breadcrumb-dropdown-menu"]')).not.toBeNull();
    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    expect(host.querySelector('[data-slot="breadcrumb-dropdown-menu"]')).toBeNull();

    // Open and close via outside pointerdown
    act(() => trigger.click());
    expect(host.querySelector('[data-slot="breadcrumb-dropdown-menu"]')).not.toBeNull();
    act(() => {
      host.querySelector('[data-testid="outside"]')!.dispatchEvent(
        new PointerEvent("pointerdown", { bubbles: true }),
      );
    });
    expect(host.querySelector('[data-slot="breadcrumb-dropdown-menu"]')).toBeNull();
  });

  it("expands omitted levels when BreadcrumbEllipsis receives items or children and dismisses on Escape / outside click", () => {
    const host = mountHost(
      <div>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#home">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbEllipsis label="Show omitted levels" items={["Explore", "Topics"]} />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>News</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <button type="button" data-testid="outside">
          Outside
        </button>
      </div>,
    );

    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="breadcrumb-ellipsis-trigger"]')!;
    expect(trigger.getAttribute("aria-label")).toBe("Show omitted levels");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    act(() => trigger.click());
    const menu = host.querySelector('[data-slot="breadcrumb-ellipsis-menu"]')!;
    expect(menu).not.toBeNull();
    expect(menu.classList.contains("border-outline-border")).toBe(true);
    expect(menu.classList.contains("rounded-lg")).toBe(true);
    expect(menu.classList.contains("min-w-32")).toBe(true);
    for (const row of menu.querySelectorAll("li")) expect(row.classList).toContain("h-(--od-option-height)");
    expect([...menu.querySelectorAll("li")].map((li) => li.textContent)).toEqual([
      "Explore",
      "Topics",
    ]);

    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    expect(host.querySelector('[data-slot="breadcrumb-ellipsis-menu"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);

    act(() => trigger.click());
    act(() => {
      host.querySelector('[data-testid="outside"]')!.dispatchEvent(
        new PointerEvent("pointerdown", { bubbles: true }),
      );
    });
    expect(host.querySelector('[data-slot="breadcrumb-ellipsis-menu"]')).toBeNull();
  });

  it("lets callers override data-slot and aria-label while preserving data-odui-component", () => {
    const host = mountHost(
      <Breadcrumb
        aria-label="Project path"
        data-slot="project-breadcrumb"
        data-odui-component="custom-breadcrumb"
      >
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage>Workspace</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );

    const nav = host.querySelector("nav")!;
    expect(nav.getAttribute("aria-label")).toBe("Project path");
    expect(nav.getAttribute("data-slot")).toBe("project-breadcrumb");
    expect(nav.getAttribute("data-odui-component")).toBe("breadcrumb");
  });

  it("fires click handler on BreadcrumbLink even when data-preview-state is forced", () => {
    let clicks = 0;
    const host = mountHost(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink
              href="#home"
              data-preview-state="hover"
              onClick={(event) => {
                event.preventDefault();
                clicks += 1;
              }}
            >
              Home
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );

    const link = host.querySelector<HTMLAnchorElement>("a")!;
    expect(link.getAttribute("data-preview-state")).toBe("hover");

    act(() => link.click());
    expect(clicks).toBe(1);
  });
});
