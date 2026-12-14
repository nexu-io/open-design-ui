import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../src/button.js";
import { IconButton } from "../src/icon-button.js";
import { Slider } from "../src/slider.js";
import ComponentInspector, {
  ComponentInspector as NamedComponentInspector,
  DEFAULT_INSPECTOR_LABELS,
} from "../src/inspector.js";
import { cleanupMounted, mountHost, trackedRoot } from "./mountHost.js";

afterEach(() => {
  cleanupMounted();
  vi.restoreAllMocks();
});

async function flushAnimationFrame(): Promise<void> {
  await act(async () => {
    await new Promise<void>((resolve) => {
      window.requestAnimationFrame(() => resolve());
    });
  });
}

function getInspectorLayer(): HTMLElement {
  const layer = document.querySelector<HTMLElement>(".odui-inspector");
  if (!layer) throw new Error("Expected .odui-inspector layer to be mounted");
  return layer;
}

function getRowByTitle(layer: HTMLElement, title: string): HTMLButtonElement {
  const row = Array.from(layer.querySelectorAll<HTMLButtonElement>(".odui-inspector-row")).find(
    (btn) => btn.querySelector("span:nth-child(2)")?.textContent === title,
  );
  if (!row) throw new Error(`Row "${title}" not found`);
  return row;
}

function getRowCount(layer: HTMLElement, title: string): number {
  const row = getRowByTitle(layer, title);
  return Number(row.querySelector(".odui-count")?.textContent ?? Number.NaN);
}

