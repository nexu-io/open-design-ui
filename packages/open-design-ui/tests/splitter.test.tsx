import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  clampSplitterResize,
  normalizeSplitterSizes,
  Splitter,
  SplitterPanel,
  type SplitterOrientation,
} from "../src/splitter.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const ORIENTATIONS: SplitterOrientation[] = ["horizontal", "vertical"];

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

function stubRect(el: Element, rect: { width: number; height: number }) {
  Object.defineProperty(el, "getBoundingClientRect", {
    configurable: true,
    value: () => ({
      left: 0,
      top: 0,
      right: rect.width,
      bottom: rect.height,
      width: rect.width,
      height: rect.height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }),
  });
}

function fireKey(el: Element, key: string, opts: KeyboardEventInit = {}) {
  act(() => {
    el.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key, ...opts }));
  });
}

describe("normalizeSplitterSizes and clampSplitterResize", () => {
  it("normalizes equal, partial, scaled, and invalid size lists to sum to 100", () => {
    expect(normalizeSplitterSizes([], 0)).toEqual([]);
    expect(normalizeSplitterSizes([], 1)).toEqual([100]);
    expect(normalizeSplitterSizes([], 2)).toEqual([50, 50]);
    expect(normalizeSplitterSizes([], 3)).toEqual([33.33, 33.33, 33.34]);
    expect(normalizeSplitterSizes([30, undefined], 2)).toEqual([30, 70]);
    expect(normalizeSplitterSizes([1, 3], 2)).toEqual([25, 75]);
    expect(normalizeSplitterSizes([0, 100], 2)).toEqual([0, 100]);
    expect(normalizeSplitterSizes([Number.NaN, 60], 2)).toEqual([40, 60]);
    expect(normalizeSplitterSizes([Number.NaN, -10], 2)).toEqual([50, 50]);
  });

  it("resizes adjacent panels within min/max bounds across 2+ panels", () => {
    expect(clampSplitterResize([50, 50], 0, 15)).toEqual([65, 35]);
    expect(clampSplitterResize([50, 50], 0, 80)).toEqual([90, 10]);
    expect(clampSplitterResize([50, 50], 0, -80)).toEqual([10, 90]);

    // Custom panel constraints
    expect(
      clampSplitterResize([40, 60], 0, -30, [
        { min: 25, max: 70 },
        { min: 20, max: 75 },
      ]),
    ).toEqual([25, 75]);

    // 3 panels: moving handle 1 leaves panel 0 intact and respects panel 2's min
    expect(clampSplitterResize([25, 50, 25], 1, 10)).toEqual([25, 60, 15]);
    expect(clampSplitterResize([25, 50, 25], 1, 40)).toEqual([25, 65, 10]);
    expect(clampSplitterResize([25, 50, 25], 0, -20)).toEqual([10, 65, 25]);
  });

  it("supports collapsible left and right panels", () => {
    const leftCollapsible = [{ min: 20, max: 70, collapsible: true }, { min: 20, max: 80 }];
    // Slightly below min holds at min
    expect(clampSplitterResize([30, 70], 0, -12, leftCollapsible)).toEqual([20, 80]);
    // Drag past half of min collapses to 0
    expect(clampSplitterResize([30, 70], 0, -22, leftCollapsible)).toEqual([0, 100]);
    // Nudging left while already at min collapses to 0
    expect(clampSplitterResize([20, 80], 0, -5, leftCollapsible)).toEqual([0, 100]);
    // Moving right from collapsed reopens to min
    expect(clampSplitterResize([0, 100], 0, 5, leftCollapsible)).toEqual([20, 80]);

    const rightCollapsible = [{ min: 20, max: 80 }, { min: 20, max: 80, collapsible: true }];
    expect(clampSplitterResize([70, 30], 0, 22, rightCollapsible)).toEqual([100, 0]);
    expect(clampSplitterResize([100, 0], 0, -5, rightCollapsible)).toEqual([80, 20]);
  });

  it("guards non-finite deltas, bad handle indices, NaN sizes, and conflicting constraints", () => {
    expect(clampSplitterResize([50, 50], 0, Number.NaN)).toEqual([50, 50]);
    expect(clampSplitterResize([50, 50], 0, Number.POSITIVE_INFINITY)).toEqual([50, 50]);
    expect(clampSplitterResize([50, 50], -1, 10)).toEqual([50, 50]);
    expect(clampSplitterResize([50, 50], 5, 10)).toEqual([50, 50]);
    expect(clampSplitterResize([Number.NaN, 50], 0, 10)).toEqual([60, 40]);
    expect(
      clampSplitterResize([50, 50], 0, 10, [
        { min: Number.NaN, max: Number.POSITIVE_INFINITY },
        { min: -5, max: 200 },
      ]),
    ).toEqual([60, 40]);
    // Impossible overlapping mins: keep sizes stable instead of producing NaN or negative values
    expect(
      clampSplitterResize([50, 50], 0, 10, [{ min: 60, max: 80 }, { min: 60, max: 80 }]),
    ).toEqual([50, 50]);
  });
});

