import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, createRef } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  DarkMode,
  resolveThemeMode,
  type DarkModeSize,
  type ThemeMode,
} from "../src/dark-mode.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const SIZES: DarkModeSize[] = ["sm", "md"];

afterEach(() => {
  cleanupMounted();
  delete document.documentElement.dataset.theme;
  document.documentElement.style.colorScheme = "";
  window.localStorage.clear();
  vi.restoreAllMocks();
});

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

describe("resolveThemeMode", () => {
  it("resolves explicit and system modes deterministically", () => {
    expect(resolveThemeMode("light", true)).toBe("light");
    expect(resolveThemeMode("light", false)).toBe("light");
    expect(resolveThemeMode("dark", true)).toBe("dark");
    expect(resolveThemeMode("dark", false)).toBe("dark");
    expect(resolveThemeMode("system", true)).toBe("dark");
    expect(resolveThemeMode("system", false)).toBe("light");
  });
});

describe("DarkMode classes", () => {
  it("emits only classes defined by the library stylesheet across sizes, label modes and states", () => {
    const emitted = new Set<string>();

    for (const size of SIZES) {
      for (const showLabels of [false, true]) {
        for (const disabled of [false, true]) {
          const host = mountHost(
            <DarkMode size={size} showLabels={showLabels} disabled={disabled} defaultValue="light" />,
          );
          for (const el of host.querySelectorAll("*")) {
            for (const cls of el.classList) emitted.add(cls);
          }
          cleanupMounted();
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

  it("keeps every interactive state paired with data-preview-state on option buttons", () => {
    const realPrefix = {
      hover: ["not-data-[disabled]:hover:", "enabled:hover:", "hover:"],
      active: ["not-data-[disabled]:active:", "enabled:active:", "active:"],
      focus: ["focus-visible:"],
    };

    for (const size of SIZES) {
      for (const showLabels of [false, true]) {
        const host = mountHost(<DarkMode size={size} showLabels={showLabels} />);
        const buttons = host.querySelectorAll<HTMLButtonElement>('[data-slot="dark-mode-option"]');
        expect(buttons).toHaveLength(3);

        for (const btn of buttons) {
          const classes = [...btn.classList];
          for (const [state, prefixes] of Object.entries(realPrefix)) {
            const previewPrefix = `data-[preview-state=${state}]:`;
            const preview = classes
              .filter((cls) => cls.startsWith(previewPrefix))
              .map((cls) => cls.slice(previewPrefix.length));
            const real = classes
              .filter((cls) => prefixes.some((prefix) => cls.startsWith(prefix)))
              .map((cls) => cls.slice(cls.lastIndexOf(":") + 1));

            expect([...preview].sort(), `${size} showLabels=${showLabels} ${state}`).toEqual(
              [...real].sort(),
            );
            expect(preview.length, `${size} showLabels=${showLabels} ${state}`).toBeGreaterThan(0);
          }
        }
        cleanupMounted();
      }
    }
  });

  it("uses motion tokens that zero themselves under prefers-reduced-motion", () => {
    const host = mountHost(<DarkMode />);
    const btn = host.querySelector('[data-slot="dark-mode-option"]')!;
    const indicator = host.querySelector('[data-slot="dark-mode-indicator"]')!;
    expect([...btn.classList]).toContain("duration-press");
    expect([...btn.classList]).toContain("focus-visible:outline-ring");
    expect([...indicator.classList]).toContain("duration-hover");
    expect([...indicator.classList]).toContain("ease-standard");
    expect(compileLibraryCss(["duration-press", "duration-hover"])).toMatch(
      /\.duration-hover \{[\s\S]*?prefers-reduced-motion: reduce[\s\S]*?transition-duration: 0ms/,
    );
  });

  it("renders v33 theme-control sizing and animates sliding indicator across modes", () => {
    const host = mountHost(<DarkMode defaultValue="system" />);
    const root = host.querySelector<HTMLElement>('[data-slot="dark-mode"]')!;
    const indicator = host.querySelector<HTMLElement>('[data-slot="dark-mode-indicator"]')!;
    const radios = host.querySelectorAll<HTMLButtonElement>('[data-slot="dark-mode-option"]');

    expect(root.classList.contains("p-1")).toBe(true);
    expect(root.classList.contains("gap-0.5")).toBe(true);
    expect(radios[0].classList.contains("w-8")).toBe(true);
    expect(radios[0].classList.contains("h-7")).toBe(true);
    expect(radios[0].classList.contains("text-text-0")).toBe(true);
    expect(radios[1].classList.contains("text-text-muted")).toBe(true);

    expect(indicator.classList.contains("bg-bg-0")).toBe(true);
    expect(indicator.classList.contains("shadow-(--od-shadow-xs)")).toBe(true);
    expect(indicator.style.transform).toBe("translateX(0px)");

    act(() => radios[1].click());
    expect(indicator.style.transform).toBe("translateX(34px)");

    act(() => radios[2].click());
    expect(indicator.style.transform).toBe("translateX(68px)");
  });
});

describe("DarkMode behaviour and accessibility", () => {
  it("exposes data-odui-component only on root and allows overriding data-slot", () => {
    const ref = createRef<HTMLDivElement>();
    const host = mountHost(
      <>
        <DarkMode ref={ref} />
        <DarkMode data-slot="theme-switch" data-odui-component="wrong" />
      </>,
    );

    const roots = host.querySelectorAll("[data-odui-component]");
    expect(roots).toHaveLength(2);
    expect(ref.current).toBe(roots[0]);
    expect(roots[0].getAttribute("data-odui-component")).toBe("dark-mode");
    expect(roots[0].getAttribute("data-slot")).toBe("dark-mode");
    expect(roots[1].getAttribute("data-odui-component")).toBe("dark-mode");
    expect(roots[1].getAttribute("data-slot")).toBe("theme-switch");
  });

  it("switches modes via click and keyboard, supports 2-way options, custom labels/icons, and disabled", () => {
    const onChange = vi.fn();
    const host = mountHost(
      <DarkMode
        defaultValue="system"
        onValueChange={onChange}
        labels={{ system: "Auto", light: "Day", dark: "Night" }}
        icons={{ dark: <span data-testid="custom-moon">M</span> }}
      />,
    );

    const group = host.querySelector('[role="radiogroup"]')!;
    const radios = host.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    expect(group.getAttribute("aria-label")).toBe("Theme mode");
    expect(radios).toHaveLength(3);
    expect(radios[0].getAttribute("aria-checked")).toBe("true");
    expect(radios[0].tabIndex).toBe(0);
    expect(radios[1].tabIndex).toBe(-1);
    expect(radios[0].getAttribute("aria-label")).toBe("Auto");
    expect(host.querySelector('[data-testid="custom-moon"]')?.textContent).toBe("M");

    // Click dark
    act(() => radios[2].click());
    expect(onChange).toHaveBeenCalledWith("dark", "dark");
    expect(radios[2].getAttribute("aria-checked")).toBe("true");
    expect(radios[2].tabIndex).toBe(0);
    expect(radios[0].tabIndex).toBe(-1);

    // Keyboard navigation wraps from dark -> system via ArrowRight
    act(() => {
      radios[2].focus();
      radios[2].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    expect(document.activeElement).toBe(radios[0]);
    expect(radios[0].getAttribute("aria-checked")).toBe("true");

    // End selects last option (dark)
    act(() => {
      radios[0].dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    });
    expect(document.activeElement).toBe(radios[2]);
    expect(radios[2].getAttribute("aria-checked")).toBe("true");

    // ArrowLeft moves to light
    act(() => {
      radios[2].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    });
    expect(document.activeElement).toBe(radios[1]);
    expect(radios[1].getAttribute("aria-checked")).toBe("true");

    // Home moves to first option (system)
    act(() => {
      radios[1].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    });
    expect(document.activeElement).toBe(radios[0]);
    expect(radios[0].getAttribute("aria-checked")).toBe("true");

    cleanupMounted();

    // 2-way toggle + disabled
    const blocked = vi.fn();
    const twoWayHost = mountHost(
      <DarkMode options={["light", "dark"]} showLabels disabled onValueChange={blocked} />,
    );
    const twoWayRadios = twoWayHost.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    expect(twoWayRadios).toHaveLength(2);
    expect(twoWayRadios[0].textContent).toBe("Light");
    expect(twoWayRadios[1].textContent).toBe("Dark");
    expect(twoWayRadios[0].getAttribute("aria-checked")).toBe("true");

    act(() => twoWayRadios[1].click());
    expect(blocked).not.toHaveBeenCalled();
  });

  it("does not mutate documentElement when target defaults to none", () => {
    const host = mountHost(<DarkMode defaultValue="dark" />);
    const lightBtn = host.querySelector<HTMLButtonElement>('[data-mode="light"]')!;
    act(() => lightBtn.click());

    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(document.documentElement.style.colorScheme).toBe("");
  });

  it("syncs documentElement, responds to prefers-color-scheme changes, and hydrates/persists storageKey when target='document'", () => {
    let matches = false;
    const listeners = new Set<(event: MediaQueryListEvent) => void>();

    vi.spyOn(window, "matchMedia").mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: (_type: string, cb: EventListenerOrEventListenerObject) => {
        if (typeof cb === "function") listeners.add(cb as (event: MediaQueryListEvent) => void);
      },
      removeEventListener: (_type: string, cb: EventListenerOrEventListenerObject) => {
        if (typeof cb === "function") listeners.delete(cb as (event: MediaQueryListEvent) => void);
      },
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => true,
    }));

    // Pre-populate storageKey to verify mount hydration does not clobber stored mode
    window.localStorage.setItem("od-test-theme", "dark");

    const host = mountHost(
      <DarkMode target="document" storageKey="od-test-theme" defaultValue="light" />,
    );

    const root = host.querySelector('[data-odui-component="dark-mode"]')!;
    expect(root.getAttribute("data-value")).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
    expect(window.localStorage.getItem("od-test-theme")).toBe("dark");

    // Switch to system mode
    const systemBtn = host.querySelector<HTMLButtonElement>('[data-mode="system"]')!;
    act(() => systemBtn.click());
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(window.localStorage.getItem("od-test-theme")).toBe("system");

    // Simulate OS switching to dark mode
    act(() => {
      matches = true;
      for (const listener of listeners) {
        listener({ matches: true, media: "(prefers-color-scheme: dark)" } as MediaQueryListEvent);
      }
    });
    expect(root.getAttribute("data-resolved-theme")).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
  });

  it("still activates options when data-preview-state is forced and supports controlled mode", () => {
    const changes: Array<[ThemeMode, string]> = [];
    const host = mountHost(
      <DarkMode
        value="light"
        data-preview-state="hover"
        onValueChange={(mode, resolved) => changes.push([mode, resolved])}
      />,
    );

    const darkBtn = host.querySelector<HTMLButtonElement>('[data-mode="dark"]')!;
    expect(darkBtn.getAttribute("data-preview-state")).toBe("hover");

    act(() => darkBtn.click());
    expect(changes).toEqual([["dark", "dark"]]);
  });

  it("never flashes light theme on mount when OS prefers dark, uses token shadow, and omits preview-state when disabled", () => {
    const writes: string[] = [];
    const origSetAttr = document.documentElement.setAttribute.bind(document.documentElement);
    vi.spyOn(document.documentElement, "setAttribute").mockImplementation((name, value) => {
      if (name === "data-theme") writes.push(value);
      origSetAttr(name, value);
    });
    vi.spyOn(window, "matchMedia").mockImplementation((query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => true,
    }));

    document.documentElement.dataset.theme = "dark";
    writes.length = 0;

    const host = mountHost(<DarkMode target="document" defaultValue="system" />);
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(writes).not.toContain("light");
    const indicator = host.querySelector('[data-slot="dark-mode-indicator"]')!;
    expect(indicator.classList.contains("shadow-(--od-shadow-xs)")).toBe(true);
    cleanupMounted();

    const disabledHost = mountHost(<DarkMode disabled data-preview-state="active" />);
    for (const btn of disabledHost.querySelectorAll('[data-slot="dark-mode-option"]')) {
      expect(btn.getAttribute("data-preview-state")).toBeNull();
    }
  });
});
