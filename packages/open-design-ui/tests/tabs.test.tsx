import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  Tab,
  TabPanel,
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTrigger,
  type TabsPosition,
  type TabsSize,
  type TabsVariant,
} from "../src/tabs.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const VARIANTS: TabsVariant[] = ["line", "text", "rounded", "capsule", "sliding", "pill", "card"];
const SIZES: TabsSize[] = ["mini", "small", "large", "sm", "md"];
const POSITIONS: TabsPosition[] = ["top", "bottom", "left", "right"];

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

describe("Tabs classes", () => {
  it("emits only classes defined by the library stylesheet across all v33 variants, sizes, positions, sticky, scrollable, editable, and draggable", () => {
    const emitted = new Set<string>();

    for (const variant of VARIANTS) {
      for (const size of SIZES) {
        const host = mountHost(
          <Tabs defaultValue="a" variant={variant} size={size}>
            <TabsList>
              <TabsTrigger value="a" icon={<svg aria-hidden="true" />}>
                Overview
              </TabsTrigger>
              <TabsTrigger value="b" disabled>
                Disabled
              </TabsTrigger>
              <TabsTrigger value="c">Tokens</TabsTrigger>
              {variant !== "sliding" ? <TabsIndicator /> : null}
            </TabsList>
            <TabsPanel value="a">Overview panel</TabsPanel>
            <TabsPanel value="b">Disabled panel</TabsPanel>
            <TabsPanel value="c">Tokens panel</TabsPanel>
          </Tabs>,
        );
        for (const el of host.querySelectorAll("*")) {
          for (const cls of el.classList) emitted.add(cls);
        }
        cleanupMounted();
      }
    }

    for (const position of POSITIONS) {
      const host = mountHost(
        <Tabs defaultValue="a" position={position} sticky scrollable editable draggable>
          <TabsList>
            <TabsTrigger value="a">Tab 1</TabsTrigger>
            <TabsTrigger value="b">Tab 2</TabsTrigger>
          </TabsList>
          <TabsPanel value="a">Panel 1</TabsPanel>
          <TabsPanel value="b">Panel 2</TabsPanel>
        </Tabs>,
      );
      for (const el of host.querySelectorAll("*")) {
        for (const cls of el.classList) emitted.add(cls);
      }
      cleanupMounted();
    }

    expect(emitted.size).toBeGreaterThan(35);
    expect(unresolved([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["bg-not-a-token", "text-step-999"])).toEqual([
      "bg-not-a-token",
      "text-step-999",
    ]);
  });

  it("keeps every interactive state paired with data-preview-state across all 7 variants and uses blue outline-ring", () => {
    const realPrefix = {
      hover: ["not-data-[disabled]:hover:", "enabled:hover:", "hover:"],
      active: ["not-data-[disabled]:active:", "enabled:active:", "active:"],
      focus: ["focus-visible:"],
    };

    for (const variant of VARIANTS) {
      const host = mountHost(
        <Tabs defaultValue="a" variant={variant}>
          <TabsList>
            <TabsTrigger value="a">Overview</TabsTrigger>
            <TabsTrigger value="b">Usage</TabsTrigger>
          </TabsList>
          <TabsPanel value="a">Overview</TabsPanel>
          <TabsPanel value="b">Usage</TabsPanel>
        </Tabs>,
      );
      const tab = host.querySelector('[role="tab"]')!;
      const classes = [...tab.classList];
      expect(tab.classList.contains("focus-visible:outline-ring"), `${variant} focus ring`).toBe(true);
      cleanupMounted();

      for (const [state, prefixes] of Object.entries(realPrefix)) {
        const previewPrefix = `data-[preview-state=${state}]:`;
        const preview = classes
          .filter((cls) => cls.startsWith(previewPrefix))
          .map((cls) => cls.slice(previewPrefix.length));
        const real = classes
          .filter((cls) => prefixes.some((prefix) => cls.startsWith(prefix)))
          .map((cls) => cls.slice(cls.lastIndexOf(":") + 1));

        expect([...preview].sort(), `${variant} ${state}`).toEqual([...real].sort());
        expect(preview.length, `${variant} ${state}`).toBeGreaterThan(0);
      }
    }
  });

  it("uses motion tokens that zero themselves under prefers-reduced-motion", () => {
    const host = mountHost(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">Overview</TabsTrigger>
          <TabsIndicator />
        </TabsList>
        <TabsPanel value="a">Overview</TabsPanel>
      </Tabs>,
    );
    const triggerClasses = [...host.querySelector('[role="tab"]')!.classList];
    const indicatorClasses = [...host.querySelector('[data-slot="tabs-indicator"]')!.classList];

    expect(triggerClasses).toContain("duration-press");
    expect(indicatorClasses).toContain("duration-hover");
    expect(compileLibraryCss(["duration-press", "duration-hover"])).toMatch(
      /\.duration-press \{[\s\S]*?prefers-reduced-motion: reduce[\s\S]*?transition-duration: 0ms/,
    );
  });

  it("preserves card active border cutout and raises card indicator above active trigger", () => {
    const horizontalHost = mountHost(
      <Tabs defaultValue="a" variant="card" orientation="horizontal">
        <TabsList>
          <TabsTrigger value="a">Card A</TabsTrigger>
          <TabsIndicator />
        </TabsList>
        <TabsPanel value="a">Panel A</TabsPanel>
      </Tabs>,
    );
    const hTrigger = horizontalHost.querySelector('[role="tab"]')!;
    const hIndicator = horizontalHost.querySelector('[data-slot="tabs-indicator"]')!;
    expect(hTrigger.classList.contains("data-[active]:border-outline-border")).toBe(true);
    expect(hTrigger.classList.contains("data-[active]:border-b-bg-0")).toBe(true);
    expect(hIndicator.classList.contains("z-20")).toBe(true);
    cleanupMounted();

    const verticalHost = mountHost(
      <Tabs defaultValue="a" variant="card" orientation="vertical">
        <TabsList>
          <TabsTrigger value="a">Card A</TabsTrigger>
          <TabsIndicator />
        </TabsList>
        <TabsPanel value="a">Panel A</TabsPanel>
      </Tabs>,
    );
    const vTrigger = verticalHost.querySelector('[role="tab"]')!;
    const vIndicator = verticalHost.querySelector('[data-slot="tabs-indicator"]')!;
    expect(vTrigger.classList.contains("data-[active]:border-outline-border")).toBe(true);
    expect(vTrigger.classList.contains("data-[active]:border-r-bg-0")).toBe(true);
    expect(vIndicator.classList.contains("z-20")).toBe(true);
  });
});

describe("Tabs behaviour and accessibility", () => {
  it("exposes data-odui-component and data-slot and lets callers override data-slot", () => {
    const host = mountHost(
      <>
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">One</TabsTrigger>
          </TabsList>
          <TabsPanel value="a">Panel</TabsPanel>
        </Tabs>
        <Tabs defaultValue="a" data-slot="custom-tabs" data-odui-component="wrong-name">
          <TabsList>
            <TabsTrigger value="a">Two</TabsTrigger>
          </TabsList>
          <TabsPanel value="a">Panel</TabsPanel>
        </Tabs>
      </>,
    );

    const roots = host.querySelectorAll('[data-odui-component="tabs"]');
    expect(roots).toHaveLength(2);
    expect(roots[0].getAttribute("data-slot")).toBe("tabs");
    expect(roots[1].getAttribute("data-slot")).toBe("custom-tabs");
    expect(roots[1].getAttribute("data-odui-component")).toBe("tabs");
  });

  it("auto-renders sliding pill TabsIndicator for variant='sliding' with spring curve and shadow", () => {
    const host = mountHost(
      <Tabs defaultValue="a" variant="sliding">
        <TabsList>
          <TabsTrigger value="a">Overview</TabsTrigger>
          <TabsTrigger value="b">Activity</TabsTrigger>
        </TabsList>
        <TabsPanel value="a">Overview</TabsPanel>
        <TabsPanel value="b">Activity</TabsPanel>
      </Tabs>,
    );

    const list = host.querySelector('[data-slot="tabs-list"]')!;
    const indicator = host.querySelector('[data-slot="tabs-indicator"]')!;
    expect(list.classList.contains("rounded-full")).toBe(true);
    expect(list.classList.contains("bg-hover")).toBe(true);
    expect(indicator).not.toBeNull();
    expect(indicator.classList.contains("bg-bg-0")).toBe(true);
    expect(indicator.classList.contains("shadow-(--od-shadow-xs)")).toBe(true);
    expect(indicator.classList.contains("rounded-full")).toBe(true);
    expect(indicator.classList.contains("ease-out-quint")).toBe(true);
  });

  it("supports v33 text, rounded, capsule variants and mini/small/large sizes", () => {
    const host = mountHost(
      <>
        <Tabs defaultValue="a" variant="text" size="mini">
          <TabsList>
            <TabsTrigger value="a">Mini text</TabsTrigger>
          </TabsList>
          <TabsPanel value="a">A</TabsPanel>
        </Tabs>
        <Tabs defaultValue="a" variant="rounded" size="small">
          <TabsList>
            <TabsTrigger value="a">Small rounded</TabsTrigger>
          </TabsList>
          <TabsPanel value="a">A</TabsPanel>
        </Tabs>
        <Tabs defaultValue="a" variant="capsule" size="large">
          <TabsList>
            <TabsTrigger value="a">Large capsule</TabsTrigger>
          </TabsList>
          <TabsPanel value="a">A</TabsPanel>
        </Tabs>
      </>,
    );

    const triggers = host.querySelectorAll('[data-slot="tabs-trigger"]');
    expect(triggers[0].classList.contains("text-step-12")).toBe(true);
    expect(triggers[1].classList.contains("text-step-14")).toBe(true);
    expect(triggers[1].classList.contains("data-[active]:bg-(--od-tab-selected-fill)")).toBe(true);
    expect(triggers[2].classList.contains("text-step-16")).toBe(true);
    expect(triggers[2].classList.contains("data-[active]:bg-bg-0")).toBe(true);
    const capsule = triggers[2].closest('[role="tablist"]')!;
    expect(capsule.classList.contains("w-fit")).toBe(true);
    expect(capsule.classList.contains("max-w-full")).toBe(true);
  });

  it("maps position='top'|'bottom'|'left'|'right' to flex direction, orientation, and sticky header", () => {
    const expectedLayout: Record<TabsPosition, { flex: string; ariaOrientation: string | null }> = {
      top: { flex: "flex-col", ariaOrientation: null },
      bottom: { flex: "flex-col-reverse", ariaOrientation: null },
      left: { flex: "flex-row", ariaOrientation: "vertical" },
      right: { flex: "flex-row-reverse", ariaOrientation: "vertical" },
    };

    for (const position of POSITIONS) {
      const host = mountHost(
        <Tabs defaultValue="a" position={position} sticky>
          <TabsList>
            <TabsTrigger value="a">Tab 1</TabsTrigger>
            <TabsTrigger value="b">Tab 2</TabsTrigger>
          </TabsList>
          <TabsPanel value="a">Panel 1</TabsPanel>
          <TabsPanel value="b">Panel 2</TabsPanel>
        </Tabs>,
      );

      const root = host.querySelector('[data-odui-component="tabs"]')!;
      const list = host.querySelector('[role="tablist"]')!;
      expect(root.getAttribute("data-position")).toBe(position);
      expect(root.classList.contains(expectedLayout[position].flex)).toBe(true);
      expect(list.getAttribute("aria-orientation")).toBe(expectedLayout[position].ariaOrientation);
      expect(list.classList.contains("sticky")).toBe(true);
      expect(list.classList.contains("top-0")).toBe(true);
      expect(list.classList.contains("z-20")).toBe(true);
      expect(list.classList.contains("bg-bg-0")).toBe(true);
      cleanupMounted();
    }
  });

  it("renders scrollable arrow buttons, edge fade masks, and scrolls on click", () => {
    const host = mountHost(
      <Tabs defaultValue="tab-1">
        <TabsList scrollable aria-label="Scrollable tabs">
          {Array.from({ length: 12 }, (_, idx) => (
            <TabsTrigger key={idx} value={`tab-${idx + 1}`}>
              Tab {idx + 1}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsPanel value="tab-1">Panel 1</TabsPanel>
      </Tabs>,
    );

    const header = host.querySelector('[data-slot="tabs-header"]')!;
    const prevBtn = header.querySelector<HTMLButtonElement>('[data-slot="tabs-scroll-prev"]')!;
    const nextBtn = header.querySelector<HTMLButtonElement>('[data-slot="tabs-scroll-next"]')!;
    const list = header.querySelector<HTMLDivElement>('[data-slot="tabs-list"]')!;
    const fadeStart = header.querySelector('[data-slot="tabs-fade-start"]')!;
    const fadeEnd = header.querySelector('[data-slot="tabs-fade-end"]')!;

    expect(prevBtn.classList.contains("size-7")).toBe(true);
    expect(prevBtn.classList.contains("rounded-full")).toBe(true);
    expect(nextBtn.classList.contains("size-7")).toBe(true);
    expect(prevBtn.disabled).toBe(true);
    expect(nextBtn.disabled).toBe(true);
    expect(fadeStart).not.toBeNull();
    expect(fadeEnd).not.toBeNull();

    Object.defineProperty(list, "scrollWidth", { configurable: true, value: 600 });
    Object.defineProperty(list, "clientWidth", { configurable: true, value: 200 });
    Object.defineProperty(list, "scrollLeft", { configurable: true, writable: true, value: 100 });
    act(() => {
      list.dispatchEvent(new Event("scroll"));
    });
    expect(prevBtn.disabled).toBe(false);
    expect(nextBtn.disabled).toBe(false);

    const scrollBySpy = vi.fn();
    list.scrollBy = scrollBySpy;
    act(() => nextBtn.click());
    expect(scrollBySpy).toHaveBeenCalledWith(expect.objectContaining({ left: 200 }));
    act(() => prevBtn.click());
    expect(scrollBySpy).toHaveBeenCalledWith(expect.objectContaining({ left: -200 }));
  });

  it("supports editable add/remove buttons without triggering tab selection on close", () => {
    const onAdd = vi.fn();
    const onRemove = vi.fn();
    const onValueChange = vi.fn();
    const host = mountHost(
      <Tabs
        defaultValue="t1"
        variant="rounded"
        editable
        onAdd={onAdd}
        onRemove={onRemove}
        addLabel="New tab"
        onValueChange={onValueChange}
      >
        <TabsList>
          <TabsTrigger value="t1">Tab 1</TabsTrigger>
          <TabsTrigger value="t2">Tab 2</TabsTrigger>
        </TabsList>
        <TabsPanel value="t1">Content 1</TabsPanel>
        <TabsPanel value="t2">Content 2</TabsPanel>
      </Tabs>,
    );

    const addBtn = host.querySelector<HTMLButtonElement>('[data-slot="tabs-add"]')!;
    expect(addBtn.getAttribute("aria-label")).toBe("New tab");
    expect(addBtn.classList.contains("size-7")).toBe(true);
    expect(addBtn.classList.contains("rounded-full")).toBe(true);

    act(() => addBtn.click());
    expect(onAdd).toHaveBeenCalledTimes(1);

    const removeButtons = host.querySelectorAll<HTMLButtonElement>('[data-slot="tabs-remove"]');
    expect(removeButtons).toHaveLength(2);
    expect(removeButtons[1].classList.contains("size-5")).toBe(true);

    act(() => removeButtons[1].click());
    expect(onRemove).toHaveBeenCalledWith("t2");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("supports draggable reordering via Alt+Arrow keys and pointer drag", () => {
    const onReorder = vi.fn();
    const host = mountHost(
      <Tabs defaultValue="t1">
        <TabsList draggable onReorder={onReorder}>
          <TabsTrigger value="t1">Tab 1</TabsTrigger>
          <TabsTrigger value="t2">Tab 2</TabsTrigger>
          <TabsTrigger value="t3">Tab 3</TabsTrigger>
        </TabsList>
        <TabsPanel value="t1">1</TabsPanel>
        <TabsPanel value="t2">2</TabsPanel>
        <TabsPanel value="t3">3</TabsPanel>
      </Tabs>,
    );

    const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    const items = host.querySelectorAll<HTMLElement>('[data-slot="tabs-item"]');
    expect(items).toHaveLength(3);

    // Keyboard Alt+ArrowRight moves index 0 -> 1
    act(() => {
      tabs[0].focus();
      tabs[0].dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", altKey: true, bubbles: true }),
      );
    });
    expect(onReorder).toHaveBeenLastCalledWith(0, 1);

    // Keyboard Alt+ArrowLeft moves index 2 -> 1
    act(() => {
      tabs[2].focus();
      tabs[2].dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowLeft", altKey: true, bubbles: true }),
      );
    });
    expect(onReorder).toHaveBeenLastCalledWith(2, 1);

    // Pointer drag moves index 0 -> 2
    items.forEach((item, index) => {
      item.getBoundingClientRect = () =>
        ({
          left: index * 100,
          right: (index + 1) * 100,
          top: 0,
          bottom: 32,
          width: 100,
          height: 32,
          x: index * 100,
          y: 0,
          toJSON: () => ({}),
        }) as DOMRect;
    });

    const list = host.querySelector<HTMLDivElement>('[data-slot="tabs-list"]')!;
    act(() => {
      tabs[0].dispatchEvent(
        new PointerEvent("pointerdown", {
          pointerId: 1,
          button: 0,
          isPrimary: true,
          clientX: 50,
          bubbles: true,
        }),
      );
      list.dispatchEvent(
        new PointerEvent("pointermove", {
          pointerId: 1,
          clientX: 240,
          bubbles: true,
        }),
      );
    });
    expect(items[0].hasAttribute("data-moving")).toBe(true);
    expect(list.hasAttribute("data-sorting")).toBe(true);

    act(() => {
      list.dispatchEvent(
        new PointerEvent("pointerup", {
          pointerId: 1,
          clientX: 240,
          bubbles: true,
        }),
      );
    });
    expect(items[0].hasAttribute("data-moving")).toBe(false);
    expect(list.hasAttribute("data-sorting")).toBe(false);
    expect(onReorder).toHaveBeenLastCalledWith(0, 2);
  });

  it("propagates variant and size from Tabs and lets TabsList override them", () => {
    const host = mountHost(
      <Tabs defaultValue="a" variant="pill" size="sm">
        <TabsList>
          <TabsTrigger value="a">Overview</TabsTrigger>
          <TabsIndicator />
        </TabsList>
        <TabsList variant="card" size="md">
          <TabsTrigger value="a">Card Tab</TabsTrigger>
        </TabsList>
        <TabsPanel value="a">Content</TabsPanel>
      </Tabs>,
    );

    const triggers = host.querySelectorAll('[data-slot="tabs-trigger"]');
    const indicator = host.querySelector('[data-slot="tabs-indicator"]')!;
    expect(triggers[0].getAttribute("data-variant")).toBe("pill");
    expect(triggers[0].getAttribute("data-size")).toBe("sm");
    expect(indicator.getAttribute("data-variant")).toBe("pill");
    expect(triggers[1].getAttribute("data-variant")).toBe("card");
    expect(triggers[1].getAttribute("data-size")).toBe("md");
  });

  it("switches panels on click, blocks disabled tabs, and supports Tab/TabPanel aliases", async () => {
    const changes: string[] = [];
    const host = mountHost(
      <Tabs defaultValue="overview" onValueChange={(value) => changes.push(String(value))}>
        <TabsList aria-label="Sections">
          <Tab value="overview" icon={<svg data-testid="tab-icon" />}>
            Overview
          </Tab>
          <Tab value="disabled" disabled>
            Disabled
          </Tab>
          <Tab value="tokens">Tokens</Tab>
        </TabsList>
        <TabPanel value="overview">Overview body</TabPanel>
        <TabPanel value="disabled">Disabled body</TabPanel>
        <TabPanel value="tokens">Tokens body</TabPanel>
      </Tabs>,
    );

    const list = host.querySelector('[role="tablist"]')!;
    const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    const activePanel = () => host.querySelector('[role="tabpanel"]:not([inert])');
    expect(list.getAttribute("aria-label")).toBe("Sections");
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
    expect(tabs[1].getAttribute("aria-disabled")).toBe("true");
    expect(
      host.querySelector('[data-testid="tab-icon"]')?.parentElement?.getAttribute("aria-hidden"),
    ).toBe("true");
    expect(activePanel()?.textContent).toBe("Overview body");

    await act(async () => {
      tabs[1].click();
      await Promise.resolve();
    });
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
    expect(tabs[1].getAttribute("aria-selected")).toBe("false");
    expect(changes).toEqual([]);

    await act(async () => {
      tabs[2].click();
      await Promise.resolve();
    });
    expect(tabs[2].getAttribute("aria-selected")).toBe("true");
    expect(activePanel()?.textContent).toBe("Tokens body");
    expect(changes).toEqual(["tokens"]);
  });

  it("supports keyboard navigation across horizontal and vertical orientations", async () => {
    const host = mountHost(
      <Tabs defaultValue="first" orientation="vertical">
        <TabsList activateOnFocus>
          <TabsTrigger value="first">First</TabsTrigger>
          <TabsTrigger value="second">Second</TabsTrigger>
          <TabsTrigger value="third">Third</TabsTrigger>
        </TabsList>
        <TabsPanel value="first">First panel</TabsPanel>
        <TabsPanel value="second">Second panel</TabsPanel>
        <TabsPanel value="third">Third panel</TabsPanel>
      </Tabs>,
    );

    const list = host.querySelector('[role="tablist"]')!;
    const tabs = host.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    expect(list.getAttribute("aria-orientation")).toBe("vertical");

    await act(async () => {
      tabs[0].focus();
      tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
      await Promise.resolve();
    });
    expect(document.activeElement).toBe(tabs[1]);
    expect(tabs[1].getAttribute("aria-selected")).toBe("true");
    expect(host.querySelector('[role="tabpanel"]:not([inert])')?.textContent).toBe("Second panel");

    cleanupMounted();

    const horizontalHost = mountHost(
      <Tabs defaultValue="a" orientation="horizontal">
        <TabsList activateOnFocus>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
        <TabsPanel value="a">Panel A</TabsPanel>
        <TabsPanel value="b">Panel B</TabsPanel>
      </Tabs>,
    );
    const hTabs = horizontalHost.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    await act(async () => {
      hTabs[0].focus();
      hTabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      await Promise.resolve();
    });
    expect(document.activeElement).toBe(hTabs[1]);
    expect(hTabs[1].getAttribute("aria-selected")).toBe("true");
  });

  it("still activates a tab while data-preview-state is forced", async () => {
    const host = mountHost(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b" data-preview-state="hover">
            B
          </TabsTrigger>
        </TabsList>
        <TabsPanel value="a">Panel A</TabsPanel>
        <TabsPanel value="b">Panel B</TabsPanel>
      </Tabs>,
    );

    const tabB = host.querySelectorAll<HTMLButtonElement>('[role="tab"]')[1];
    expect(tabB.getAttribute("data-preview-state")).toBe("hover");

    await act(async () => {
      tabB.click();
      await Promise.resolve();
    });
    expect(tabB.getAttribute("aria-selected")).toBe("true");
  });

  it("avoids double-pill indicator on editable sliding tabs and keeps scrollable line indicator unclipped", () => {
    const editableHost = mountHost(
      <Tabs defaultValue="a" variant="sliding" editable>
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
        <TabsPanel value="a">Panel A</TabsPanel>
      </Tabs>,
    );
    expect(editableHost.querySelector('[data-slot="tabs-indicator"]')).toBeNull();
    expect(editableHost.querySelector('[data-slot="tabs-item"]')?.getAttribute("role")).toBe(
      "presentation",
    );
    cleanupMounted();

    const scrollableHost = mountHost(
      <Tabs defaultValue="a" variant="line">
        <TabsList scrollable>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
          <TabsIndicator />
        </TabsList>
        <TabsPanel value="a">Panel A</TabsPanel>
      </Tabs>,
    );
    const indicator = scrollableHost.querySelector('[data-slot="tabs-indicator"]')!;
    expect(indicator.classList.contains("bottom-0")).toBe(true);
    expect(indicator.classList.contains("-bottom-px")).toBe(false);
  });
});