describe("Splitter classes and preview-state parity", () => {
  it("emits only classes defined by the library stylesheet across orientations and states", () => {
    const emitted = new Set<string>();

    for (const orientation of ORIENTATIONS) {
      for (const disabled of [false, true]) {
        const host = mountHost(
          <Splitter
            orientation={orientation}
            disabled={disabled}
            defaultSizes={[0, 100]}
            data-preview-state="hover"
          >
            <Splitter.Panel collapsible>First</Splitter.Panel>
            <SplitterPanel>Second</SplitterPanel>
          </Splitter>,
        );
        for (const cls of collectClasses(host)) emitted.add(cls);
        cleanupMounted();
      }
    }

    expect(emitted.size).toBeGreaterThan(20);
    expect(unresolved([...emitted])).toEqual([]);
    expect(undefinedCssVars([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["bg-not-a-token", "cursor-not-real"])).toEqual([
      "bg-not-a-token",
      "cursor-not-real",
    ]);
  });

  it("keeps every interactive state paired with data-preview-state on resize handles", () => {
    const realPrefix = {
      hover: ["not-data-[disabled]:not-data-[released]:hover:", "not-data-[disabled]:hover:", "hover:"],
      active: ["not-data-[disabled]:active:", "active:"],
      focus: ["not-data-[pointer-focus]:focus-visible:", "focus-visible:"],
    };

    for (const orientation of ORIENTATIONS) {
      const host = mountHost(
        <Splitter orientation={orientation}>
          <Splitter.Panel>One</Splitter.Panel>
          <Splitter.Panel>Two</Splitter.Panel>
        </Splitter>,
      );
      const handles = [...host.querySelectorAll('[data-slot="splitter-handle"]')];
      expect(handles).toHaveLength(1);

      for (const handle of handles) {
        const classes = [...handle.classList];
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

          expect([...preview].sort(), `${orientation} handle ${state}`).toEqual([...real].sort());
          expect(preview.length, `${orientation} handle ${state}`).toBeGreaterThan(0);
        }
      }
      cleanupMounted();
    }
  });

  it("renders an invisible-at-rest centered 4x32 hover bar, data-released lifecycle, and blue outline-ring focus", () => {
    const host = mountHost(
      <Splitter defaultSizes={[50, 50]}>
        <Splitter.Panel>Left</Splitter.Panel>
        <Splitter.Panel>Right</Splitter.Panel>
      </Splitter>,
    );

    const root = host.querySelector('[data-odui-component="splitter"]')!;
    const handle = host.querySelector<HTMLElement>('[data-slot="splitter-handle"]')!;
    stubRect(root, { width: 1000, height: 300 });

    // Invisible at rest with 12px hit target / -4px overhang and centered 4x32 bar
    expect(handle.classList.contains("w-3")).toBe(true);
    expect(handle.classList.contains("-mx-1")).toBe(true);
    expect(handle.classList.contains("items-center")).toBe(true);
    expect(handle.classList.contains("justify-center")).toBe(true);
    expect(handle.classList.contains("bg-transparent")).toBe(true);
    expect(handle.classList.contains("text-transparent")).toBe(true);
    expect(handle.classList.contains("before:w-1")).toBe(true);
    expect(handle.classList.contains("before:h-8")).toBe(true);
    expect(handle.classList.contains("before:rounded-full")).toBe(true);
    expect(handle.classList.contains("not-data-[pointer-focus]:focus-visible:outline-ring")).toBe(true);
    expect(handle.querySelector('[data-slot="splitter-handle-grip"]')).toBeNull();

    // Pointer release while cursor still hovers sets data-released; pointerleave re-arms
    vi.spyOn(handle, "matches").mockImplementation((sel) => sel === ":hover");
    act(() => {
      handle.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0, clientX: 500 }));
    });
    expect(handle.getAttribute("data-pointer-focus")).toBe("");
    expect(handle.getAttribute("data-released")).toBeNull();

    act(() => {
      window.dispatchEvent(new MouseEvent("pointerup", { clientX: 500 }));
    });
    expect(handle.getAttribute("data-released")).toBe("");

    act(() => {
      handle.dispatchEvent(new MouseEvent("pointerout", { bubbles: true, relatedTarget: null }));
    });
    expect(handle.getAttribute("data-released")).toBeNull();

    // Keyboard input clears data-pointer-focus so blue focus ring appears
    fireKey(handle, "ArrowRight");
    expect(handle.getAttribute("data-pointer-focus")).toBeNull();
    expect(handle.getAttribute("aria-valuenow")).toBe("52");
  });

  it("forwards data-preview-state to enabled handles and omits it when disabled", () => {
    const host = mountHost(
      <>
        <Splitter data-preview-state="active">
          <Splitter.Panel>A</Splitter.Panel>
          <Splitter.Panel>B</Splitter.Panel>
        </Splitter>
        <Splitter disabled data-preview-state="active">
          <Splitter.Panel>C</Splitter.Panel>
          <Splitter.Panel>D</Splitter.Panel>
        </Splitter>
      </>,
    );
    const handles = host.querySelectorAll('[data-slot="splitter-handle"]');
    expect(handles[0].getAttribute("data-preview-state")).toBe("active");
    expect(handles[1].getAttribute("data-preview-state")).toBeNull();
  });
});

