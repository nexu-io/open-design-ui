import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRef } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  Blur,
  blurIntensities,
  type BlurDirection,
  type BlurIntensity,
  type BlurVariant,
} from "../src/blur.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const VARIANTS: BlurVariant[] = ["backdrop", "progressive"];
const INTENSITIES: BlurIntensity[] = ["sm", "md", "lg"];
const DIRECTIONS: BlurDirection[] = ["top", "bottom", "left", "right"];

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

describe("Blur classes", () => {
  it("emits only classes defined by the library stylesheet across variants, intensities, directions and options", () => {
    const emitted = new Set<string>();

    for (const variant of VARIANTS) {
      for (const intensity of INTENSITIES) {
        for (const direction of variant === "progressive" ? DIRECTIONS : (["bottom"] as BlurDirection[])) {
          for (const gradientScrim of variant === "progressive" ? [false, true] : [false]) {
            for (const disabled of [false, true]) {
              const host = mountHost(
                <Blur
                  variant={variant}
                  intensity={intensity}
                  direction={direction}
                  gradientScrim={gradientScrim}
                  disabled={disabled}
                >
                  <span>Foreground caption</span>
                </Blur>,
              );
              for (const el of host.querySelectorAll("*")) {
                for (const cls of el.classList) emitted.add(cls);
              }
              cleanupMounted();
            }
          }
        }
      }
    }

    expect(emitted.size).toBeGreaterThan(12);
    expect(unresolved([...emitted])).toEqual([]);
    expect(undefinedCssVars([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["bg-not-a-token", "backdrop-blur-bogus"])).toEqual([
      "bg-not-a-token",
      "backdrop-blur-bogus",
    ]);
  });

  it("contains zero raw color literals in source and emitted inline styles", () => {
    const source = readFileSync(path.join(SRC_DIR, "blur.tsx"), "utf8");
    expect(source).not.toMatch(/#[\da-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);

    const host = mountHost(
      <Blur variant="progressive" direction="bottom">
        Caption
      </Blur>,
    );
    const layers = host.querySelectorAll<HTMLElement>('[data-slot="blur-layer"]');
    expect(layers.length).toBe(6);
    for (const layer of layers) {
      const styleAttr = layer.getAttribute("style") ?? "";
      expect(styleAttr).toContain("transparent");
      expect(styleAttr).toContain("black");
      expect(styleAttr).not.toMatch(/#[\da-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
    }

    const scrim = host.querySelector<HTMLElement>('[data-slot="blur-scrim"]')!;
    expect(scrim).not.toBeNull();
    const scrimStyle = scrim.getAttribute("style") ?? "";
    expect(scrimStyle).toContain("var(--od-blur-scrim-mid)");
    expect(scrimStyle).toContain("var(--od-blur-scrim-end)");
    expect(scrimStyle).not.toMatch(/#[\da-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
  });
});

describe("Blur behaviour and rendering", () => {
  it("exposes data-odui-component only on root and allows overriding data-slot", () => {
    const host = mountHost(
      <>
        <Blur variant="backdrop">Frosted</Blur>
        <Blur variant="progressive" data-slot="hero-blur" data-odui-component="override-attempt">
          Caption
        </Blur>
      </>,
    );

    const roots = host.querySelectorAll("[data-odui-component]");
    expect(roots).toHaveLength(2);
    expect(roots[0].getAttribute("data-odui-component")).toBe("blur");
    expect(roots[0].getAttribute("data-slot")).toBe("blur");
    expect(roots[1].getAttribute("data-odui-component")).toBe("blur");
    expect(roots[1].getAttribute("data-slot")).toBe("hero-blur");
  });

  it("renders backdrop variant with v33 4/8/16px blur scale, bg-bg-0/65 tint, rounded-lg, border and overrides", () => {
    expect(blurIntensities).toEqual({
      sm: "backdrop-blur-[4px]",
      md: "backdrop-blur-[8px]",
      lg: "backdrop-blur-[16px]",
    });

    const host = mountHost(
      <>
        <Blur>Default md</Blur>
        <Blur intensity="sm">Small</Blur>
        <Blur intensity="lg" bordered={false}>
          Large borderless
        </Blur>
        <Blur strength={18}>Custom strength</Blur>
        <Blur disabled>Disabled</Blur>
      </>,
    );

    const items = host.querySelectorAll<HTMLElement>('[data-odui-component="blur"]');
    expect(items[0].classList.contains("backdrop-blur-[8px]")).toBe(true);
    expect(items[0].classList.contains("bg-bg-0/65")).toBe(true);
    expect(items[0].classList.contains("rounded-lg")).toBe(true);
    expect(items[0].classList.contains("border")).toBe(true);
    expect(items[0].classList.contains("border-outline-border")).toBe(true);

    expect(items[1].classList.contains(blurIntensities.sm)).toBe(true);
    expect(items[2].classList.contains(blurIntensities.lg)).toBe(true);
    expect(items[2].classList.contains("border")).toBe(false);

    expect(items[3].style.backdropFilter).toBe("blur(18px)");
    expect(items[4].classList.contains("backdrop-blur-none")).toBe(true);
    expect(items[4].getAttribute("data-disabled")).toBe("true");
  });

  it("uses exact v33 6-layer progressive recipe without creating a Backdrop Root on the overlay", () => {
    const ref = createRef<HTMLDivElement>();
    const host = mountHost(
      <>
        <Blur ref={ref} variant="progressive" direction="bottom">
          <strong>OpenDesign</strong>
        </Blur>
        <Blur variant="progressive" direction="top" intensity="sm" gradientScrim={false} />
        <Blur variant="progressive" direction="left" layers={1} />
        <Blur variant="progressive" direction="right" layers={99} />
        <Blur variant="progressive" direction="bottom" disabled />
      </>,
    );

    const roots = host.querySelectorAll<HTMLElement>('[data-odui-component="blur"]');
    expect(ref.current).toBe(roots[0]);

    // First: exact v33 6-layer recipe (1/2/4/8/16/24px at 25->45 .. 75->100), default dark scrim,
    // and NO backdrop-root triggers (isolation / clip-path / overflow-hidden) on the overlay itself
    expect(roots[0].style.clipPath).toBe("");
    expect(roots[0].classList.contains("isolate")).toBe(false);
    expect(roots[0].classList.contains("overflow-hidden")).toBe(false);
    expect(roots[0].classList.contains("pointer-events-none")).toBe(false);
    expect(roots[1].classList.contains("pointer-events-none")).toBe(true);
    const firstLayers = roots[0].querySelectorAll<HTMLElement>('[data-slot="blur-layer"]');
    expect(firstLayers).toHaveLength(6);
    const expectedRecipe = [
      ["blur(1px)", "linear-gradient(to bottom, transparent 25%, black 45%)"],
      ["blur(2px)", "linear-gradient(to bottom, transparent 35%, black 55%)"],
      ["blur(4px)", "linear-gradient(to bottom, transparent 45%, black 65%)"],
      ["blur(8px)", "linear-gradient(to bottom, transparent 55%, black 75%)"],
      ["blur(16px)", "linear-gradient(to bottom, transparent 65%, black 85%)"],
      ["blur(24px)", "linear-gradient(to bottom, transparent 75%, black 100%)"],
    ];
    expectedRecipe.forEach(([blurVal, maskVal], idx) => {
      expect(firstLayers[idx].style.backdropFilter).toBe(blurVal);
      expect(firstLayers[idx].style.maskImage).toBe(maskVal);
    });

    const scrim = roots[0].querySelector<HTMLElement>('[data-slot="blur-scrim"]')!;
    expect(scrim).not.toBeNull();
    expect(scrim.style.backgroundImage).toBe(
      "linear-gradient(to bottom, transparent 35%, var(--od-blur-scrim-mid) 65%, var(--od-blur-scrim-end))",
    );

    const content = roots[0].querySelector<HTMLElement>('[data-slot="blur-content"]')!;
    expect(content).not.toBeNull();
    expect(content.classList.contains("relative")).toBe(true);
    expect(content.classList.contains("z-10")).toBe(true);
    expect(content.textContent).toBe("OpenDesign");

    // Second: intensity="sm" scales 6-layer peak to 12px, direction="top", gradientScrim={false}
    const secondLayers = roots[1].querySelectorAll<HTMLElement>('[data-slot="blur-layer"]');
    expect(secondLayers).toHaveLength(6);
    expect(secondLayers[5].style.backdropFilter).toBe("blur(12px)");
    expect(secondLayers[0].getAttribute("style")).toContain("linear-gradient(to top");
    expect(roots[1].querySelector('[data-slot="blur-scrim"]')).toBeNull();
    expect(roots[1].querySelector('[data-slot="blur-content"]')).toBeNull();

    // Third: clamped min 2 layers, left direction
    const thirdLayers = roots[2].querySelectorAll<HTMLElement>('[data-slot="blur-layer"]');
    expect(thirdLayers).toHaveLength(2);
    expect(thirdLayers[0].getAttribute("style")).toContain("linear-gradient(to left");

    // Fourth: clamped max 8 layers, right direction
    const fourthLayers = roots[3].querySelectorAll<HTMLElement>('[data-slot="blur-layer"]');
    expect(fourthLayers).toHaveLength(8);
    expect(fourthLayers[0].getAttribute("style")).toContain("linear-gradient(to right");

    // Fifth: disabled sets backdropFilter to none across all 6 layers
    const fifthLayers = roots[4].querySelectorAll<HTMLElement>('[data-slot="blur-layer"]');
    expect(fifthLayers).toHaveLength(6);
    expect(fifthLayers[5].style.backdropFilter).toBe("none");
  });
});
