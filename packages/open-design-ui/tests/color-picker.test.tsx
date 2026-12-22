import { readFileSync } from "node:fs";
import path from "node:path";
import { act } from "react";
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
