import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { Button, buttonIconSizes, type ButtonSize, type ButtonVariant } from "../src/button.js";
import { IconButton, iconSizes, iconSizeStyles } from "../src/icon-button.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const STYLED_VARIANTS: ButtonVariant[] = ["primary", "secondary", "outline", "danger", "ghost"];
const SIZES: ButtonSize[] = ["xxs", "xs", "sm", "md", "lg"];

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

function undefinedCssVars(candidates: string[]): string[] {
  const tokensCss = readFileSync(path.join(SRC_DIR, "tokens.css"), "utf8");
  const missing: string[] = [];
  for (const candidate of candidates) {
    for (const match of candidate.matchAll(/--[A-Za-z0-9-]+/g)) {
      if (!tokensCss.includes(`${match[0]}:`)) missing.push(match[0]);
    }
  }
  return missing;
}

describe("Button and IconButton classes", () => {
  it("emits only classes defined by the library stylesheet", () => {
    const emitted = new Set<string>();
    for (const variant of STYLED_VARIANTS) {
      for (const size of SIZES) {
        const host = mountHost(
          <>
            <Button variant={variant} size={size} icon={<svg />}>
              Export
            </Button>
            <Button variant={variant} size={size} icon={<svg />} aria-label="Icon only" />
            <Button variant={variant} size={size} loading>
              Saving
            </Button>
            <Button variant={variant} wide icon={<svg />}>
              Continue
            </Button>
            <IconButton variant={variant} size={size} icon={null} aria-label="Zoom out" />
          </>,
        );
        for (const el of host.querySelectorAll("*")) {
          for (const cls of el.classList) emitted.add(cls);
        }
        cleanupMounted();
      }
    }

    const plainHost = mountHost(<Button variant="plain">Plain</Button>);
    for (const el of plainHost.querySelectorAll("*")) {
      for (const cls of el.classList) emitted.add(cls);
    }
    cleanupMounted();

    expect(emitted.size).toBeGreaterThan(30);
    expect(unresolved([...emitted])).toEqual([]);
    expect(undefinedCssVars([...emitted])).toEqual([]);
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
    expect(classes).not.toContain("text-step-14");
  });

  it("uses regular labels with medium emphasis on hover, press and selection", () => {
    const host = mountHost(
      <>
        {STYLED_VARIANTS.map((variant) => (
          <Button key={variant} variant={variant}>Export</Button>
        ))}
        <Button wide icon={<svg />} aria-pressed>Continue</Button>
      </>,
    );
    for (const button of host.querySelectorAll("button")) {
      expect([...button.classList]).toEqual(expect.arrayContaining([
        "font-normal", "enabled:hover:font-medium", "enabled:active:font-medium",
        "aria-pressed:font-medium", "aria-selected:font-medium",
      ]));
      expect(button.classList.contains("font-medium")).toBe(false);
    }
  });

  it("leaves icon-only, unstyled and caller-defined typography intact", () => {
    const host = mountHost(
      <>
        <Button icon={<svg />} aria-label="Add" />
        <Button variant="plain">Plain</Button>
        <Button className="font-semibold">Custom</Button>
      </>,
    );
    const [icon, plain, custom] = host.querySelectorAll("button");
    for (const button of [icon, plain]) {
      expect(button.classList.contains("enabled:hover:font-medium")).toBe(false);
    }
    expect(custom.classList.contains("font-semibold")).toBe(true);
    expect(custom.classList.contains("font-normal")).toBe(false);
  });

  it("sizes text for both weights without repeating the label or custom content", () => {
    const host = mountHost(
      <>
        <Button icon={<svg />}>导出 Export {12}</Button>
        <Button aria-pressed><svg />选择 {12} 项<kbd>⌘K</kbd></Button>
        <Button variant="plain">Plain</Button>
      </>,
    );
    const [text, mixed, plain] = host.querySelectorAll("button");
    const label = text.querySelector<HTMLElement>("[data-label]")!;
    expect(label.dataset.label).toBe("导出 Export 12");
    expect(text.textContent).toBe(label.dataset.label);
    expect(label.classList).toContain("before:font-normal");
    expect(label.classList).toContain("after:font-medium");
    expect(label.classList).toContain("before:invisible");
    expect(label.classList).toContain("after:invisible");
    expect(mixed.querySelectorAll("[data-label]")).toHaveLength(1);
    expect(mixed.querySelector("[data-label]")?.textContent).toBe("选择 12 项");
    expect(mixed.querySelectorAll(":scope > svg, :scope > kbd")).toHaveLength(2);
    expect(plain.querySelector("[data-label]")).toBeNull();
  });

  it("keeps every interactive state paired with data-preview-state", () => {
    const realPrefix = {
      hover: ["enabled:hover:", "hover:"],
      active: ["enabled:active:", "active:"],
      focus: ["focus-visible:"],
    };

    for (const variant of STYLED_VARIANTS) {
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

    // Plain button also maintains focus-visible parity
    const plainClasses = classesOf(mountHost(<Button variant="plain">Plain</Button>));
    const plainPreviewFocus = plainClasses
      .filter((cls) => cls.startsWith("data-[preview-state=focus]:"))
      .map((cls) => cls.slice("data-[preview-state=focus]:".length));
    const plainRealFocus = plainClasses
      .filter((cls) => cls.startsWith("focus-visible:"))
      .map((cls) => cls.slice(cls.lastIndexOf(":") + 1));
    expect([...plainPreviewFocus].sort()).toEqual([...plainRealFocus].sort());
    expect(plainPreviewFocus.length).toBeGreaterThan(0);
  });

  it("uses a motion token that zeroes itself under prefers-reduced-motion", () => {
    expect(classesOf(mountHost(<Button>Export</Button>))).toContain("duration-press");
    expect(compileLibraryCss(["duration-press"])).toMatch(
      /\.duration-press \{[\s\S]*?prefers-reduced-motion: reduce[\s\S]*?transition-duration: 0ms/,
    );
  });
});

describe("Button and IconButton v33 alignment and behaviour", () => {
  it("applies v33 pill geometry, semantic variants, outline border, and disabled tokens", () => {
    const host = mountHost(
      <>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
      </>,
    );
    const [primary, secondary, outline, ghost, danger] = host.querySelectorAll("button");

    for (const el of [primary, secondary, outline, ghost, danger]) {
      expect(el.classList.contains("rounded-full")).toBe(true);
      expect(el.classList.contains("disabled:bg-disabled")).toBe(true);
      expect(el.classList.contains("disabled:text-foreground-disabled")).toBe(true);
      expect(el.classList.contains("disabled:border-transparent")).toBe(true);
      expect(el.classList.contains("disabled:opacity-40")).toBe(false);
      expect(el.classList.contains("focus-visible:outline-ring")).toBe(true);
      expect(el.classList).toContain("enabled:active:translate-y-px");
      expect(el.classList).toContain("data-[preview-state=active]:translate-y-px");
    }

    expect(primary.classList.contains("hf-od-primary")).toBe(true);
    expect(primary.classList.contains("bg-accent")).toBe(true);
    expect(primary.classList.contains("text-on-accent")).toBe(true);
    expect(primary.classList.contains("enabled:hover:bg-accent-hover")).toBe(true);

    expect(secondary.classList.contains("bg-hover")).toBe(true);
    expect(secondary.classList.contains("text-text-0")).toBe(true);

    expect(outline.classList.contains("border-outline-border")).toBe(true);
    expect(outline.classList.contains("enabled:hover:bg-hover")).toBe(true);

    expect(ghost.classList.contains("bg-transparent")).toBe(true);
    expect(danger.classList.contains("bg-danger")).toBe(true);
  });

  it("uses 24/28/32/38px text button heights while retaining wide CTA and circular IconButton sizes", () => {
    expect(iconSizes).toBe(iconSizeStyles);

    const host = mountHost(
      <>
        <Button size="xxs">XXS</Button>
        <Button size="xs">XS</Button>
        <Button size="sm">SM</Button>
        <Button size="md">MD</Button>
        <Button size="lg">LG</Button>
        <Button variant="primary" wide icon={<svg />}>
          Continue with Google
        </Button>
        <IconButton size="xxs" aria-label="XXS icon" icon={<svg />} />
        <IconButton size="xs" aria-label="XS icon" icon={<svg />} />
        <IconButton size="sm" aria-label="SM icon" icon={<svg />} />
        <IconButton size="md" aria-label="MD icon" icon={<svg />} />
        <IconButton size="lg" aria-label="LG icon" icon={<svg />} />
      </>,
    );
    const [xxs, xs, sm, md, lg, wide, iconXxs, iconXs, iconSm, iconMd, iconLg] =
      host.querySelectorAll("button");

    for (const [button, height, padding] of [
      [xxs, "h-ctl-sm", "px-1.5"],
      [xs, "h-ctl-sm", "px-2"],
      [sm, "h-ctl", "px-2"],
      [md, "h-ctl-lg", "px-3"],
      [lg, "h-[38px]", "px-4"],
    ] as const) {
      expect(button.classList).toContain(height);
      expect(button.classList).toContain(padding);
      expect(button.className).not.toMatch(/\bmd:h-/);
    }

    expect(wide.getAttribute("data-wide")).toBe("true");
    expect(wide.classList.contains("w-56")).toBe(true);
    expect(wide.classList.contains("h-12")).toBe(true);
    expect(wide.classList.contains("md:h-9")).toBe(false);
    expect(wide.classList.contains("px-(--Spacing-9)")).toBe(true);
    expect(wide.classList.contains("text-step-16")).toBe(true);

    for (const [el, sizeClass] of [
      [iconXxs, "size-ctl-sm"],
      [iconXs, "size-ctl"],
      [iconSm, "size-8"],
      [iconMd, "size-9"],
      [iconLg, "size-10"],
    ] as const) {
      expect(el.classList.contains("rounded-full")).toBe(true);
      expect(el.classList.contains("p-0")).toBe(true);
      expect(el.classList.contains(sizeClass)).toBe(true);
    }
    expect(iconXxs.classList.contains("[&>svg]:size-3.5")).toBe(true);
  });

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
      expect(control.classList.contains("focus-visible:outline-ring")).toBe(true);
      expect(control.classList.contains("data-[preview-state=focus]:outline-ring")).toBe(true);
      expect(control.className).not.toMatch(
        /(?:h-ctl|size-ctl|size-8|size-9|size-10|whitespace-nowrap|inline-flex)/,
      );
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

  it("sets aria-busy and renders spinner on loading Button including outline loading surface", () => {
    const host = mountHost(
      <>
        <Button loading>Save</Button>
        <Button variant="outline" loading>
          Loading
        </Button>
        <IconButton aria-label="Undo" icon={<svg />} disabled />
      </>,
    );
    const [loadingBtn, outlineLoadingBtn, disabledIconBtn] = host.querySelectorAll("button");

    expect(loadingBtn.disabled).toBe(true);
    expect(loadingBtn.getAttribute("aria-disabled")).toBe("true");
    expect(loadingBtn.getAttribute("aria-busy")).toBe("true");
    expect(loadingBtn.querySelector('[data-slot="button-spinner"]')?.classList.contains("animate-spin")).toBe(
      true,
    );

    expect(outlineLoadingBtn.disabled).toBe(true);
    expect(outlineLoadingBtn.getAttribute("aria-busy")).toBe("true");
    expect(outlineLoadingBtn.classList.contains("disabled:bg-bg-0")).toBe(true);
    expect(outlineLoadingBtn.classList.contains("disabled:text-text-2")).toBe(true);
    expect(outlineLoadingBtn.classList.contains("disabled:border-outline-border")).toBe(true);

    expect(disabledIconBtn.disabled).toBe(true);
    expect(disabledIconBtn.getAttribute("aria-disabled")).toBe("true");
  });

  it("renders circular icon-only geometry on Button when icon/loading is provided without children", () => {
    expect(buttonIconSizes.xxs).toBe("size-ctl-sm p-0 [&>svg]:size-3.5");
    expect(buttonIconSizes.md).toBe("size-10 md:size-9 p-0");

    const host = mountHost(
      <>
        <Button variant="outline" size="xxs" aria-label="XXS" icon={<svg />} />
        <Button variant="outline" size="xs" aria-label="XS" icon={<svg />} />
        <Button variant="outline" size="sm" aria-label="SM" icon={<svg />} />
        <Button variant="outline" size="md" aria-label="MD" icon={<svg />} />
        <Button variant="ghost" size="lg" aria-label="Home" icon={<svg />} />
        <Button variant="primary" size="md" aria-label="Loading" loading />
        <Button variant="outline" size="md" icon={<svg />}>
          With text
        </Button>
      </>,
    );
    const [xxs, xs, sm, md, lg, loadingOnly, withText] = host.querySelectorAll("button");

    expect(xxs.getAttribute("data-icon-only")).toBe("true");
    expect(xxs.classList.contains("size-ctl-sm")).toBe(true);
    expect(xxs.classList.contains("p-0")).toBe(true);
    expect(xxs.querySelector("span")?.classList.contains("[&>svg]:size-3.5")).toBe(true);

    expect(xs.getAttribute("data-icon-only")).toBe("true");
    expect(xs.classList.contains("size-ctl")).toBe(true);
    expect(xs.classList.contains("p-0")).toBe(true);

    expect(sm.getAttribute("data-icon-only")).toBe("true");
    expect(sm.classList.contains("size-9")).toBe(true);
    expect(sm.classList.contains("md:size-8")).toBe(true);

    expect(md.getAttribute("data-icon-only")).toBe("true");
    expect(md.classList.contains("size-10")).toBe(true);
    expect(md.classList.contains("md:size-9")).toBe(true);

    expect(lg.getAttribute("data-icon-only")).toBe("true");
    expect(lg.classList.contains("size-11")).toBe(true);
    expect(lg.classList.contains("md:size-10")).toBe(true);
    expect(lg.querySelector("span")?.classList.contains("[&>svg]:size-(--T4)")).toBe(true);

    expect(loadingOnly.getAttribute("data-icon-only")).toBe("true");
    expect(loadingOnly.classList.contains("p-0")).toBe(true);

    expect(withText.getAttribute("data-icon-only")).toBeNull();
    expect(withText.classList.contains("px-3")).toBe(true);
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
