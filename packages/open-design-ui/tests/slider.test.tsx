import { readFileSync } from "node:fs";
import path from "node:path";
import { act } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { GooLiquid, GooRange, GooSlider, GooSteps, Slider } from "../src/slider.js";
import { cleanupMounted, mountHost as render } from "./mountHost.js";

afterEach(cleanupMounted);

function fire(el: Element, type: string, init: MouseEventInit & { key?: string } = {}) {
  const event =
    init.key === undefined
      ? new MouseEvent(type, { bubbles: true, ...init })
      : new KeyboardEvent(type, { bubbles: true, key: init.key });
  act(() => void el.dispatchEvent(event));
}

function stubRect(el: Element, width = 100) {
  Object.defineProperty(el, "getBoundingClientRect", {
    value: () => ({
      left: 0,
      right: width,
      top: 0,
      bottom: 24,
      width,
      height: 24,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }),
  });
}

describe("Slider", () => {
  it("previews while dragging and commits once with onTrack on release", () => {
    const commits: number[] = [];
    const previews: number[] = [];
    let trackCalls = 0;

    const host = render(
      <Slider
        label="Opacity"
        value={10}
        min={0}
        max={100}
        onPreview={(n) => previews.push(n)}
        onCommit={(n) => commits.push(n)}
        onTrack={() => {
          trackCalls += 1;
        }}
      />,
    );
    const root = host.querySelector('[data-odui-component="slider"]');
    expect(root?.getAttribute("data-slot")).toBe("slider");

    const control = host.querySelector("[data-slider-control]")!;
    stubRect(control);

    fire(control, "pointerdown", { clientX: 10, button: 0 });
    for (const x of [15, 20, 25, 30, 40]) {
      act(
        () =>
          void document.dispatchEvent(new MouseEvent("pointermove", { clientX: x, buttons: 1 })),
      );
    }
    act(
      () => void document.dispatchEvent(new MouseEvent("pointerup", { clientX: 40, buttons: 0 })),
    );

    expect(previews.length).toBeGreaterThan(1);
    expect(commits).toEqual([40]);
    expect(trackCalls).toBe(1);
  });

  it("aborts a drag on right-click and restores the starting value", () => {
    const commits: number[] = [];
    let trackCalls = 0;

    const host = render(
      <Slider
        label="Opacity"
        value={10}
        min={0}
        max={100}
        onCommit={(n) => commits.push(n)}
        onTrack={() => {
          trackCalls += 1;
        }}
      />,
    );
    const control = host.querySelector("[data-slider-control]")!;
    stubRect(control);

    fire(control, "pointerdown", { clientX: 10, button: 0 });
    act(
      () => void document.dispatchEvent(new MouseEvent("pointermove", { clientX: 60, buttons: 1 })),
    );
    fire(control, "contextmenu", { clientX: 60, button: 2 });
    act(
      () => void document.dispatchEvent(new MouseEvent("pointermove", { clientX: 90, buttons: 1 })),
    );
    act(
      () => void document.dispatchEvent(new MouseEvent("pointerup", { clientX: 90, buttons: 0 })),
    );

    const input = host.querySelector<HTMLInputElement>('input[type="range"]')!;
    expect(input.value).toBe("10");
    expect(commits.at(-1) ?? 10).toBe(10);
    expect(trackCalls).toBe(0);
  });

  it("steps on ArrowRight keyboard input", () => {
    const commits: number[] = [];
    const host = render(
      <Slider
        label="Opacity"
        value={10}
        min={0}
        max={100}
        onCommit={(n) => commits.push(n)}
      />,
    );
    const input = host.querySelector<HTMLInputElement>('input[type="range"]')!;
    fire(input, "keydown", { key: "ArrowRight" });
    fire(input, "keydown", { key: "ArrowRight" });
    fire(input, "keydown", { key: "ArrowRight" });

    expect(commits).toEqual([11, 12, 13]);
  });

  it("supports dual-thumb range mode with keyboard stepping and disabled state", () => {
    const commits: Array<[number, number]> = [];
    const host = render(
      <Slider
        range
        label="价格区间"
        thumbLabels={["最低值", "最高值"]}
        value={[20, 50]}
        min={0}
        max={100}
        onCommit={(next) => commits.push(next)}
      />,
    );

    const root = host.querySelector('[data-odui-component="slider"]')!;
    expect(root.getAttribute("data-range")).toBe("true");
    const inputs = [...host.querySelectorAll<HTMLInputElement>('input[type="range"]')];
    expect(inputs).toHaveLength(2);
    expect(inputs.map((input) => input.value)).toEqual(["20", "50"]);
    expect(inputs.map((input) => input.getAttribute("aria-label"))).toEqual(["最低值", "最高值"]);

    fire(inputs[0], "keydown", { key: "ArrowRight" });
    fire(inputs[1], "keydown", { key: "ArrowLeft" });
    expect(commits).toEqual([
      [21, 50],
      [21, 49],
    ]);

    const disabledHost = render(
      <Slider
        range
        disabled
        label="禁用区间"
        value={[20, 50]}
        min={0}
        max={100}
        onCommit={() => {}}
      />,
    );
    expect(disabledHost.querySelector('[data-odui-component="slider"]')?.getAttribute("data-disabled")).toBe("true");
    for (const input of disabledHost.querySelectorAll<HTMLInputElement>('input[type="range"]')) {
      expect(input.disabled).toBe(true);
    }
  });
});

