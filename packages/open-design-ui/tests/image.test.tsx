import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, createRef } from "react";
import { renderToString } from "react-dom/server";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  HalftoneGlassSquircle,
  Image,
  type HalftoneGlassSquircleRatio,
  type HalftoneGlassSquircleSize,
  type HalftoneGlassSquircleVariant,
} from "../src/image.js";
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

describe("Image and HalftoneGlassSquircle", () => {
  it("emits only classes defined by the library stylesheet across variants and sizes", () => {
    const emitted = new Set<string>();
    const variants: HalftoneGlassSquircleVariant[] = ["default", "framed", "matte"];
    const sizes: HalftoneGlassSquircleSize[] = ["sm", "md", "lg", "xl", "full"];
    const ratios: HalftoneGlassSquircleRatio[] = ["1:1", "4:3", "16:9", "3:4", "9:16"];

    const host = mountHost(
      <>
        {variants.map((variant) => (
          <HalftoneGlassSquircle key={variant} variant={variant} size="sm">
            <span>Generating</span>
          </HalftoneGlassSquircle>
        ))}
        {sizes.map((size) => (
          <HalftoneGlassSquircle key={size} size={size} />
        ))}
        {ratios.map((ratio) => (
          <HalftoneGlassSquircle key={ratio} size="md" ratio={ratio} radius={16} />
        ))}
        <Image src="/preview.png" alt="Preview" />
        <Image generating alt="Generating preview" />
      </>,
    );

    for (const el of host.querySelectorAll("*")) {
      for (const cls of el.classList) emitted.add(cls);
    }
    expect(emitted.size).toBeGreaterThan(20);
    expect(unresolved([...emitted])).toEqual([]);
  });

  it("renders canvas, forwards refs, supports asChild, pointer callbacks, Image fallback, and SSR", () => {
    const ref = createRef<HTMLDivElement>();
    const onPointerMove = vi.fn();
    const onPointerLeave = vi.fn();

    const host = mountHost(
      <>
        <HalftoneGlassSquircle
          ref={ref}
          size="lg"
          interactive
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
        />
        <HalftoneGlassSquircle asChild size="sm">
          <section data-testid="slotted">
            <span>Overlay</span>
          </section>
        </HalftoneGlassSquircle>
        <Image src="/missing.png" alt="Broken" fallback={<span data-testid="fallback">Error</span>} />
      </>,
    );

    const loader = host.querySelector<HTMLDivElement>('[data-slot="image-generation-loader"]')!;
    expect(ref.current).toBe(loader);
    expect(loader.getAttribute("data-odui-component")).toBe("image");
    expect(loader.querySelector("canvas")).not.toBeNull();

    act(() => {
      loader.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: 50, clientY: 50 }));
      loader.dispatchEvent(new PointerEvent("pointerout", { bubbles: true }));
    });
    expect(onPointerMove).toHaveBeenCalledTimes(1);
    expect(onPointerLeave).toHaveBeenCalledTimes(1);

    const slotted = host.querySelector('[data-testid="slotted"]')!;
    expect(slotted.tagName).toBe("SECTION");
    expect(slotted.querySelector("canvas")).not.toBeNull();
    expect(slotted.textContent).toContain("Overlay");

    const img = host.querySelector("img")!;
    act(() => {
      img.dispatchEvent(new Event("error"));
    });
    expect(host.querySelector('[data-testid="fallback"]')?.textContent).toBe("Error");

    const html = renderToString(<HalftoneGlassSquircle size="lg" interactive />);
    expect(html).toContain('data-odui-component="image"');
    expect(html).toContain("<canvas");
  });
});
