import { readFileSync } from "node:fs";
import path from "node:path";
import { act, useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { ColorPicker } from "../src/color-picker.js";
import { cleanupMounted, mountHost, trackedRoot } from "./mountHost.js";

const css = readFileSync(path.join(import.meta.dirname, "../src/color-picker.css"), "utf8");

afterEach(() => {
  cleanupMounted();
  document.querySelectorAll("[data-picker-fixture]").forEach((node) => node.remove());
  vi.restoreAllMocks();
});

function fixture() {
  const host = document.createElement("div");
  host.dataset.pickerFixture = "";
  document.body.prepend(host);
  return host;
}

it.each([false, true])(
  "shows only common swatches without sampling the page (defaultOpen=%s)",
  async (defaultOpen) => {
    const page = fixture();
    const sample = document.createElement("span");
    sample.style.color = "rgb(1, 2, 3)";
    page.append(sample);
    const styles = vi.spyOn(globalThis, "getComputedStyle");
    const change = vi.fn();
    const host = mountHost(<ColorPicker onValueChange={change} defaultOpen={defaultOpen} />);
    if (!defaultOpen) await act(async () => host.querySelector("button")!.click());
    const palette = document.querySelector('[role="group"][aria-label="常用颜色"]')!;
    expect(palette.querySelectorAll("button")).toHaveLength(36);
    expect(document.querySelector('[aria-label="色板"]')).toBeNull();
    expect(styles.mock.calls.some(([node]) => node === sample)).toBe(false);
    const swatch = palette.querySelector<HTMLButtonElement>('[aria-label="#00FF08"]')!;
    act(() => swatch.click());
    expect(change).toHaveBeenCalledWith("#00FF08");
    expect(swatch.getAttribute("aria-pressed")).toBe("true");
  }
);

it("keeps the panel and the four rows of swatches free of scroll containers", () => {
  const style = document.createElement("style");
  style.textContent = css;
  fixture().append(style);
  mountHost(<ColorPicker defaultOpen defaultValue="#00FF08" />);
  const panel = document.querySelector(".odui-cp-panel")!;
  const swatches = panel.querySelector(".odui-cp-swatches")!;
  expect(getComputedStyle(panel).width).toBe("264px");
  expect(getComputedStyle(swatches).gridTemplateColumns).toMatch(/^repeat\(9,/);
  for (const element of [panel, swatches]) {
    const { overflow, overflowX, overflowY } = getComputedStyle(element);
    expect([overflow, overflowX, overflowY].join(" ")).not.toMatch(/auto|scroll|hidden/);
  }
});

it("switches formats without closing the picker or changing its value", async () => {
  const change = vi.fn();
  const host = mountHost(<ColorPicker defaultValue="#FF0000" onValueChange={change} />);
  await act(async () => host.querySelector("button")!.click());
  const trigger = document.querySelector<HTMLButtonElement>('[aria-label="颜色格式，Hex"]')!;
  await act(async () => trigger.click());
  const items = document.querySelectorAll<HTMLElement>('[role="menuitemradio"]');
  expect(Array.from(items, (item) => item.textContent)).toEqual(["Hex", "RGB", "HSL"]);
  expect(items[0].getAttribute("aria-checked")).toBe("true");
  await act(async () => items[1].click());
  expect(trigger.getAttribute("aria-label")).toBe("颜色格式，RGB");
  expect(document.querySelector<HTMLInputElement>('[aria-label="红"]')?.value).toBe("255");
  expect(host.querySelector("button")?.getAttribute("aria-expanded")).toBe("true");
  expect(change).not.toHaveBeenCalled();
});

it("closes when disabled and stays closed after re-enabling without changing control mode", async () => {
  const error = vi.spyOn(console, "error");
  const warn = vi.spyOn(console, "warn");
  const host = fixture();
  const root = trackedRoot(host);
  const render = (disabled: boolean) =>
    act(async () => root.render(<ColorPicker defaultOpen disabled={disabled} />));
  await render(false);
  const trigger = host.querySelector("button")!;
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  await render(true);
  expect(trigger.disabled).toBe(true);
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  await render(false);
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  await act(async () => trigger.click());
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect([...error.mock.calls, ...warn.mock.calls].flat().join(" ")).not.toMatch(/controlled/i);
});

it.each([{ className: "dark" }, { "data-theme": "dark" }])(
  "carries a nested theme into the portal for %o",
  async (scope) => {
    const host = mountHost(
      <section {...scope}>
        <ColorPicker />
      </section>
    );
    await act(async () => host.querySelector("button")!.click());
    expect(document.querySelector(".odui-cp-panel")?.closest('[data-theme="dark"]')).toBeTruthy();
    const format = document.querySelector<HTMLButtonElement>('[aria-label="颜色格式，Hex"]')!;
    await act(async () => format.click());
    expect(document.querySelector('[role="menu"]')?.closest('[data-theme="dark"]')).toBeTruthy();
    expect(
      document.querySelector<HTMLElement>(".odui-cp-hue")?.style.getPropertyValue("--spectrum")
    ).toBe("#FF0000, #FFFF00, #00FF00, #00FFFF, #0000FF, #FF00FF, #FF0000");
  }
);

it("uses theme colors and pairs every interactive selector with its preview state", () => {
  expect(css).not.toMatch(/#[\da-f]{3,8}\b|\b(?:rgba?|hsla?)\(|\[data-theme/i);
  expect(css).toContain("background: var(--od-raised)");
  expect(css).toContain("outline-color: var(--od-outline-border)");
  for (const state of ["hover", "active", "focus"] as const) {
    const host = mountHost(<ColorPicker data-preview-state={state} />);
    expect(host.querySelector("button")?.dataset.previewState).toBe(state);
    cleanupMounted();
    const pseudo = state === "focus" ? ":focus-visible" : ":" + state;
    const rules = css.split("}").filter((rule) => rule.includes(pseudo));
    expect(rules.length).toBeGreaterThan(0);
    for (const rule of rules) expect(rule).toContain(`[data-preview-state="${state}"]`);
  }
});

it("separates onPreview, onCommit, and onCancel across pointer drag, Escape cancel, swatch click, and 3-digit hex", async () => {
  const onValueChange = vi.fn();
  const onPreview = vi.fn();
  const onCommit = vi.fn();
  const onCancel = vi.fn();

  const host = mountHost(
    <ColorPicker
      defaultValue="#0000FF"
      defaultOpen
      onValueChange={onValueChange}
      onPreview={onPreview}
      onCommit={onCommit}
      onCancel={onCancel}
    />
  );

  // Swatch click commits once and clicking the already-selected swatch does not re-commit.
  const swatch = document.querySelector<HTMLButtonElement>('[aria-label="#00FF08"]')!;
  act(() => swatch.click());
  expect(onCommit).toHaveBeenCalledTimes(1);
  expect(onCommit).toHaveBeenLastCalledWith("#00FF08");
  act(() => swatch.click());
  expect(onCommit).toHaveBeenCalledTimes(1);

  // Pointer drag on pad previews during move and commits once on pointerup.
  const pad = document.querySelector<HTMLElement>(".odui-cp-pad")!;
  const captured = new Set<number>();
  pad.setPointerCapture = vi.fn((id: number) => {
    captured.add(id);
  });
  pad.hasPointerCapture = vi.fn((id: number) => captured.has(id));
  pad.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100, x: 0, y: 0, toJSON: () => ({}) });

  onPreview.mockClear();
  onCommit.mockClear();
  act(() => {
    pad.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: 50, clientY: 50, pointerId: 1 }));
    pad.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: 25, clientY: 25, pointerId: 1 }));
  });
  expect(onPreview.mock.calls.length).toBeGreaterThanOrEqual(2);
  expect(onCommit).not.toHaveBeenCalled();

  act(() => {
    pad.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: 25, clientY: 25, pointerId: 1 }));
  });
  expect(onCommit).toHaveBeenCalledTimes(1);

  // Pointer cancel reverts to pre-drag color and calls onCancel without committing.
  const committedAfterDrag = onCommit.mock.calls[0][0];
  onCommit.mockClear();
  act(() => {
    pad.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: 80, clientY: 80, pointerId: 2 }));
    pad.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true, pointerId: 2 }));
  });
  expect(onCancel).toHaveBeenCalledExactlyOnceWith(committedAfterDrag);
  expect(onCommit).not.toHaveBeenCalled();
  expect(host.querySelector("button")?.title).toContain(committedAfterDrag);

  // 3-digit #RGB input commits normalized 6-digit hex on Enter.
  const hexInput = document.querySelector<HTMLInputElement>('[aria-label="十六进制色值"]')!;
  act(() => {
    hexInput.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(hexInput, "#f0a");
    hexInput.dispatchEvent(new Event("input", { bubbles: true }));
  });
  act(() => {
    hexInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  });
  expect(onCommit).toHaveBeenLastCalledWith("#FF00AA");
});

