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

    expect(emitted.size).toBeGreaterThan(15);
    expect(unresolved([...emitted])).toEqual([]);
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
      <Blur variant="progressive" direction="bottom" gradientScrim>
        Caption
      </Blur>,
    );
    const layers = host.querySelectorAll<HTMLElement>('[data-slot="blur-layer"]');
    expect(layers.length).toBe(5);
    for (const layer of layers) {
      const styleAttr = layer.getAttribute("style") ?? "";
      expect(styleAttr).toContain("transparent");
      expect(styleAttr).toContain("black");
      expect(styleAttr).not.toMatch(/#[\da-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
    }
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

  it("renders backdrop variant with semantic surface, border, intensity classes and strength/disabled overrides", () => {
    const host = mountHost(
      <>
        <Blur intensity="sm">Small</Blur>
        <Blur intensity="lg" bordered={false}>
          Large borderless
        </Blur>
        <Blur strength={18}>Custom strength</Blur>
        <Blur disabled>Disabled</Blur>
      </>,
    );

    const items = host.querySelectorAll<HTMLElement>('[data-odui-component="blur"]');
    expect(items[0].classList.contains(blurIntensities.sm)).toBe(true);
    expect(items[0].classList.contains("bg-bg-0/70")).toBe(true);
    expect(items[0].classList.contains("border")).toBe(true);

    expect(items[1].classList.contains(blurIntensities.lg)).toBe(true);
    expect(items[1].classList.contains("border")).toBe(false);

    expect(items[2].style.backdropFilter).toBe("blur(18px)");
    expect(items[3].classList.contains("backdrop-blur-none")).toBe(true);
    expect(items[3].getAttribute("data-disabled")).toBe("true");
  });

  it("renders progressive multi-layer masked blur with clamped layer counts, directions, scrim, and foreground children", () => {
    const ref = createRef<HTMLDivElement>();
    const host = mountHost(
      <>
        <Blur ref={ref} variant="progressive" direction="top" intensity="lg" layers={6} gradientScrim>
          <strong>OpenDesign</strong>
        </Blur>
        <Blur variant="progressive" direction="left" layers={1} />
        <Blur variant="progressive" direction="right" layers={99} />
        <Blur variant="progressive" direction="bottom" disabled />
      </>,
    );

    const roots = host.querySelectorAll<HTMLElement>('[data-odui-component="blur"]');
    expect(ref.current).toBe(roots[0]);

    // First: 6 layers, lg (24px peak), top direction, gradientScrim, children layered in z-10
    const firstLayers = roots[0].querySelectorAll<HTMLElement>('[data-slot="blur-layer"]');
    expect(firstLayers).toHaveLength(6);
    expect(firstLayers[0].getAttribute("style")).toContain("linear-gradient(to top");
    expect(firstLayers[5].style.backdropFilter).toBe("blur(24px)");
    expect(roots[0].querySelector('[data-slot="blur-scrim"]')).not.toBeNull();
    const content = roots[0].querySelector<HTMLElement>('[data-slot="blur-content"]')!;
    expect(content).not.toBeNull();
    expect(content.classList.contains("relative")).toBe(true);
    expect(content.classList.contains("z-10")).toBe(true);
    expect(content.textContent).toBe("OpenDesign");

    // Second: clamped min 2 layers, left direction, no children -> no blur-content wrapper
    const secondLayers = roots[1].querySelectorAll<HTMLElement>('[data-slot="blur-layer"]');
    expect(secondLayers).toHaveLength(2);
    expect(secondLayers[0].getAttribute("style")).toContain("linear-gradient(to left");
    expect(roots[1].querySelector('[data-slot="blur-content"]')).toBeNull();
    expect(roots[1].querySelector('[data-slot="blur-scrim"]')).toBeNull();

    // Third: clamped max 8 layers, right direction
    const thirdLayers = roots[2].querySelectorAll<HTMLElement>('[data-slot="blur-layer"]');
    expect(thirdLayers).toHaveLength(8);
    expect(thirdLayers[0].getAttribute("style")).toContain("linear-gradient(to right");

    // Fourth: disabled sets backdropFilter to none
    const fourthLayers = roots[3].querySelectorAll<HTMLElement>('[data-slot="blur-layer"]');
    expect(fourthLayers).toHaveLength(5);
    expect(fourthLayers[4].style.backdropFilter).toBe("none");
  });
});
