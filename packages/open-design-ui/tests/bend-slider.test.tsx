import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React, { act, createRef } from "react";
import { renderToString } from "react-dom/server";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { BendSlider } from "../src/bend-slider.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(() => {
  cleanupMounted();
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

function stubRect(el: Element, width = 600) {
  Object.defineProperty(el, "getBoundingClientRect", {
    configurable: true,
    value: () => ({
      left: 0,
      top: 0,
      right: width,
      bottom: 220,
      width,
      height: 220,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }),
  });
}

describe("BendSlider classes and invariants", () => {
  it("emits only classes defined by the library stylesheet with zero undefined CSS vars", () => {
    const emitted = new Set<string>();
    for (const disabled of [false, true]) {
      for (const state of [undefined, "hover", "active", "focus"] as const) {
        const host = mountHost(
          <BendSlider label="Seat count" disabled={disabled} data-preview-state={state} />,
        );
        for (const cls of collectClasses(host)) emitted.add(cls);
        cleanupMounted();
      }
    }

    expect(emitted.size).toBeGreaterThan(20);
    expect(unresolved([...emitted])).toEqual([]);
    expect(undefinedCssVars([...emitted])).toEqual([]);
  });

  it("contains zero raw color literals and zero icon imports in source", () => {
    const source = readFileSync(path.join(SRC_DIR, "bend-slider.tsx"), "utf8");
    expect(source).not.toMatch(/#[\da-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
    expect(source).not.toMatch(/from\s+["']\.\/icons/);
  });

  it("keeps every interactive state paired 1:1 with data-preview-state on the thumb", () => {
    const host = mountHost(<BendSlider label="Seats" />);
    const thumb = host.querySelector('[data-slot="bend-slider-thumb"]')!;
    const classes = [...thumb.classList];
    const realPrefix = {
      hover: ["enabled:hover:", "hover:"],
      active: ["enabled:active:", "active:"],
      focus: ["focus-visible:"],
    };

    for (const [state, prefixes] of Object.entries(realPrefix)) {
      const previewPrefix = `data-[preview-state=${state}]:`;
      const preview = classes
        .filter((cls) => cls.startsWith(previewPrefix))
        .map((cls) => cls.slice(previewPrefix.length));
      const real = classes
        .filter((cls) => prefixes.some((prefix) => cls.startsWith(prefix)))
        .map((cls) => {
          const matched = prefixes.find((prefix) => cls.startsWith(prefix))!;
          return cls.slice(matched.length);
        });

      expect([...preview].sort(), `thumb ${state}`).toEqual([...real].sort());
      expect(preview.length, `thumb ${state}`).toBeGreaterThan(0);
    }

    expect(thumb.classList.contains("focus-visible:outline-ring")).toBe(true);
    expect(thumb.classList.contains("bg-(--od-action)")).toBe(true);
    expect(thumb.classList.contains("text-(--od-on-action)")).toBe(true);
  });
});

describe("BendSlider behaviour, SVG geometry, keyboard, pointer, and SSR", () => {
  it("renders v33 61-tick ruler, 7 major labels, serif readout, ref, and data-odui-component", () => {
    const ref = createRef<HTMLDivElement>();
    const host = mountHost(
      <BendSlider ref={ref} label="Seats" data-slot="seat-slider" data-odui-component="spoofed" />,
    );

    const root = host.querySelector('[data-odui-component="bend-slider"]')!;
    const thumb = host.querySelector<HTMLButtonElement>('[role="slider"]')!;
    const ticks = host.querySelectorAll('[data-slot="bend-slider-ticks"] > g');
    const labels = [...host.querySelectorAll('[data-slot="bend-slider-ticks"] text')].map(
      (node) => node.textContent,
    );
    const valueEl = host.querySelector('[data-slot="bend-slider-value"]')!;
    const unitEl = host.querySelector('[data-slot="bend-slider-unit"]')!;
    const pathEl = host.querySelector('[data-slot="bend-slider-line"]')!;

    expect(ref.current).toBe(root);
    expect(root.getAttribute("data-slot")).toBe("seat-slider");
    expect(root.getAttribute("data-odui-component")).toBe("bend-slider");
    expect(host.querySelectorAll("[data-odui-component]")).toHaveLength(1);

    expect(ticks).toHaveLength(61);
    expect(labels).toEqual(["0", "10", "20", "30", "40", "50", "60"]);
    expect(pathEl.getAttribute("d")).toMatch(/^M28\.00,92\.00/);
    expect(valueEl.textContent).toBe("44");
    expect(valueEl.classList.contains("font-serif")).toBe(true);
    expect(valueEl.classList.contains("font-display")).toBe(false);
    expect(unitEl.textContent).toBe("seats");

    expect(thumb.getAttribute("aria-label")).toBe("Seats");
    expect(thumb.getAttribute("aria-valuemin")).toBe("0");
    expect(thumb.getAttribute("aria-valuemax")).toBe("60");
    expect(thumb.getAttribute("aria-valuenow")).toBe("44");
    expect(thumb.getAttribute("aria-valuetext")).toBe("44 seats");
  });

  it("handles keyboard Arrow, PageUp/PageDown, Home/End, and emits change + commit", () => {
    const changes: number[] = [];
    const commits: number[] = [];

    const host = mountHost(
      <BendSlider
        label="Seats"
        defaultValue={30}
        min={0}
        max={60}
        step={2}
        onValueChange={(v) => changes.push(v)}
        onValueCommit={(v) => commits.push(v)}
      />,
    );

    const thumb = host.querySelector<HTMLButtonElement>('[role="slider"]')!;
    const fireKey = (key: string) => {
      act(() => {
        thumb.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
      });
    };

    fireKey("ArrowRight");
    expect(thumb.getAttribute("aria-valuenow")).toBe("32");

    fireKey("ArrowUp");
    expect(thumb.getAttribute("aria-valuenow")).toBe("34");

    fireKey("ArrowLeft");
    expect(thumb.getAttribute("aria-valuenow")).toBe("32");

    fireKey("PageUp");
    expect(thumb.getAttribute("aria-valuenow")).toBe("52");

    fireKey("End");
    expect(thumb.getAttribute("aria-valuenow")).toBe("60");

    fireKey("PageDown");
    expect(thumb.getAttribute("aria-valuenow")).toBe("40");

    fireKey("Home");
    expect(thumb.getAttribute("aria-valuenow")).toBe("0");

    expect(changes).toEqual([32, 34, 32, 52, 60, 40, 0]);
    expect(commits).toEqual([32, 34, 32, 52, 60, 40, 0]);
  });

  it("supports pointer drag, lifts curve under prefers-reduced-motion, and commits on pointerup", () => {
    vi.spyOn(window, "matchMedia").mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => true,
    }));

    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();

    const host = mountHost(
      <BendSlider
        label="Seats"
        defaultValue={30}
        min={0}
        max={60}
        step={1}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
    );

    const root = host.querySelector<HTMLElement>('[data-odui-component="bend-slider"]')!;
    const pathEl = host.querySelector('[data-slot="bend-slider-line"]')!;
    stubRect(root, 600);

    // Center of 600px width with 28px padding on both sides -> x = 300 is value 30.
    // Drag to x = 28 + 544 * (45/60) = 436 -> value 45.
    act(() => {
      root.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0, clientX: 300 }));
    });
    expect(root.getAttribute("data-active")).toBe("true");
    // Curve bends upward (< 92) under reduced motion immediately
    expect(pathEl.getAttribute("d")).not.toBe(
      pathEl.getAttribute("d")?.replace(/,6[0-9]\.\d+/, ",92.00"),
    );

    act(() => {
      window.dispatchEvent(new MouseEvent("pointermove", { clientX: 436 }));
    });
    expect(onValueChange).toHaveBeenLastCalledWith(45);
    expect(onValueCommit).not.toHaveBeenCalled();

    act(() => {
      window.dispatchEvent(new MouseEvent("pointerup", { clientX: 436 }));
    });
    expect(onValueCommit).toHaveBeenCalledTimes(1);
    expect(onValueCommit).toHaveBeenCalledWith(45);
  });

  it("supports controlled mode, blocks interaction when disabled, and renders cleanly on SSR", () => {
    const onChange = vi.fn();
    const host = mountHost(
      <>
        <BendSlider label="Controlled" value={20} onValueChange={onChange} />
        <BendSlider label="Disabled" defaultValue={10} disabled onValueChange={onChange} />
      </>,
    );

    const [controlledThumb, disabledThumb] = host.querySelectorAll<HTMLButtonElement>('[role="slider"]');
    act(() => {
      controlledThumb.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    expect(onChange).toHaveBeenCalledWith(21);
    expect(controlledThumb.getAttribute("aria-valuenow")).toBe("20");

    onChange.mockClear();
    act(() => {
      disabledThumb.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    expect(onChange).not.toHaveBeenCalled();
    expect(disabledThumb.disabled).toBe(true);

    const html = renderToString(<BendSlider label="SSR seats" defaultValue={44} unit="seats" />);
    expect(html).toContain('data-odui-component="bend-slider"');
    expect(html).toContain('aria-valuenow="44"');
    expect(html).toContain("44");
    expect(html).toContain("seats");
  });

  it("keeps controlled SVG/ARIA synced when parent rejects updates, composes onPointerDown, and resets lift on disable", () => {
    const onChange = vi.fn();
    const onCommit = vi.fn();
    const customPointerDown = vi.fn();

    const host = mountHost(
      <BendSlider
        label="Locked controlled"
        value={20}
        onValueChange={onChange}
        onValueCommit={onCommit}
        onPointerDown={customPointerDown}
      />,
    );

    const root = host.querySelector<HTMLElement>('[data-odui-component="bend-slider"]')!;
    const thumb = host.querySelector<HTMLButtonElement>('[role="slider"]')!;
    const initialTransform = thumb.style.transform;

    // Two consecutive ArrowRight presses when parent holds value=20 must both emit 21 (never 22) and never move thumb
    act(() => {
      thumb.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    act(() => {
      thumb.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    expect(onChange).toHaveBeenNthCalledWith(1, 21);
    expect(onChange).toHaveBeenNthCalledWith(2, 21);
    expect(thumb.getAttribute("aria-valuenow")).toBe("20");
    expect(thumb.style.transform).toBe(initialTransform);

    // Custom onPointerDown composes without breaking internal pointer drag
    stubRect(root, 600);
    act(() => {
      root.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0, clientX: 436 }));
    });
    expect(customPointerDown).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(45);
    act(() => {
      window.dispatchEvent(new MouseEvent("pointerup", { clientX: 436 }));
    });
    // Commit reflects actual controlled value (20), not the rejected drag position (45)
    expect(onCommit).toHaveBeenLastCalledWith(20);

    cleanupMounted();

    // Flipping disabled false -> true while focused resets lifted state
    let setDisabled!: (next: boolean) => void;
    function ToggleDisable() {
      const [dis, setDis] = React.useState(false);
      setDisabled = setDis;
      return <BendSlider label="Disable test" defaultValue={30} disabled={dis} />;
    }
    const disableHost = mountHost(<ToggleDisable />);
    const dRoot = disableHost.querySelector<HTMLElement>('[data-odui-component="bend-slider"]')!;
    const dThumb = disableHost.querySelector<HTMLButtonElement>('[role="slider"]')!;
    act(() => {
      dThumb.focus();
      dThumb.dispatchEvent(new FocusEvent("focus", { bubbles: true }));
    });
    expect(dRoot.getAttribute("data-active")).toBe("true");
    act(() => setDisabled(true));
    expect(dRoot.getAttribute("data-active")).toBe("false");
    expect(dRoot.getAttribute("data-disabled")).toBe("true");
  });
});
