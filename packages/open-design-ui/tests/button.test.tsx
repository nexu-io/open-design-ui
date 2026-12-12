import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { Button, type ButtonSize, type ButtonVariant } from "../src/button.js";
import { IconButton } from "../src/icon-button.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const VARIANTS: ButtonVariant[] = ["primary", "secondary", "danger", "ghost"];
const SIZES: ButtonSize[] = ["sm", "md", "lg"];

afterEach(cleanupMounted);

function classesOf(host: HTMLElement, selector = "button"): string[] {
  const el = host.querySelector(selector);
  if (!el) throw new Error(`nothing matched ${selector}`);
  return [...el.classList];
}

const SRC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src");
const require = createRequire(import.meta.url);
const TAILWIND_DIR = path.dirname(require.resolve("tailwindcss/package.json"));

async function loadStylesheet(id: string, base: string) {
  let file: string;
  if (id === "tailwindcss") file = path.join(TAILWIND_DIR, "index.css");
  else if (id.startsWith("tailwindcss/")) file = path.join(TAILWIND_DIR, id.slice("tailwindcss/".length));
  else file = path.resolve(base, id);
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

describe("Button and IconButton classes", () => {
  it("emits only classes defined by the library stylesheet", () => {
    const emitted = new Set<string>();
    for (const variant of VARIANTS) {
      for (const size of SIZES) {
        const host = mountHost(
          <>
            <Button variant={variant} size={size}>
              Export
            </Button>
            <IconButton variant={variant} size={size} icon={null} aria-label="Zoom out" />
          </>,
        );
        for (const el of host.querySelectorAll("button")) {
          for (const cls of el.classList) emitted.add(cls);
        }
        cleanupMounted();
      }
    }

    expect(emitted.size).toBeGreaterThan(20);
    expect(unresolved([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["bg-not-a-token", "text-step-999"])).toEqual([
      "bg-not-a-token",
      "text-step-999",
    ]);
  });

  it("lets a caller's type size override the default size class", () => {
    const classes = classesOf(mountHost(<Button size="md" className="text-step-11" />));

    expect(classes).toContain("text-step-11");
    expect(classes).not.toContain("text-step-12");
  });

  it("keeps every interactive state paired with data-preview-state", () => {
    const realPrefix = {
      hover: ["enabled:hover:", "hover:"],
      active: ["enabled:active:", "active:"],
      focus: ["focus-visible:"],
    };

    for (const variant of VARIANTS) {
      const classes = classesOf(mountHost(<Button variant={variant}>Export</Button>));
      cleanupMounted();

      for (const [state, prefixes] of Object.entries(realPrefix)) {
        const previewPrefix = `data-[preview-state=${state}]:`;
        const preview = classes
          .filter((cls) => cls.startsWith(previewPrefix))
          .map((cls) => cls.slice(previewPrefix.length));
        const real = classes
          .filter((cls) => prefixes.some((prefix) => cls.startsWith(prefix)))
          .map((cls) => cls.slice(cls.lastIndexOf(":") + 1));

        expect([...preview].sort(), `${variant} ${state}`).toEqual([...real].sort());
        expect(preview.length, `${variant} ${state}`).toBeGreaterThan(0);
      }
    }
  });

  it("uses a motion token that zeroes itself under prefers-reduced-motion", () => {
    expect(classesOf(mountHost(<Button>Export</Button>))).toContain("duration-press");
    expect(compileLibraryCss(["duration-press"])).toMatch(
      /\.duration-press \{[\s\S]*?prefers-reduced-motion: reduce[\s\S]*?transition-duration: 0ms/,
    );
  });
});

describe("Button and IconButton behaviour", () => {
  it("keeps keyboard focus without imposing dimensions on variant=plain", () => {
    const host = mountHost(
      <>
        <Button variant="plain" className="text-left">
          Read paragraph
        </Button>
        <IconButton variant="plain" className="size-4" aria-label="Reset" icon={<svg />} />
      </>,
    );
    const [text, icon] = host.querySelectorAll("button");
    for (const control of [text, icon]) {
      expect(control.classList.contains("focus-visible:outline-accent")).toBe(true);
      expect(control.className).not.toMatch(/(?:h-ctl|size-ctl|whitespace-nowrap|inline-flex)/);
    }
    expect(text.classList.contains("text-left")).toBe(true);
    expect(icon.classList.contains("size-4")).toBe(true);
  });

  it("exposes data-odui-component and data-slot attributes", () => {
    const host = mountHost(
      <>
        <Button>Save</Button>
        <IconButton aria-label="Mute" icon={<svg />} />
      </>,
    );
    const [btn, iconBtn] = host.querySelectorAll("button");
    expect(btn.getAttribute("data-odui-component")).toBe("button");
    expect(btn.getAttribute("data-slot")).toBe("button");
    expect(iconBtn.getAttribute("data-odui-component")).toBe("icon-button");
    expect(iconBtn.getAttribute("data-slot")).toBe("icon-button");
  });

  it("lets callers override data-slot while preserving data-odui-component", () => {
    const host = mountHost(
      <>
        <Button data-slot="featured" data-odui-component="custom-button">
          Featured
        </Button>
        <Button data-slot={2}>Slot 2</Button>
        <IconButton
          aria-label="Mute"
          icon={<svg />}
          data-slot="compact"
          data-odui-component="custom-icon-button"
        />
      </>,
    );
    const [featuredBtn, indexedBtn, compactIconBtn] = host.querySelectorAll("button");
    expect(featuredBtn.getAttribute("data-slot")).toBe("featured");
    expect(featuredBtn.getAttribute("data-odui-component")).toBe("button");
    expect(indexedBtn.getAttribute("data-slot")).toBe("2");
    expect(indexedBtn.getAttribute("data-odui-component")).toBe("button");
    expect(compactIconBtn.getAttribute("data-slot")).toBe("compact");
    expect(compactIconBtn.getAttribute("data-odui-component")).toBe("icon-button");
  });

  it("does not fire a disabled click and sets aria-disabled", () => {
    let clicks = 0;
    const host = mountHost(
      <Button disabled onClick={() => (clicks += 1)}>
        Export
      </Button>,
    );
    const button = host.querySelector("button")!;

    act(() => button.click());

    expect(clicks).toBe(0);
    expect(button.getAttribute("aria-disabled")).toBe("true");
  });

  it("still fires a click while data-preview-state is forced", () => {
    let clicks = 0;
    const host = mountHost(
      <Button data-preview-state="hover" onClick={() => (clicks += 1)}>
        Export
      </Button>,
    );
    const button = host.querySelector("button")!;

    act(() => button.click());

    expect(clicks).toBe(1);
    expect(button.getAttribute("data-preview-state")).toBe("hover");
  });

  it("disables a loading Button and marks disabled IconButton for assistive tech", () => {
    const host = mountHost(
      <>
        <Button loading>Save</Button>
        <IconButton aria-label="Undo" icon={<svg />} disabled />
      </>,
    );
    const [loadingBtn, disabledIconBtn] = host.querySelectorAll("button");

    expect(loadingBtn.disabled).toBe(true);
    expect(loadingBtn.getAttribute("aria-disabled")).toBe("true");
    expect(disabledIconBtn.disabled).toBe(true);
    expect(disabledIconBtn.getAttribute("aria-disabled")).toBe("true");
  });

  it("keeps label and shortcut as direct flex children", () => {
    const host = mountHost(
      <Button size="md">
        <span>Export</span>
        <kbd>⌘E</kbd>
      </Button>,
    );
    const button = host.querySelector("button");
    expect(Array.from(button?.children ?? []).map((child) => child.tagName)).toEqual([
      "SPAN",
      "KBD",
    ]);
  });
});
