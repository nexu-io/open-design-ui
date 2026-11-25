import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Slider } from "../src/slider.js";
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
});