describe("Splitter accessibility, keyboard, pointer drag, and lifecycle", () => {
  it("exposes WAI-ARIA Window Splitter semantics, scopes data-odui-component, and forwards refs", () => {
    const rootRef = createRef<HTMLDivElement>();
    const panelRef = createRef<HTMLDivElement>();

    const host = mountHost(
      <Splitter
        ref={rootRef}
        orientation="horizontal"
        defaultSizes={[30, 70]}
        data-slot="workspace-split"
        data-odui-component="custom-splitter"
      >
        <Splitter.Panel ref={panelRef} id="nav-pane" min={15} max={75}>
          Navigation
        </Splitter.Panel>
        <Splitter.Panel min={25} max={85}>
          Editor
        </Splitter.Panel>
      </Splitter>,
    );

    const root = host.querySelector('[data-odui-component="splitter"]')!;
    const tagged = host.querySelectorAll("[data-odui-component]");
    const handle = host.querySelector<HTMLElement>('[role="separator"]')!;
    const panels = host.querySelectorAll('[data-slot="splitter-panel"]');

    expect(tagged).toHaveLength(1);
    expect(rootRef.current).toBe(root);
    expect(panelRef.current).toBe(panels[0]);
    expect(root.getAttribute("data-slot")).toBe("workspace-split");
    expect(root.getAttribute("data-odui-component")).toBe("splitter");
    expect(panels[0].getAttribute("data-odui-component")).toBeNull();
    expect(handle.getAttribute("data-odui-component")).toBeNull();

    // Horizontal row of panels -> vertical separator bar per WAI-ARIA Window Splitter
    expect(handle.getAttribute("aria-orientation")).toBe("vertical");
    expect(handle.getAttribute("aria-controls")).toBe("nav-pane");
    expect(handle.getAttribute("aria-valuenow")).toBe("30");
    expect(handle.getAttribute("aria-valuemin")).toBe("15");
    expect(handle.getAttribute("aria-valuemax")).toBe("75");
    expect(handle.getAttribute("aria-valuetext")).toBe("30%");
    expect(handle.getAttribute("aria-label")).toBe("Resize panels");
    expect(handle.tabIndex).toBe(0);
    cleanupMounted();

    // Vertical stack of panels -> horizontal separator bar
    const vertHost = mountHost(
      <Splitter orientation="vertical" disabled>
        <Splitter.Panel>Top</Splitter.Panel>
        <Splitter.Panel>Bottom</Splitter.Panel>
      </Splitter>,
    );
    const vertHandle = vertHost.querySelector<HTMLElement>('[role="separator"]')!;
    expect(vertHandle.getAttribute("aria-orientation")).toBe("horizontal");
    expect(vertHandle.tabIndex).toBe(-1);
    expect(vertHandle.getAttribute("aria-disabled")).toBe("true");
  });

  it("resizes with arrow keys, Shift multiplier, Home/End, Enter collapse, and blocks when disabled", () => {
    const resized: number[][] = [];
    const ended: number[][] = [];

    const host = mountHost(
      <Splitter
        orientation="horizontal"
        defaultSizes={[40, 60]}
        step={5}
        onResize={(next) => resized.push(next)}
        onResizeEnd={(next) => ended.push(next)}
      >
        <Splitter.Panel min={20} max={80} collapsible>
          Left
        </Splitter.Panel>
        <Splitter.Panel min={20} max={80}>
          Right
        </Splitter.Panel>
      </Splitter>,
    );

    const handle = host.querySelector<HTMLElement>('[role="separator"]')!;
    const leftPanel = host.querySelectorAll<HTMLElement>('[data-slot="splitter-panel"]')[0];

    // ArrowRight +5 -> 45/55
    fireKey(handle, "ArrowRight");
    expect(handle.getAttribute("aria-valuenow")).toBe("45");

    // Shift + ArrowRight +10 -> 55/45
    fireKey(handle, "ArrowRight", { shiftKey: true });
    expect(handle.getAttribute("aria-valuenow")).toBe("55");

    // Vertical keys ignored in horizontal splitter
    fireKey(handle, "ArrowUp");
    expect(handle.getAttribute("aria-valuenow")).toBe("55");

    // End -> max 80/20
    fireKey(handle, "End");
    expect(handle.getAttribute("aria-valuenow")).toBe("80");

    // Home -> collapsible min 0/100
    fireKey(handle, "Home");
    expect(handle.getAttribute("aria-valuenow")).toBe("0");
    expect(leftPanel.getAttribute("data-collapsed")).toBe("true");

    // Enter toggles collapsed panel back open to min (20)
    fireKey(handle, "Enter");
    expect(handle.getAttribute("aria-valuenow")).toBe("20");
    expect(leftPanel.getAttribute("data-collapsed")).toBeNull();

    // ArrowLeft at min collapses back to 0
    fireKey(handle, "ArrowLeft");
    expect(handle.getAttribute("aria-valuenow")).toBe("0");

    expect(resized).toEqual([
      [45, 55],
      [55, 45],
      [80, 20],
      [0, 100],
      [20, 80],
      [0, 100],
    ]);
    expect(ended).toEqual(resized);
    cleanupMounted();

    // Vertical keyboard support (default v33 step = 2, Shift = 4)
    const vertSizes: number[][] = [];
    const vertHost = mountHost(
      <Splitter orientation="vertical" defaultSizes={[50, 50]} onResize={(s) => vertSizes.push(s)}>
        <Splitter.Panel>Top</Splitter.Panel>
        <Splitter.Panel>Bottom</Splitter.Panel>
      </Splitter>,
    );
    const vertHandle = vertHost.querySelector<HTMLElement>('[role="separator"]')!;
    fireKey(vertHandle, "ArrowDown");
    fireKey(vertHandle, "ArrowUp", { shiftKey: true });
    fireKey(vertHandle, "ArrowRight"); // ignored in vertical mode
    expect(vertSizes).toEqual([
      [52, 48],
      [48, 52],
    ]);
    cleanupMounted();

    // Disabled blocks keyboard input
    const disabledEvents: number[][] = [];
    const disabledHost = mountHost(
      <Splitter disabled onResize={(s) => disabledEvents.push(s)}>
        <Splitter.Panel>A</Splitter.Panel>
        <Splitter.Panel>B</Splitter.Panel>
      </Splitter>,
    );
    fireKey(disabledHost.querySelector('[role="separator"]')!, "ArrowRight");
    expect(disabledEvents).toEqual([]);
  });

  it("supports pointer dragging, double-click reset, and cleans up window listeners on unmount", () => {
    const onResize = vi.fn();
    const onResizeEnd = vi.fn();
    const setPointerCapture = vi.fn();

    const host = mountHost(
      <Splitter
        orientation="horizontal"
        defaultSizes={[40, 60]}
        onResize={onResize}
        onResizeEnd={onResizeEnd}
      >
        <Splitter.Panel min={20} max={80}>
          Left
        </Splitter.Panel>
        <Splitter.Panel min={20} max={80}>
          Right
        </Splitter.Panel>
      </Splitter>,
    );

    const root = host.querySelector('[data-odui-component="splitter"]')!;
    const handle = host.querySelector<HTMLElement>('[data-slot="splitter-handle"]')!;
    stubRect(root, { width: 1000, height: 400 });
    Object.defineProperty(handle, "setPointerCapture", {
      configurable: true,
      value: setPointerCapture,
    });

    // Right-click should not start a drag
    act(() => {
      handle.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 2, clientX: 400 }));
    });
    expect(handle.getAttribute("data-dragging")).toBeNull();

    // Primary button drag: +150px out of 1000px = +15% -> [55, 45]
    act(() => {
      handle.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0, clientX: 400 }));
    });
    expect(handle.getAttribute("data-dragging")).toBe("true");

    act(() => {
      window.dispatchEvent(new MouseEvent("pointermove", { clientX: 500 }));
      window.dispatchEvent(new MouseEvent("pointermove", { clientX: 550 }));
    });
    expect(onResize).toHaveBeenNthCalledWith(1, [50, 50]);
    expect(onResize).toHaveBeenNthCalledWith(2, [55, 45]);
    expect(onResizeEnd).not.toHaveBeenCalled();

    act(() => {
      window.dispatchEvent(new MouseEvent("pointerup", { clientX: 550 }));
    });
    expect(handle.getAttribute("data-dragging")).toBeNull();
    expect(onResizeEnd).toHaveBeenCalledTimes(1);
    expect(onResizeEnd).toHaveBeenCalledWith([55, 45]);

    // Double-click resets to defaultSizes [40, 60]
    act(() => {
      handle.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    });
    expect(handle.getAttribute("aria-valuenow")).toBe("40");
    expect(onResize).toHaveBeenLastCalledWith([40, 60]);
    expect(onResizeEnd).toHaveBeenLastCalledWith([40, 60]);

    // Start a drag and unmount mid-drag -> window listeners must be cleaned up
    const callsBeforeUnmount = onResize.mock.calls.length;
    act(() => {
      handle.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0, clientX: 400 }));
    });
    cleanupMounted();

    act(() => {
      window.dispatchEvent(new MouseEvent("pointermove", { clientX: 600 }));
      window.dispatchEvent(new MouseEvent("pointerup", { clientX: 600 }));
    });
    expect(onResize).toHaveBeenCalledTimes(callsBeforeUnmount);
  });

  it("supports vertical pointer dragging along clientY", () => {
    const onResize = vi.fn();
    const host = mountHost(
      <Splitter orientation="vertical" defaultSizes={[50, 50]} onResize={onResize}>
        <Splitter.Panel>Top</Splitter.Panel>
        <Splitter.Panel>Bottom</Splitter.Panel>
      </Splitter>,
    );

    const root = host.querySelector('[data-odui-component="splitter"]')!;
    const handle = host.querySelector<HTMLElement>('[data-slot="splitter-handle"]')!;
    stubRect(root, { width: 400, height: 500 });

    act(() => {
      handle.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0, clientY: 250 }));
      window.dispatchEvent(new MouseEvent("pointermove", { clientY: 350 }));
      window.dispatchEvent(new MouseEvent("pointerup", { clientY: 350 }));
    });
    // +100px out of 500px = +20% -> [70, 30]
    expect(onResize).toHaveBeenCalledWith([70, 30]);
    expect(handle.getAttribute("aria-valuenow")).toBe("70");
  });

  it("supports controlled mode, 3+ panels, dynamic panel reconciliation, and SSR", () => {
    const controlledChanges: number[][] = [];
    const host = mountHost(
      <Splitter sizes={[30, 70]} onResize={(s) => controlledChanges.push(s)}>
        <Splitter.Panel>A</Splitter.Panel>
        <Splitter.Panel>B</Splitter.Panel>
      </Splitter>,
    );
    const handle = host.querySelector<HTMLElement>('[role="separator"]')!;
    fireKey(handle, "ArrowRight");
    expect(controlledChanges).toEqual([[32, 68]]);
    // Controlled prop was not updated, so aria-valuenow stays at 30
    expect(handle.getAttribute("aria-valuenow")).toBe("30");
    cleanupMounted();

    // 3 panels with two distinct handles
    const threeHost = mountHost(
      <Splitter defaultSizes={[25, 50, 25]}>
        <Splitter.Panel>One</Splitter.Panel>
        <Splitter.Panel>Two</Splitter.Panel>
        <Splitter.Panel>Three</Splitter.Panel>
      </Splitter>,
    );
    const handles = threeHost.querySelectorAll<HTMLElement>('[role="separator"]');
    expect(handles).toHaveLength(2);
    expect(handles[0].getAttribute("aria-label")).toBe("Resize panel 1 and panel 2");
    expect(handles[1].getAttribute("aria-label")).toBe("Resize panel 2 and panel 3");

    fireKey(handles[1], "ArrowRight");
    const panelSizes = [...threeHost.querySelectorAll('[data-slot="splitter-panel"]')].map((p) =>
      p.getAttribute("data-panel-size"),
    );
    expect(panelSizes).toEqual(["25", "52", "23"]);
    cleanupMounted();

    // Dynamic panel count reconciliation
    let setShowThird!: (show: boolean) => void;
    function DynamicSplitter() {
      const [showThird, setShow] = useState(false);
      setShowThird = setShow;
      return (
        <Splitter>
          <Splitter.Panel>A</Splitter.Panel>
          <Splitter.Panel>B</Splitter.Panel>
          {showThird ? <Splitter.Panel>C</Splitter.Panel> : null}
        </Splitter>
      );
    }
    const dynamicHost = mountHost(<DynamicSplitter />);
    expect(dynamicHost.querySelectorAll('[data-slot="splitter-panel"]')).toHaveLength(2);
    act(() => setShowThird(true));
    expect(dynamicHost.querySelectorAll('[data-slot="splitter-panel"]')).toHaveLength(3);
    expect(dynamicHost.querySelectorAll('[role="separator"]')).toHaveLength(2);
    cleanupMounted();

    // SSR rendering
    const html = renderToString(
      <Splitter defaultSizes={[40, 60]}>
        <Splitter.Panel>Left</Splitter.Panel>
        <Splitter.Panel>Right</Splitter.Panel>
      </Splitter>,
    );
    expect(html).toContain('data-odui-component="splitter"');
    expect(html).toContain('role="separator"');
    expect(html).toContain('aria-orientation="vertical"');
    expect(html).toContain('aria-valuenow="40"');
  });

  it("hides collapsed panels cleanly, cancels mid-drag on panelCount change, and reopens min=0 or right-collapsed panels on Enter", () => {
    const onResize = vi.fn();
    const onResizeEnd = vi.fn();
    let setThree!: (v: boolean) => void;

    function MidDragShrink() {
      const [three, set] = useState(true);
      setThree = set;
      return (
        <Splitter defaultSizes={three ? [30, 40, 30] : [50, 50]} onResize={onResize} onResizeEnd={onResizeEnd}>
          <Splitter.Panel collapsible min={0}>
            <button type="button">Inside Left</button>
          </Splitter.Panel>
          <Splitter.Panel collapsible min={15}>
            Middle
          </Splitter.Panel>
          {three ? <Splitter.Panel>Right</Splitter.Panel> : null}
        </Splitter>
      );
    }

    const host = mountHost(<MidDragShrink />);
    const root = host.querySelector('[data-odui-component="splitter"]')!;
    stubRect(root, { width: 1000, height: 300 });
    const handles = host.querySelectorAll<HTMLElement>('[role="separator"]');

    // Start dragging handle 1 on 3-panel splitter, then shrink to 2 panels mid-drag
    act(() => {
      handles[1].dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0, clientX: 700 }));
    });
    act(() => setThree(false));
    act(() => {
      window.dispatchEvent(new MouseEvent("pointermove", { clientX: 800 }));
      window.dispatchEvent(new MouseEvent("pointerup", { clientX: 800 }));
    });
    expect(onResize).not.toHaveBeenCalled();
    expect(onResizeEnd).not.toHaveBeenCalled();

    // Collapse left panel (min=0) via Enter -> hidden attribute set, then Enter again reopens (> 0)
    const handle = host.querySelector<HTMLElement>('[role="separator"]')!;
    const leftPanel = host.querySelectorAll<HTMLElement>('[data-slot="splitter-panel"]')[0];
    fireKey(handle, "Enter");
    expect(leftPanel.hidden).toBe(true);
    expect(leftPanel.classList.contains("hidden")).toBe(true);
    fireKey(handle, "Enter");
    expect(leftPanel.hidden).toBe(false);
    expect(Number(handle.getAttribute("aria-valuenow"))).toBeGreaterThan(0);

    // Collapse right panel when both are collapsible, then Enter reopens right instead of collapsing left
    fireKey(handle, "End");
    const rightPanel = host.querySelectorAll<HTMLElement>('[data-slot="splitter-panel"]')[1];
    expect(rightPanel.hidden).toBe(true);
    fireKey(handle, "Enter");
    expect(rightPanel.hidden).toBe(false);
    expect(leftPanel.hidden).toBe(false);

    // Hover reveals the centered bar with border-strong, dragging/active deepens to text-2
    expect(handle.classList.contains("not-data-[disabled]:not-data-[released]:hover:text-border-strong")).toBe(true);
    expect(handle.classList.contains("data-[preview-state=hover]:text-border-strong")).toBe(true);
    expect(handle.classList.contains("data-[dragging=true]:text-text-2")).toBe(true);
  });
});
