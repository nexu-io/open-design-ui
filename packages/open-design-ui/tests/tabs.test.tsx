import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  Tab,
  TabPanel,
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTrigger,
  type TabsOrientation,
  type TabsSize,
  type TabsVariant,
} from "../src/tabs.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const VARIANTS: TabsVariant[] = ["line", "pill", "card"];
const SIZES: TabsSize[] = ["sm", "md"];
const ORIENTATIONS: TabsOrientation[] = ["horizontal", "vertical"];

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
  it("emits only classes defined by the library stylesheet across variants, sizes and orientations", () => {
    const emitted = new Set<string>();

    for (const variant of VARIANTS) {
      for (const size of SIZES) {
        for (const orientation of ORIENTATIONS) {
          for (const withIndicator of [false, true]) {
            const host = mountHost(
              <Tabs defaultValue="a" variant={variant} size={size} orientation={orientation}>
                <TabsList>
                  <TabsTrigger value="a" icon={<svg aria-hidden="true" />}>
                    Overview
                  </TabsTrigger>
                  <TabsTrigger value="b" disabled>
                    Disabled
                  </TabsTrigger>
                  <TabsTrigger value="c">Tokens</TabsTrigger>
                  {withIndicator ? <TabsIndicator /> : null}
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

  it("keeps every interactive state paired with data-preview-state on TabsTrigger", () => {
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
      const classes = [...host.querySelector('[role="tab"]')!.classList];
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
    expect(hTrigger.classList.contains("data-[active]:border-border")).toBe(true);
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
    expect(vTrigger.classList.contains("data-[active]:border-border")).toBe(true);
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
    expect(host.querySelector('[data-testid="tab-icon"]')?.parentElement?.getAttribute("aria-hidden")).toBe("true");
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
});