it("supports opaque mode, showSwatches={false}, custom swatches, custom trigger, controlled open, and English labels", async () => {
  const onCommit = vi.fn();

  function ControlledDemo() {
    const [open, setOpen] = useState(false);
    return (
      <ColorPicker
        defaultValue="#FF000080"
        opaque
        swatches={["#112233", "#445566"]}
        open={open}
        onOpenChange={setOpen}
        onCommit={onCommit}
        labels={{
          trigger: "Pick fill color",
          panel: "Fill color picker",
          saturationPad: (sat, bri) => `Saturation ${sat}%, brightness ${bri}%`,
          eyedropper: "Sample screen color",
          nativePicker: "Native color picker",
          hue: "Hue",
          alpha: "Alpha",
          alphaPercent: "Opacity",
          format: (name) => `Color format, ${name}`,
          formatMenu: "Color formats",
          hex: "Hex color",
          red: "Red",
          green: "Green",
          blue: "Blue",
          hslHue: "Hue angle",
          hslSaturation: "Saturation",
          hslLightness: "Lightness",
          swatches: "Brand swatches",
        }}
        trigger={
          <button type="button" data-testid="custom-trigger">
            Custom Trigger
          </button>
        }
      />
    );
  }

  const host = mountHost(<ControlledDemo />);
  const trigger = host.querySelector<HTMLButtonElement>('[data-testid="custom-trigger"]')!;
  expect(document.querySelector(".odui-cp-panel")).toBeNull();
  await act(async () => trigger.click());

  const panel = document.querySelector<HTMLElement>(".odui-cp-panel")!;
  expect(panel.getAttribute("aria-label")).toBe("Fill color picker");
  expect(panel.getAttribute("data-opaque")).toBe("true");
  expect(panel.querySelector('[aria-label="Alpha"]')).toBeNull();
  expect(panel.querySelector('[aria-label="Opacity"]')).toBeNull();
  expect(panel.querySelector<HTMLInputElement>('[aria-label="Hex color"]')?.value).toBe("FF0000");

  const swatches = panel.querySelector('[role="group"][aria-label="Brand swatches"]')!;
  expect(swatches.querySelectorAll("button")).toHaveLength(2);
  expect(panel.textContent).not.toMatch(/[\u4e00-\u9fff]/);

  act(() => swatches.querySelector<HTMLButtonElement>('[aria-label="#445566"]')!.click());
  expect(onCommit).toHaveBeenLastCalledWith("#445566");
  cleanupMounted();

  mountHost(<ColorPicker defaultOpen showSwatches={false} />);
  expect(document.querySelector(".odui-cp-swatches")).toBeNull();
});

