import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, createRef } from "react";
import { renderToString } from "react-dom/server";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Switch } from "../src/switch.js";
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

describe("Switch classes and preview-state parity", () => {
  it("emits only classes defined by the library stylesheet", () => {
    const emitted = new Set<string>();
    const host = mountHost(
      <>
        <Switch data-preview-state="focus">Switch</Switch>
        <Switch defaultChecked disabled aria-label="Disabled" />
        <Switch checkedChildren="On" uncheckedChildren="Off" aria-label="Content" />
        <Switch size="lg" checkedChildren="On" uncheckedChildren="Off" aria-label="Large" />
      </>,
    );
    for (const el of host.querySelectorAll("*")) {
      for (const cls of el.classList) emitted.add(cls);
    }
    expect(emitted.size).toBeGreaterThan(15);
    expect(unresolved([...emitted])).toEqual([]);
  });

  it("pairs preview styles with real active and focus-visible states", () => {
    const host = mountHost(<Switch aria-label="Switch" data-preview-state="focus" />);
    const input = host.querySelector<HTMLInputElement>('[role="switch"]')!;
    const classes = [...input.nextElementSibling!.classList];

    expect(host.querySelector('[data-slot="switch"]')!.getAttribute("data-odui-component")).toBe(
      "switch",
    );
    expect(input.dataset.previewState).toBe("focus");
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

describe("Switch behaviour and accessibility", () => {
  it("toggles on click and forwards the ref and accessible name", () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    const host = mountHost(<Switch ref={ref} aria-label="Notifications" onChange={onChange} />);
    const input = host.querySelector<HTMLInputElement>('input[type="checkbox"][role="switch"]')!;

    expect(ref.current).toBe(input);
    expect(input.getAttribute("aria-label")).toBe("Notifications");
    expect(input.checked).toBe(false);
    act(() => input.click());
    expect(input.checked).toBe(true);
    act(() => input.click());
    expect(input.checked).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("respects controlled state and toggles from its visible label", () => {
    const onChange = vi.fn();
    const host = mountHost(
      <Switch checked={false} onChange={onChange}>
        Notifications
      </Switch>,
    );
    act(() => host.querySelector("label")!.click());
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(host.querySelector("input")!.checked).toBe(false);
  });

  it("renders decorative on and off content only when provided", () => {
    const host = mountHost(
      <Switch checkedChildren="On" uncheckedChildren={0} aria-label="Notifications" />,
    );
    const on = host.querySelector('[data-slot="switch-checked-content"]')!;
    const off = host.querySelector('[data-slot="switch-unchecked-content"]')!;
    expect(on.textContent).toBe("On");
    expect(off.textContent).toBe("0");
    expect(on.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(off.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(host.querySelector("input")!.hasAttribute("checkedchildren")).toBe(false);

    const plain = mountHost(<Switch aria-label="Plain" />);
    expect(plain.querySelector('[data-slot$="-content"]')).toBeNull();
  });

  it("ignores interaction and preview state when disabled, and renders on the server", () => {
    const onChange = vi.fn();
    const host = mountHost(
      <Switch disabled aria-label="Off" data-preview-state="focus" onChange={onChange} />,
    );
    const input = host.querySelector("input")!;
    act(() => input.click());
    expect(input.checked).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
    expect(input.dataset.previewState).toBeUndefined();

    const html = renderToString(<Switch defaultChecked aria-label="On" />);
    expect(html).toContain('role="switch"');
    expect(html).toContain("checked");
  });
});

describe("Switch size", () => {
  it("defaults to a 24px track and renders a 28px track for lg", () => {
    const host = mountHost(
      <>
        <Switch aria-label="Default" />
        <Switch size="lg" aria-label="Large" />
      </>,
    );
    const [md, lg] = host.querySelectorAll('[data-slot="switch"]');
    expect(md.getAttribute("data-size")).toBe("md");
    expect(lg.getAttribute("data-size")).toBe("lg");
    expect(md.querySelector('[aria-hidden="true"]')!.classList).toContain("h-6");
    expect(lg.querySelector('[aria-hidden="true"]')!.classList).toContain("h-7");
  });
});
