import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, createRef } from "react";
import { renderToString } from "react-dom/server";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Radio } from "../src/radio.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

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

describe("Radio classes and preview-state parity", () => {
  it("emits only classes defined by the library stylesheet", () => {
    const emitted = new Set<string>();
    const host = mountHost(
      <>
        <Radio data-preview-state="focus">Radio</Radio>
        <Radio defaultChecked disabled>
          Disabled
        </Radio>
      </>,
    );
    for (const el of host.querySelectorAll("*")) {
      for (const cls of el.classList) emitted.add(cls);
    }
    expect(emitted.size).toBeGreaterThan(15);
    expect(unresolved([...emitted])).toEqual([]);
  });

  it("pairs preview styles with real active and focus-visible states and uses semantic tokens", () => {
    const host = mountHost(<Radio data-preview-state="focus">Radio</Radio>);
    const label = host.querySelector('[data-slot="radio"]')!;
    const input = host.querySelector<HTMLInputElement>('input[type="radio"]')!;
    const indicator = input.nextElementSibling!;

    expect(label.getAttribute("data-odui-component")).toBe("radio");
    expect(input.dataset.previewState).toBe("focus");
    expect(indicator.classList.contains("rounded-full")).toBe(true);
    expect(indicator.classList.contains("border-outline-border")).toBe(true);
    expect(indicator.classList.contains("peer-checked:border-(--od-brand)")).toBe(true);
    expect(indicator.classList.contains("peer-checked:bg-(--od-brand)")).toBe(true);
    expect(indicator.classList.contains("peer-checked:text-(--od-on-brand)")).toBe(true);

    const classes = [...indicator.classList];
    for (const state of ["hover", "active", "focus"] as const) {
      const real = state === "focus" ? "focus-visible" : state;
      const utilities = (prefix: string) =>
        classes
          .filter((cls) => cls.startsWith(prefix) || cls.startsWith(`peer-enabled:${prefix}`))
          .map((cls) => cls.slice(cls.lastIndexOf(":") + 1))
          .sort();
      const preview = utilities(`peer-data-[preview-state=${state}]:`);
      if (state === "hover") expect(preview).toHaveLength(0);
      else expect(preview.length).toBeGreaterThan(0);
      expect(preview).toEqual(utilities(`peer-${real}:`));
    }
  });
});

describe("Radio behaviour and accessibility", () => {
  it("selects on click, supports mutually exclusive groups, disabled state, ref forwarding, and SSR", () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();

    const host = mountHost(
      <div>
        <Radio ref={ref} name="choice" value="a" onChange={onChange}>
          Option A
        </Radio>
        <Radio name="choice" value="b" defaultChecked>
          Option B
        </Radio>
        <Radio name="choice" value="c" disabled data-preview-state="focus">
          Option C
        </Radio>
      </div>,
    );

    const [a, b, c] = [...host.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
    expect(ref.current).toBe(a);
    expect(a.checked).toBe(false);
    expect(b.checked).toBe(true);
    expect(c.disabled).toBe(true);
    expect(c.dataset.previewState).toBeUndefined();
    const disabledIndicator = c.nextElementSibling!;
    expect(disabledIndicator.classList.contains("bg-disabled")).toBe(true);
    expect(disabledIndicator.classList.contains("border-transparent")).toBe(true);
    expect(disabledIndicator.classList.contains("border-outline-border")).toBe(false);

    act(() => a.click());
    expect(a.checked).toBe(true);
    expect(b.checked).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(1);

    const html = renderToString(<Radio defaultChecked>Radio</Radio>);
    expect(html).toContain('data-odui-component="radio"');
    expect(html).toContain('type="radio"');
    expect(html).toContain("checked");
  });
});