describe("ComponentInspector", () => {
  it("exports both default and named ComponentInspector with default English labels and self-contained token styles", () => {
    expect(ComponentInspector).toBe(NamedComponentInspector);

    mountHost(<ComponentInspector />);

    const layer = getInspectorLayer();
    expect(layer.parentElement).toBe(document.body);
    expect(layer.hasAttribute("data-odui-inspector")).toBe(true);

    const styleTag = layer.querySelector<HTMLStyleElement>("style[data-odui-inspector-styles]");
    expect(styleTag?.textContent).toContain("var(--motion-panel)");
    expect(styleTag?.textContent).toContain("var(--motion-accent)");
    expect(styleTag?.textContent).toContain("var(--motion-warning)");
    expect(styleTag?.textContent).not.toMatch(/#[\da-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);

    const launcher = layer.querySelector<HTMLButtonElement>(".odui-inspector-launcher")!;
    const closeBtn = layer.querySelector<HTMLButtonElement>(".odui-inspector-close")!;
    expect(launcher.textContent).toBe(DEFAULT_INSPECTOR_LABELS.title);
    expect(launcher.title).toBe(DEFAULT_INSPECTOR_LABELS.dragHint);
    expect(launcher.getAttribute("aria-expanded")).toBe("false");
    expect(launcher.hasAttribute("aria-controls")).toBe(false);
    expect(closeBtn.getAttribute("aria-label")).toBe(DEFAULT_INSPECTOR_LABELS.close);
    expect(layer.querySelector(".odui-inspector-panel")).toBeNull();

    act(() => launcher.click());

    const panel = layer.querySelector<HTMLElement>(".odui-inspector-panel");
    expect(panel).not.toBeNull();
    expect(launcher.getAttribute("aria-expanded")).toBe("true");
    expect(launcher.getAttribute("aria-controls")).toBe(panel!.id);
    expect(panel!.querySelector(".odui-inspector-hint")?.textContent).toBe(
      DEFAULT_INSPECTOR_LABELS.hint,
    );
  });

  it("counts registry and native controls accurately while excluding inspector DOM and nested component inputs", async () => {
    const host = mountHost(
      <>
        <Button type="button" variant="primary">
          Save
        </Button>
        <Button type="button" variant="secondary">
          Cancel
        </Button>
        <IconButton type="button" aria-label="Play" icon={<span aria-hidden="true">▶</span>} />
        <Slider label="Opacity" min={0} max={100} value={50} onCommit={() => {}} />
        <button type="button">Legacy A</button>
        <button type="button">Legacy B</button>
        <input type="range" aria-label="Legacy slider" defaultValue={25} />
        <ComponentInspector defaultOpen />
      </>,
    );

    const layer = getInspectorLayer();
    // Inspector itself mounts Button and IconButton instances, which must never be counted.
    expect(layer.querySelectorAll('[data-odui-component="button"]').length).toBeGreaterThan(0);
    expect(layer.querySelectorAll('[data-odui-component="icon-button"]').length).toBe(1);
    // Slider internally mounts a range input inside [data-odui-component="slider"].
    expect(host.querySelectorAll('[data-odui-component="slider"] input[type="range"]').length).toBe(1);

    expect(getRowCount(layer, "Button")).toBe(2);
    expect(getRowCount(layer, "IconButton")).toBe(1);
    expect(getRowCount(layer, "Slider")).toBe(1);
    expect(getRowCount(layer, "Native buttons")).toBe(2);
    expect(getRowCount(layer, "Native sliders")).toBe(1);

    // Even after a subsequent DOM mutation triggers a recount while inspector is attached to body,
    // inspector's own controls remain excluded.
    const marker = document.createElement("span");
    act(() => host.append(marker));
    await flushAnimationFrame();
    expect(getRowCount(layer, "Button")).toBe(2);
    expect(getRowCount(layer, "IconButton")).toBe(1);
    expect(getRowCount(layer, "Native buttons")).toBe(2);
    expect(getRowCount(layer, "Native sliders")).toBe(1);
  });

  it("updates counts live via MutationObserver when host controls mount, unmount, or change type", async () => {
    const host = mountHost(
      <>
        <Button type="button">Initial</Button>
        <button type="button">Native 1</button>
        <input type="text" aria-label="Dynamic input" />
        <ComponentInspector defaultOpen />
      </>,
    );

    const layer = getInspectorLayer();
    expect(getRowCount(layer, "Button")).toBe(1);
    expect(getRowCount(layer, "Native buttons")).toBe(1);
    expect(getRowCount(layer, "Native sliders")).toBe(0);

    const extraNativeBtn = document.createElement("button");
    extraNativeBtn.type = "button";
    extraNativeBtn.textContent = "Native 2";
    const dynamicInput = host.querySelector<HTMLInputElement>('input[type="text"]')!;

    act(() => {
      host.append(extraNativeBtn);
      dynamicInput.setAttribute("type", "range");
    });
    await flushAnimationFrame();

    expect(getRowCount(layer, "Native buttons")).toBe(2);
    expect(getRowCount(layer, "Native sliders")).toBe(1);

    act(() => {
      extraNativeBtn.remove();
    });
    await flushAnimationFrame();

    expect(getRowCount(layer, "Native buttons")).toBe(1);
  });

  it("generates solid accent and dashed warning highlight rules on toggle and never matches inspector DOM", () => {
    const host = mountHost(
      <>
        <Button type="button">Primary</Button>
        <Slider label="Scale" min={0} max={100} value={40} onCommit={() => {}} />
        <button type="button" className="host-native-btn">
          Legacy
        </button>
        <input type="range" className="host-native-range" aria-label="Legacy range" defaultValue={10} />
        <ComponentInspector defaultOpen />
      </>,
    );

    const layer = getInspectorLayer();
    const buttonRow = getRowByTitle(layer, "Button");
    const nativeBtnRow = getRowByTitle(layer, "Native buttons");
    const nativeSliderRow = getRowByTitle(layer, "Native sliders");
    const highlightStyle = () =>
      layer.querySelector<HTMLStyleElement>("style[data-odui-inspector-highlights]")?.textContent ?? "";

    expect(buttonRow.getAttribute("aria-pressed")).toBe("false");
    expect(highlightStyle()).toBe("");

    act(() => buttonRow.click());
    expect(buttonRow.getAttribute("aria-pressed")).toBe("true");
    const buttonRuleCss = highlightStyle();
    expect(buttonRuleCss).toContain('[data-odui-component="button"]:not(.odui-inspector, .odui-inspector *)');
    expect(buttonRuleCss).toContain("outline: 2px solid var(--motion-accent) !important");

    act(() => nativeBtnRow.click());
    act(() => nativeSliderRow.click());
    expect(nativeBtnRow.getAttribute("aria-pressed")).toBe("true");
    expect(nativeSliderRow.getAttribute("aria-pressed")).toBe("true");

    const combinedCss = highlightStyle();
    expect(combinedCss).toContain(
      "button:not([data-odui-component], [data-odui-component] *):not(.odui-inspector, .odui-inspector *) { outline: 2px dashed var(--motion-warning) !important; outline-offset: 0 !important; }",
    );
    expect(combinedCss).toContain(
      'input[type="range"]:not([data-odui-component], [data-odui-component] *):not(.odui-inspector, .odui-inspector *) { outline: 2px dashed var(--motion-warning) !important; outline-offset: 0 !important; }',
    );

    // Confirm host controls and inspector controls are partitioned as expected.
    expect(host.querySelectorAll('[data-odui-component="button"]').length).toBe(1);
    expect(host.querySelectorAll(".host-native-btn").length).toBe(1);
    expect(host.querySelectorAll(".host-native-range").length).toBe(1);
    expect(getRowCount(layer, "Button")).toBe(1);
    expect(getRowCount(layer, "Native buttons")).toBe(1);
    expect(getRowCount(layer, "Native sliders")).toBe(1);

    // Toggling Button off removes only its rule.
    act(() => buttonRow.click());
    expect(buttonRow.getAttribute("aria-pressed")).toBe("false");
    expect(highlightStyle()).not.toContain('[data-odui-component="button"]');
    expect(highlightStyle()).toContain("dashed var(--motion-warning)");
  });

  it("supports pointer dragging with viewport clamping and suppresses click toggle after drag", () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 800 });
    Object.defineProperty(window, "innerHeight", { configurable: true, value: 600 });

    mountHost(<ComponentInspector />);

    const layer = getInspectorLayer();
    const launcher = layer.querySelector<HTMLButtonElement>(".odui-inspector-launcher")!;
    vi.spyOn(layer, "getBoundingClientRect").mockReturnValue({
      x: 620,
      y: 16,
      left: 620,
      top: 16,
      right: 780,
      bottom: 56,
      width: 160,
      height: 40,
      toJSON: () => ({}),
    });

    act(() => {
      launcher.dispatchEvent(
        new PointerEvent("pointerdown", {
          bubbles: true,
          button: 0,
          isPrimary: true,
          pointerId: 1,
          clientX: 650,
          clientY: 30,
        }),
      );
      // Below 4px threshold: should not move yet.
      launcher.dispatchEvent(
        new PointerEvent("pointermove", {
          bubbles: true,
          isPrimary: true,
          pointerId: 1,
          clientX: 652,
          clientY: 31,
        }),
      );
    });
    expect(layer.style.left).toBe("");

    act(() => {
      launcher.dispatchEvent(
        new PointerEvent("pointermove", {
          bubbles: true,
          isPrimary: true,
          pointerId: 1,
          clientX: 550,
          clientY: 80,
        }),
      );
    });
    expect(layer.style.left).toBe("520px");
    expect(layer.style.top).toBe("66px");
    expect(layer.style.right).toBe("auto");

    // Drag beyond viewport bounds -> clamps to [0, maxLeft] and [0, maxTop].
    act(() => {
      launcher.dispatchEvent(
        new PointerEvent("pointermove", {
          bubbles: true,
          isPrimary: true,
          pointerId: 1,
          clientX: -500,
          clientY: 2000,
        }),
      );
      launcher.dispatchEvent(
        new PointerEvent("pointerup", {
          bubbles: true,
          isPrimary: true,
          pointerId: 1,
          clientX: -500,
          clientY: 2000,
        }),
      );
    });
    expect(layer.style.left).toBe("0px");
    expect(layer.style.top).toBe("560px");

    // Mouse click immediately following drag must not toggle the panel open.
    act(() => {
      launcher.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
    });
    expect(launcher.getAttribute("aria-expanded")).toBe("false");

    // Subsequent click toggles open normally.
    act(() => {
      launcher.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
    });
    expect(launcher.getAttribute("aria-expanded")).toBe("true");
  });

  it("moves by 16px steps with keyboard arrow keys and clamps within the viewport", () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 400 });
    Object.defineProperty(window, "innerHeight", { configurable: true, value: 300 });

    mountHost(<ComponentInspector />);

    const layer = getInspectorLayer();
    const launcher = layer.querySelector<HTMLButtonElement>(".odui-inspector-launcher")!;
    vi.spyOn(layer, "getBoundingClientRect").mockReturnValue({
      x: 200,
      y: 20,
      left: 200,
      top: 20,
      right: 360,
      bottom: 60,
      width: 160,
      height: 40,
      toJSON: () => ({}),
    });

    const leftEvent = new KeyboardEvent("keydown", {
      key: "ArrowLeft",
      bubbles: true,
      cancelable: true,
    });
    act(() => {
      launcher.dispatchEvent(leftEvent);
    });
    expect(leftEvent.defaultPrevented).toBe(true);
    expect(layer.style.left).toBe("184px");
    expect(layer.style.top).toBe("20px");
    expect(layer.style.right).toBe("auto");

    act(() => {
      launcher.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
      launcher.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
      launcher.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true }));
      launcher.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true }));
      launcher.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true }));
    });
    expect(layer.style.left).toBe("200px");
    expect(layer.style.top).toBe("0px");
  });

  it("closes the inspector, removes its portal node, and invokes onClose", () => {
    const onClose = vi.fn();
    mountHost(<ComponentInspector defaultOpen onClose={onClose} />);

    const layer = getInspectorLayer();
    const closeBtn = layer.querySelector<HTMLButtonElement>(".odui-inspector-close")!;
    act(() => closeBtn.click());

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.querySelector(".odui-inspector")).toBeNull();
  });

  it("supports custom localized labels and keeps active selection across label updates", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = trackedRoot(host);

    act(() => {
      root.render(
        <>
          <button type="button">Legacy</button>
          <ComponentInspector
            defaultOpen
            labels={{
              title: "UI 检查器",
              hint: "点击高亮页面上的已挂载控件。",
              close: "关闭",
              dragHint: "拖拽或按方向键移动",
              nativeButtons: "原生按钮",
              nativeSliders: "原生滑块",
            }}
          />
        </>,
      );
    });

    const layer = getInspectorLayer();
    expect(layer.querySelector(".odui-inspector-launcher")?.textContent).toBe("UI 检查器");
    expect(layer.querySelector<HTMLButtonElement>(".odui-inspector-launcher")?.title).toBe(
      "拖拽或按方向键移动",
    );
    expect(layer.querySelector(".odui-inspector-close")?.getAttribute("aria-label")).toBe("关闭");
    expect(layer.querySelector(".odui-inspector-hint")?.textContent).toBe(
      "点击高亮页面上的已挂载控件。",
    );

    const nativeBtnRow = getRowByTitle(layer, "原生按钮");
    expect(getRowCount(layer, "原生按钮")).toBe(1);
    expect(getRowCount(layer, "原生滑块")).toBe(0);

    act(() => nativeBtnRow.click());
    expect(nativeBtnRow.getAttribute("aria-pressed")).toBe("true");

    // Switching language preserves active selection via stable group id.
    act(() => {
      root.render(
        <>
          <button type="button">Legacy</button>
          <ComponentInspector defaultOpen />
        </>,
      );
    });
    expect(getRowByTitle(layer, "Native buttons").getAttribute("aria-pressed")).toBe("true");

    host.remove();
  });

  it("supports custom container, mountLayer lifecycle hook, custom nativeControls, and extraGroups", async () => {
    const customContainer = document.createElement("div");
    customContainer.id = "custom-overlay-root";
    document.body.append(customContainer);

    const unmountLayer = vi.fn();
    const mountLayer = vi.fn((el: HTMLElement) => {
      expect(el.isConnected).toBe(true);
      expect(el.parentElement).toBe(customContainer);
      el.setAttribute("data-mounted-by-hook", "true");
      return unmountLayer;
    });

    const host = mountHost(
      <>
        <select aria-label="Legacy select">
          <option value="a">A</option>
        </select>
        <textarea aria-label="Legacy textarea" />
        <div data-custom-widget="card">Card</div>
        <ComponentInspector
          defaultOpen
          container={customContainer}
          mountLayer={mountLayer}
          nativeControls={[{ title: "Native fields", selector: "select, textarea" }]}
          extraGroups={[{ title: "Custom widgets", selector: "[data-custom-widget]" }]}
        />
      </>,
    );

    const layer = getInspectorLayer();
    expect(layer.parentElement).toBe(customContainer);
    expect(layer.getAttribute("data-mounted-by-hook")).toBe("true");
    expect(mountLayer).toHaveBeenCalledTimes(1);

    expect(getRowCount(layer, "Native fields")).toBe(2);
    expect(getRowCount(layer, "Custom widgets")).toBe(1);

    // Dynamic attribute update matching extraGroups selector is observed automatically.
    const extraCard = document.createElement("div");
    act(() => {
      host.append(extraCard);
      extraCard.setAttribute("data-custom-widget", "panel");
    });
    await flushAnimationFrame();
    expect(getRowCount(layer, "Custom widgets")).toBe(2);

    // Comma-separated nativeControls selector wraps with :is(...) before :not(...) guards.
    act(() => getRowByTitle(layer, "Native fields").click());
    act(() => getRowByTitle(layer, "Custom widgets").click());
    const highlightCss =
      layer.querySelector<HTMLStyleElement>("style[data-odui-inspector-highlights]")?.textContent ?? "";
    expect(highlightCss).toContain(
      ":is(select, textarea):not([data-odui-component], [data-odui-component] *):not(.odui-inspector, .odui-inspector *)",
    );
    expect(highlightCss).toContain("dashed var(--motion-warning)");
    expect(highlightCss).toContain(
      "[data-custom-widget]:not(.odui-inspector, .odui-inspector *) { outline: 2px solid var(--motion-accent) !important;",
    );

    // Closing triggers mountLayer cleanup.
    act(() => layer.querySelector<HTMLButtonElement>(".odui-inspector-close")!.click());
    expect(unmountLayer).toHaveBeenCalledTimes(1);

    customContainer.remove();
  });

  it("hydrates SSR output cleanly without hydration mismatches", () => {
    const app = (
      <div className="ssr-shell">
        <Button type="button">SSR action</Button>
        <ComponentInspector />
      </div>
    );
    const serverHtml = renderToString(app);
    expect(serverHtml).not.toContain("odui-inspector");

    const host = document.createElement("div");
    host.innerHTML = serverHtml;
    document.body.append(host);

    const onRecoverableError = vi.fn();
    let root: ReturnType<typeof hydrateRoot> | null = null;
    act(() => {
      root = hydrateRoot(host, app, { onRecoverableError });
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(document.querySelector(".odui-inspector")).not.toBeNull();

    act(() => root?.unmount());
    host.remove();
  });

  it("rejects malformed/injection selectors in highlight CSS and excludes ODUI subtrees for native extraGroups", () => {
    mountHost(
      <>
        <Slider label="Opacity" min={0} max={100} value={50} onCommit={() => {}} />
        <input type="text" aria-label="Native input" />
        <ComponentInspector
          defaultOpen
          extraGroups={[
            { title: "Legacy inputs", selector: "input", native: true },
            { title: "Broken selector", selector: "button[" },
            { title: "Injected CSS", selector: "a } body { display: none } a" },
          ]}
        />
      </>,
    );

    const layer = getInspectorLayer();
    // Native extraGroup skips Slider's internal <input type="range">.
    expect(getRowCount(layer, "Legacy inputs")).toBe(1);
    expect(getRowCount(layer, "Broken selector")).toBe(0);
    expect(getRowCount(layer, "Injected CSS")).toBe(0);

    act(() => {
      getRowByTitle(layer, "Legacy inputs").click();
      getRowByTitle(layer, "Broken selector").click();
      getRowByTitle(layer, "Injected CSS").click();
    });

    const highlightCss =
      layer.querySelector<HTMLStyleElement>("style[data-odui-inspector-highlights]")?.textContent ?? "";
    expect(highlightCss).toContain(
      "input:not([data-odui-component], [data-odui-component] *):not(.odui-inspector, .odui-inspector *) { outline: 2px dashed var(--motion-warning) !important;",
    );
    expect(highlightCss).not.toContain("button[");
    expect(highlightCss).not.toContain("display: none");
  });

  it("observes class and id mutations for custom selectors and keeps portal stable on inline mountLayer re-renders", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = trackedRoot(host);

    const mountCalls: HTMLElement[] = [];
    const unmountSpy = vi.fn();

    function Harness({ tick }: { tick: number }) {
      return (
        <div data-tick={tick}>
          <div className="candidate-class" />
          <div className="candidate-id" />
          <ComponentInspector
            mountLayer={(el) => {
              mountCalls.push(el);
              return unmountSpy;
            }}
            extraGroups={[
              { title: "Class targets", selector: ".legacy-target" },
              { title: "ID targets", selector: "#legacy-anchor" },
            ]}
          />
        </div>
      );
    }

    act(() => root.render(<Harness tick={1} />));
    const layerBefore = getInspectorLayer();
    const launcher = layerBefore.querySelector<HTMLButtonElement>(".odui-inspector-launcher")!;
    act(() => launcher.click());
    expect(launcher.getAttribute("aria-expanded")).toBe("true");
    expect(getRowCount(layerBefore, "Class targets")).toBe(0);
    expect(getRowCount(layerBefore, "ID targets")).toBe(0);

    // Re-render parent with a fresh inline mountLayer arrow -> portal stays mounted and open.
    act(() => root.render(<Harness tick={2} />));
    expect(getInspectorLayer()).toBe(layerBefore);
    expect(mountCalls.length).toBe(1);
    expect(unmountSpy).not.toHaveBeenCalled();
    expect(launcher.getAttribute("aria-expanded")).toBe("true");

    // Mutating class & id attributes triggers live count updates.
    act(() => {
      host.querySelector(".candidate-class")!.classList.add("legacy-target");
      host.querySelector(".candidate-id")!.id = "legacy-anchor";
    });
    await flushAnimationFrame();

    expect(getRowCount(layerBefore, "Class targets")).toBe(1);
    expect(getRowCount(layerBefore, "ID targets")).toBe(1);

    host.remove();
  });
});
