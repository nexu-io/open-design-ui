import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, createRef } from "react";
import { renderToString } from "react-dom/server";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Rate, rateSizes } from "../src/rate.js";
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

describe("Rate classes and preview-state parity", () => {
  it("emits only classes defined by the library stylesheet across states and sizes", () => {
    const emitted = new Set<string>();
    const host = mountHost(
      <>
        <Rate defaultValue={3} size="sm" data-preview-state="hover" />
        <Rate defaultValue={2.5} allowHalf size="md" data-preview-state="focus" />
        <Rate defaultValue={5} disabled size="lg" />
      </>,
    );
    for (const el of host.querySelectorAll("*")) {
      for (const cls of el.classList) emitted.add(cls);
    }
    expect(emitted.size).toBeGreaterThan(15);
    expect(unresolved([...emitted])).toEqual([]);
    expect(rateSizes).toEqual({ sm: "size-4", md: "size-6", lg: "size-8" });
  });

  it("pairs preview styles with real hover, active, and focus-visible states", () => {
    const host = mountHost(<Rate defaultValue={5} data-preview-state="focus" />);
    const root = host.querySelector('[data-slot="rate"]')!;
    const stars = [...host.querySelectorAll<HTMLButtonElement>('[data-slot="rate-star"]')];

    expect(root.getAttribute("data-odui-component")).toBe("rate");
    expect(stars).toHaveLength(5);

    for (const star of stars) {
      expect(star.dataset.previewState).toBe("focus");
      const classes = [...star.classList];
      for (const state of ["hover", "active", "focus"] as const) {
        const real = state === "focus" ? "focus-visible" : state;
        const utilities = (prefix: string) =>
          classes
            .filter((cls) => cls.startsWith(prefix) || cls.startsWith(`enabled:${prefix}`))
            .map((cls) => cls.slice(cls.lastIndexOf(":") + 1))
            .sort();
        const preview = utilities(`data-[preview-state=${state}]:`);
        expect(preview.length).toBeGreaterThan(0);
        expect(preview).toEqual(utilities(`${real}:`));
      }
    }
  });
});

describe("Rate behaviour and accessibility", () => {
  it("selects on click, clears on repeat click when allowClear is enabled, and previews on hover", () => {
    const onChange = vi.fn();
    const onHoverChange = vi.fn();
    const host = mountHost(<Rate onChange={onChange} onHoverChange={onHoverChange} />);
    const root = host.querySelector<HTMLDivElement>('[data-slot="rate"]')!;
    const stars = [...host.querySelectorAll<HTMLButtonElement>('[data-slot="rate-star"]')];

    expect(stars.map((s) => s.dataset.state)).toEqual(["empty", "empty", "empty", "empty", "empty"]);

    act(() => {
      stars[3].dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    });
    expect(onHoverChange).toHaveBeenLastCalledWith(4);
    expect(stars.map((s) => s.dataset.state)).toEqual(["full", "full", "full", "full", "empty"]);

    act(() => {
      root.dispatchEvent(new MouseEvent("mouseout", { bubbles: true }));
    });
    expect(onHoverChange).toHaveBeenLastCalledWith(0);
    expect(stars.map((s) => s.dataset.state)).toEqual(["empty", "empty", "empty", "empty", "empty"]);

    act(() => stars[2].click());
    expect(onChange).toHaveBeenLastCalledWith(3);
    expect(stars.map((s) => s.dataset.state)).toEqual(["full", "full", "full", "empty", "empty"]);
    expect(stars[2].getAttribute("aria-checked")).toBe("true");

    act(() => stars[2].click());
    expect(onChange).toHaveBeenLastCalledWith(0);
    expect(stars.map((s) => s.dataset.state)).toEqual(["empty", "empty", "empty", "empty", "empty"]);
  });

  it("supports keyboard navigation, half stars, disabled state, ref forwarding, and SSR", () => {
    const ref = createRef<HTMLDivElement>();
    const onChange = vi.fn();
    const host = mountHost(
      <Rate ref={ref} allowHalf defaultValue={2.5} onChange={onChange} tooltips={["1", "2", "3", "4", "5"]} />,
    );
    const root = host.querySelector<HTMLDivElement>('[data-slot="rate"]')!;
    const stars = [...host.querySelectorAll<HTMLButtonElement>('[data-slot="rate-star"]')];

    expect(ref.current).toBe(root);
    expect(stars.map((s) => s.dataset.state)).toEqual(["full", "full", "half", "empty", "empty"]);
    expect(stars[2].getAttribute("aria-label")).toBe("3");

    act(() => {
      stars[2].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    expect(onChange).toHaveBeenLastCalledWith(3);
    expect(stars.map((s) => s.dataset.state)).toEqual(["full", "full", "full", "empty", "empty"]);

    act(() => {
      stars[2].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    });
    expect(onChange).toHaveBeenLastCalledWith(0);

    act(() => {
      stars[0].dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    });
    expect(onChange).toHaveBeenLastCalledWith(5);

    const disabledChange = vi.fn();
    const disabledHost = mountHost(
      <Rate defaultValue={4} disabled onChange={disabledChange} data-preview-state="hover" />,
    );
    const disabledStars = [
      ...disabledHost.querySelectorAll<HTMLButtonElement>('[data-slot="rate-star"]'),
    ];
    expect(disabledStars[0].disabled).toBe(true);
    expect(disabledStars[0].dataset.previewState).toBeUndefined();
    act(() => disabledStars[0].click());
    expect(disabledChange).not.toHaveBeenCalled();

    const html = renderToString(<Rate defaultValue={5} />);
    expect(html).toContain('data-odui-component="rate"');
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('data-state="full"');
  });
});