it("commits controlled value+onCommit drags without onValueChange, aborts mid-drag Escape, and normalizes FF/opaque swatches", async () => {
  const previews: string[] = [];
  const commits: string[] = [];
  const cancels: string[] = [];

  function ControlledCommitDemo() {
    const [committed, setCommitted] = useState("#0000FF");
    return (
      <ColorPicker
        value={committed}
        defaultOpen
        onPreview={(hex) => previews.push(hex)}
        onCommit={(hex) => {
          commits.push(hex);
          setCommitted(hex);
        }}
        onCancel={(prev) => cancels.push(prev)}
      />
    );
  }

  mountHost(<ControlledCommitDemo />);
  const pad = document.querySelector<HTMLElement>(".odui-cp-pad")!;
  const captured = new Set<number>();
  pad.setPointerCapture = vi.fn((id: number) => {
    captured.add(id);
  });
  pad.hasPointerCapture = vi.fn((id: number) => captured.has(id));
  pad.releasePointerCapture = vi.fn((id: number) => {
    captured.delete(id);
  });
  pad.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100, x: 0, y: 0, toJSON: () => ({}) });

  // Controlled value only updates in onCommit: drag must still commit on pointerup.
  act(() => {
    pad.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: 50, clientY: 50, pointerId: 1 }));
    pad.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: 25, clientY: 25, pointerId: 1 }));
    pad.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: 25, clientY: 25, pointerId: 1 }));
  });
  expect(previews.length).toBeGreaterThanOrEqual(2);
  expect(commits).toHaveLength(1);

  // Escape mid-drag cancels and ignores subsequent pointermove + pointerup.
  const committedBeforeAbort = commits[0];
  act(() => {
    pad.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: 80, clientY: 80, pointerId: 2 }));
    pad.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    pad.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: 10, clientY: 10, pointerId: 2 }));
    pad.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: 10, clientY: 10, pointerId: 2 }));
  });
  expect(cancels).toEqual([committedBeforeAbort]);
  expect(commits).toHaveLength(1);
  expect(pad.releasePointerCapture).toHaveBeenCalledWith(2);
  cleanupMounted();

  // Controlled 8-digit full-opacity #000000FF preserves hue edits, and swatches deduplicate/normalize.
  mountHost(
    <ColorPicker
      value="#FF0000FF"
      defaultOpen
      opaque
      swatches={["#FF000080", "#f00", "#FF0000FF"]}
    />
  );
  const swatches = document.querySelectorAll<HTMLButtonElement>(".odui-cp-swatches button");
  expect(swatches).toHaveLength(1);
  expect(swatches[0].getAttribute("aria-label")).toBe("#FF0000");
  expect(swatches[0].getAttribute("aria-pressed")).toBe("true");
});
