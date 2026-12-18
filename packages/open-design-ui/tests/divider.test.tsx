import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRef } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  Divider,
  type DividerHairline,
  type DividerTitlePlacement,
  type DividerVariant,
} from "../src/divider.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const HAIRLINES: DividerHairline[] = ["faint", "subtle", "default", "strong"];
const VARIANTS: DividerVariant[] = ["solid", "dashed"];
const PLACEMENTS: DividerTitlePlacement[] = ["start", "center", "end"];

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

function collectClasses(host: HTMLElement): string[] {
  const emitted = new Set<string>();
  for (const el of host.querySelectorAll("*")) {
    for (const cls of el.classList) emitted.add(cls);
  }
  return [...emitted];
}

describe("Divider classes", () => {
  it("emits only classes defined by the library stylesheet", () => {
    const emitted = new Set<string>();
    for (const hairline of HAIRLINES) {
      for (const variant of VARIANTS) {
        const host = mountHost(
          <>
            <Divider hairline={hairline} variant={variant} />
            <Divider orientation="vertical" hairline={hairline} variant={variant} />
            {PLACEMENTS.map((placement) => (
              <Divider
                key={placement}
                hairline={hairline}
                variant={variant}
                titlePlacement={placement}
              >
                Section
              </Divider>
            ))}
          </>,
        );
        for (const cls of collectClasses(host)) emitted.add(cls);
        cleanupMounted();
      }
    }

    expect(emitted.size).toBeGreaterThan(10);
    expect(unresolved([...emitted])).toEqual([]);
    expect(undefinedCssVars([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["border-not-a-token"])).toEqual(["border-not-a-token"]);
  });

  it("lets a caller override border color and height cleanly via cn", () => {
    const host = mountHost(
      <>
        <Divider className="border-danger" />
        <Divider orientation="vertical" className="h-6" />
      </>,
    );
    const [horizontal, vertical] = host.querySelectorAll('[role="separator"]');
    expect(horizontal.classList.contains("border-danger")).toBe(true);
    expect(horizontal.classList.contains("border-outline-border")).toBe(false);
    expect(vertical.classList.contains("border-outline-border")).toBe(true);
    expect(vertical.classList.contains("h-6")).toBe(true);
    expect(vertical.classList.contains("h-(--Spacing-7)")).toBe(false);
  });
});

describe("Divider behaviour and accessibility", () => {
  it("renders a horizontal solid separator with the shared outline color by default", () => {
    const host = mountHost(<Divider />);
    const sep = host.querySelector('[role="separator"]')!;

    expect(sep).not.toBeNull();
    expect(sep.getAttribute("aria-orientation")).toBe("horizontal");
    expect(sep.getAttribute("data-orientation")).toBe("horizontal");
    expect(sep.getAttribute("data-variant")).toBe("solid");
    expect(sep.classList.contains("border-t")).toBe(true);
    expect(sep.classList.contains("border-solid")).toBe(true);
    expect(sep.classList.contains("border-outline-border")).toBe(true);
  });

  it("supports dashed line style via both variant='dashed' and dashed prop", () => {
    const host = mountHost(
      <>
        <Divider variant="dashed" />
        <Divider dashed />
      </>,
    );
    const [byVariant, byBool] = host.querySelectorAll('[role="separator"]');
    for (const el of [byVariant, byBool]) {
      expect(el.getAttribute("data-variant")).toBe("dashed");
      expect(el.classList.contains("border-dashed")).toBe(true);
      expect(el.classList.contains("border-outline-border")).toBe(true);
      expect(el.classList.contains("border-solid")).toBe(false);
    }
  });

  it("renders vertical orientation with inline-start border, 18px Spacing-7 height, and aria-orientation=vertical", () => {
    const host = mountHost(<Divider orientation="vertical" hairline="default" dashed />);
    const sep = host.querySelector('[role="separator"]')!;

    expect(sep.getAttribute("aria-orientation")).toBe("vertical");
    expect(sep.getAttribute("data-orientation")).toBe("vertical");
    expect(sep.classList.contains("h-(--Spacing-7)")).toBe(true);
    expect(sep.classList.contains("border-s")).toBe(true);
    expect(sep.classList.contains("border-dashed")).toBe(true);
    expect(sep.classList.contains("border-border")).toBe(true);
    expect(sep.children.length).toBe(0);
  });

  it("renders labeled horizontal dividers with 16px gap, text-text-0, and start/center/end titlePlacement", () => {
    const host = mountHost(
      <>
        <Divider titlePlacement="start">Start</Divider>
        <Divider titlePlacement="center">Center</Divider>
        <Divider titlePlacement="end">End</Divider>
        <Divider>{0}</Divider>
      </>,
    );
    const [startEl, centerEl, endEl, zeroEl] = host.querySelectorAll('[role="separator"]');

    expect(centerEl.classList.contains("gap-4")).toBe(true);
    expect(centerEl.classList.contains("text-center")).toBe(true);
    expect(centerEl.classList.contains("text-text-0")).toBe(true);

    const [startBefore, startAfter] = startEl.querySelectorAll('[data-slot="divider-line"]');
    expect(startBefore.classList.contains("w-6")).toBe(true);
    expect(startAfter.classList.contains("flex-1")).toBe(true);
    expect(startBefore.getAttribute("aria-hidden")).toBe("true");
    expect(startEl.querySelector('[data-slot="divider-label"]')?.textContent).toBe("Start");

    const [centerBefore, centerAfter] = centerEl.querySelectorAll('[data-slot="divider-line"]');
    expect(centerBefore.classList.contains("border-outline-border")).toBe(true);
    expect(centerAfter.classList.contains("border-outline-border")).toBe(true);
    expect(centerBefore.classList.contains("flex-1")).toBe(true);
    expect(centerAfter.classList.contains("flex-1")).toBe(true);

    const [endBefore, endAfter] = endEl.querySelectorAll('[data-slot="divider-line"]');
    expect(endBefore.classList.contains("flex-1")).toBe(true);
    expect(endAfter.classList.contains("w-6")).toBe(true);

    expect(zeroEl.querySelector('[data-slot="divider-label"]')?.textContent).toBe("0");
  });

  it("exposes data-slot and preserves data-odui-component across overrides", () => {
    const ref = createRef<HTMLDivElement>();
    const host = mountHost(
      <>
        <Divider ref={ref} />
        <Divider data-slot="section-break" data-odui-component="custom-divider">
          Or
        </Divider>
        <Divider orientation="vertical" data-slot="toolbar-sep" data-odui-component="override" />
      </>,
    );
    const [plain, labeled, vertical] = host.querySelectorAll('[role="separator"]');

    expect(ref.current).toBe(plain);
    expect(plain.getAttribute("data-slot")).toBe("divider");
    expect(plain.getAttribute("data-odui-component")).toBe("divider");

    expect(labeled.getAttribute("data-slot")).toBe("section-break");
    expect(labeled.getAttribute("data-odui-component")).toBe("divider");

    expect(vertical.getAttribute("data-slot")).toBe("toolbar-sep");
    expect(vertical.getAttribute("data-odui-component")).toBe("divider");
  });
});
