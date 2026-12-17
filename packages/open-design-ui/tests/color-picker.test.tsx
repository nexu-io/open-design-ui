import { readFileSync } from "node:fs";
import path from "node:path";
import { act } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { ColorPicker } from "../src/color-picker.js";
import { cleanupMounted, mountHost, trackedRoot } from "./mountHost.js";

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

function selectLibrary(label: string) {
  const select = document.querySelector<HTMLSelectElement>('[aria-label="色板"]')!;
  const option = Array.from(select.options).find((item) => item.textContent === label)!;
  act(() => {
    select.value = option.value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

it.each([false, true])(
  "defers sampling and bounds traversal (defaultOpen=%s)",
  async (defaultOpen) => {
    const page = fixture();
    for (let i = 0; i < 300; i++) {
      // Non-matching nodes must count toward the same bound on a sparse page.
      if (defaultOpen && i % 2) {
        page.append(document.createElement("div"));
        continue;
      }
      const span = document.createElement("span");
      span.style.color = "rgb(1, 2, 3)";
      page.append(span);
    }
    const styles = vi.spyOn(globalThis, "getComputedStyle");
    const sampled = () => styles.mock.calls.filter(([node]) => node.parentElement === page);
    const host = mountHost(<ColorPicker defaultOpen={defaultOpen} />);
    if (!defaultOpen) await act(async () => host.querySelector("button")!.click());
    const library = document.querySelector<HTMLSelectElement>('[aria-label="色板"]')!;
    expect(library.options[library.selectedIndex].textContent).toBe("常用颜色");
    expect(document.querySelectorAll(".odui-cp-swatches button")).toHaveLength(36);
    selectLibrary("最近使用");
    expect(sampled()).toHaveLength(0);
    selectLibrary("在此页面");
    const initialCount = sampled().length;
    expect(initialCount).toBeGreaterThan(0);
    selectLibrary("常用颜色");
    selectLibrary("在此页面");
    expect(sampled()).toHaveLength(initialCount);
    expect(sampled().length).toBeLessThanOrEqual(defaultOpen ? 100 : 200);
    expect(document.querySelectorAll('.odui-cp-swatches [aria-label="#010203"]')).toHaveLength(1);
  }
);

it("stops reading styles as soon as 36 distinct page colors have been found", async () => {
  const page = fixture();
  for (let i = 1; i <= 60; i++) {
    const sample = document.createElement("p");
    sample.style.color = `rgb(${i}, 1, 2)`;
    sample.style.backgroundColor = `rgb(${i}, 3, 4)`;
    page.append(sample);
  }
  const styles = vi.spyOn(globalThis, "getComputedStyle");
  const change = vi.fn();
  const host = mountHost(<ColorPicker onValueChange={change} />);
  await act(async () => host.querySelector("button")!.click());
  selectLibrary("在此页面");
  expect(document.querySelectorAll(".odui-cp-swatches button")).toHaveLength(36);
  expect(
    styles.mock.calls.filter(([node]) => node.parentElement === page).length
  ).toBeLessThanOrEqual(18);
  act(() => document.querySelector<HTMLButtonElement>('[aria-label="#010102"]')!.click());
  expect(change).toHaveBeenCalledWith("#010102");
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
    expect(
      document.querySelector<HTMLElement>(".odui-cp-hue")?.style.getPropertyValue("--spectrum")
    ).toBe("#FF0000, #FFFF00, #00FF00, #00FFFF, #0000FF, #FF00FF, #FF0000");
  }
);

it("uses theme colors and pairs every interactive selector with its preview state", () => {
  const css = readFileSync(path.join(import.meta.dirname, "../src/color-picker.css"), "utf8");
  expect(css).not.toMatch(/#[\da-f]{3,8}\b|\b(?:rgba?|hsla?)\(|\[data-theme/i);
  expect(css).toContain("background: var(--od-raised)");
  expect(css).toContain("outline-color: var(--od-neutral-n9)");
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