describe("Goo sliders", () => {
  it.each(["pointerup", "pointercancel"])(
    "keeps pointer focus quiet after %s until keyboard input or blur",
    (end) => {
      const host = render(<><GooSlider /><GooLiquid /></>);
      for (const handle of host.querySelectorAll<HTMLElement>('[role="slider"]')) {
        const root = handle.closest('[data-odui-component="slider"]')!;
        fire(root, "pointerdown", { button: 0, clientX: 40 });
        expect(root.hasAttribute("data-active")).toBe(true);
        expect(handle.hasAttribute("data-pointer-focus")).toBe(true);
        fire(root, end);
        expect(root.hasAttribute("data-active")).toBe(false);
        expect(document.activeElement).toBe(handle);
        expect(handle.hasAttribute("data-pointer-focus")).toBe(true);

        fire(handle, "keydown", { key: "ArrowRight" });
        expect(handle.hasAttribute("data-pointer-focus")).toBe(false);
        fire(root, "pointerdown", { button: 0, clientX: 40 });
        fire(root, end);
        act(() => handle.blur());
        expect(handle.hasAttribute("data-pointer-focus")).toBe(false);
      }
    },
  );

  it("keeps the focus rings keyboard-only and suppresses the liquid ring during drag", () => {
    const css = readFileSync(path.join(import.meta.dirname, "../src/goo-slider.css"), "utf8");
    expect(css).not.toContain(".odui-gs__handle:focus::before");
    expect(css).toContain(".odui-gs__handle:focus-visible:not([data-pointer-focus])::before");
    expect(css).toContain('.odui-gs__handle[data-preview-state="focus"]::before');
    expect(css).not.toMatch(/\.odui-gl:focus\s*\{/);
    expect(css).toContain(".odui-gl:focus-visible:not([data-pointer-focus], [data-active])");
    expect(css).toContain('.odui-gl[data-preview-state="focus"]:not([data-active])');
    const host = render(
      <>
        <GooSlider data-preview-state="focus" />
        <GooLiquid data-preview-state="focus" />
      </>,
    );
    expect(host.querySelectorAll('[role="slider"][data-preview-state="focus"]')).toHaveLength(2);
  });

  it("renders GooSlider, injects SVG goo filters, and handles keyboard updates", () => {
    const changes: number[] = [];
    const host = render(
      <GooSlider defaultValue={50} min={0} max={100} label="液态数值" onValueChange={(v) => changes.push(v)} />,
    );

    const root = host.querySelector('[data-slot="goo-slider"]')!;
    expect(root.getAttribute("data-odui-component")).toBe("slider");
    expect(document.getElementById("odui-goo")).not.toBeNull();
    expect(document.getElementById("odui-goo-sm")).not.toBeNull();

    const handle = root.querySelector('[role="slider"]')!;
    expect(handle.getAttribute("aria-valuenow")).toBe("50");
    fire(handle, "keydown", { key: "ArrowRight" });
    fire(handle, "keydown", { key: "End" });
    fire(handle, "keydown", { key: "Home" });

    expect(changes).toEqual([51, 100, 0]);
    expect(handle.getAttribute("aria-valuenow")).toBe("0");
  });

  it("supports GooRange dual thumbs with clamping and formatted aria-valuetext", () => {
    const changes: Array<[number, number]> = [];
    const host = render(
      <GooRange
        defaultValue={[180, 640]}
        min={0}
        max={1000}
        step={10}
        format={(v) => `$${v}`}
        labels={["最低价", "最高价"]}
        onValueChange={(next) => changes.push(next)}
      />,
    );

    const root = host.querySelector('[data-slot="goo-range"]')!;
    expect(root.getAttribute("data-odui-component")).toBe("slider");
    const handles = [...root.querySelectorAll('[role="slider"]')];
    expect(handles).toHaveLength(2);
    expect(handles[0].getAttribute("aria-valuetext")).toBe("$180");
    expect(handles[1].getAttribute("aria-valuetext")).toBe("$640");

    fire(handles[0], "keydown", { key: "ArrowRight" });
    fire(handles[1], "keydown", { key: "ArrowLeft" });
    expect(changes).toEqual([
      [190, 640],
      [190, 630],
    ]);
    expect(handles[0].getAttribute("aria-valuetext")).toBe("$190");
    expect(handles[1].getAttribute("aria-valuetext")).toBe("$630");

    const disabledChanges: Array<[number, number]> = [];
    const disabledHost = render(
      <GooRange
        disabled
        defaultValue={[180, 640]}
        min={0}
        max={1000}
        onValueChange={(next) => disabledChanges.push(next)}
      />,
    );
    const disabledRoot = disabledHost.querySelector('[data-slot="goo-range"]')!;
    expect(disabledRoot.hasAttribute("data-disabled")).toBe(true);
    const disabledHandle = disabledRoot.querySelector('[role="slider"]')!;
    expect(disabledHandle.getAttribute("aria-disabled")).toBe("true");
    fire(disabledHandle, "keydown", { key: "ArrowRight" });
    expect(disabledChanges).toEqual([]);
  });

  it("supports GooSteps keyboard navigation and step label clicks", () => {
    const changes: Array<[number, string]> = [];
    const steps = ["240p", "480p", "720p", "1080p", "4K"] as const;
    const host = render(
      <GooSteps
        steps={steps}
        defaultValue={3}
        label="画质"
        onValueChange={(index, step) => changes.push([index, step])}
      />,
    );

    const root = host.querySelector('[data-slot="goo-steps"]')!;
    expect(root.getAttribute("data-odui-component")).toBe("slider");
    const handle = root.querySelector('[role="slider"]')!;
    expect(handle.getAttribute("aria-valuetext")).toBe("1080p");

    fire(handle, "keydown", { key: "ArrowRight" });
    expect(changes).toEqual([[4, "4K"]]);

    const labels = [...root.querySelectorAll<HTMLButtonElement>(".odui-gst__label")];
    expect(labels).toHaveLength(5);
    act(() => labels[1].click());
    expect(changes).toEqual([
      [4, "4K"],
      [1, "480p"],
    ]);
    expect(handle.getAttribute("aria-valuetext")).toBe("480p");
  });

  it("supports GooLiquid keyboard updates and toggles data-muted at 0", () => {
    const changes: number[] = [];
    const host = render(
      <GooLiquid defaultValue={2} label="音量" onValueChange={(v) => changes.push(v)} />,
    );

    const root = host.querySelector('[data-slot="goo-liquid"]')!;
    expect(root.getAttribute("data-odui-component")).toBe("slider");
    expect(root.hasAttribute("data-muted")).toBe(false);

    fire(root, "keydown", { key: "Home" });
    expect(changes).toEqual([0]);
    expect(root.hasAttribute("data-muted")).toBe(true);
    expect(root.querySelector(".odui-gl__num")?.textContent).toBe("0");

    fire(root, "keydown", { key: "ArrowRight" });
    expect(changes).toEqual([0, 1]);
    expect(root.hasAttribute("data-muted")).toBe(false);
  });

  it("renders all 4 Goo sliders cleanly during SSR", () => {
    const html = renderToString(
      <>
        <GooSlider defaultValue={64} />
        <GooRange defaultValue={[180, 640]} min={0} max={1000} />
        <GooSteps steps={["240p", "480p", "1080p"]} defaultValue={1} />
        <GooLiquid defaultValue={62} />
      </>,
    );
    expect(html).toContain('data-slot="goo-slider"');
    expect(html).toContain('data-slot="goo-range"');
    expect(html).toContain('data-slot="goo-steps"');
    expect(html).toContain('data-slot="goo-liquid"');
  });
});
