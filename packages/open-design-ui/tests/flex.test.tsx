import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRef } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  FLEX_SPACING_STEPS,
  Flex,
  flexGaps,
  type FlexAlign,
  type FlexDirection,
  type FlexElement,
  type FlexGap,
  type FlexJustify,
  type FlexSpacingStep,
  type FlexWrap,
} from "../src/flex.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const GAPS: FlexGap[] = [
  "none",
  "xs",
  "sm",
  "md",
  "lg",
  "xl",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
];
const DIRECTIONS: FlexDirection[] = ["horizontal", "vertical"];
const ALIGNS: FlexAlign[] = ["start", "center", "end", "baseline", "stretch"];
const JUSTIFIES: FlexJustify[] = ["start", "center", "end", "between", "around", "evenly"];
const WRAPS: FlexWrap[] = [false, true, "nowrap", "wrap", "wrap-reverse"];
const ELEMENTS: FlexElement[] = ["div", "section", "nav", "ul", "ol", "span"];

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

describe("Flex classes", () => {
  it("emits only classes defined by the library stylesheet", () => {
    const emitted = new Set<string>();

    for (const direction of DIRECTIONS) {
      for (const gap of GAPS) {
        const host = mountHost(
          <>
            <Flex direction={direction} gap={gap} inline>
              <span>One</span>
            </Flex>
            <Flex direction={direction} gap={[gap, gap]}>
              <span>Two</span>
            </Flex>
          </>,
        );
        for (const cls of collectClasses(host)) emitted.add(cls);
        cleanupMounted();
      }
    }

    for (const align of ALIGNS) {
      for (const justify of JUSTIFIES) {
        const host = mountHost(
          <Flex align={align} justify={justify}>
            <span>Item</span>
          </Flex>,
        );
        for (const cls of collectClasses(host)) emitted.add(cls);
        cleanupMounted();
      }
    }

    for (const wrap of WRAPS) {
      const host = mountHost(
        <Flex wrap={wrap}>
          <span>Wrap</span>
        </Flex>,
      );
      for (const cls of collectClasses(host)) emitted.add(cls);
      cleanupMounted();
    }

    expect(emitted.size).toBeGreaterThan(20);
    expect(unresolved([...emitted])).toEqual([]);
    expect(undefinedCssVars([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["gap-not-a-flex-token"])).toEqual(["gap-not-a-flex-token"]);
  });

  it("lets callers override display, direction, and gap classes via cn", () => {
    const host = mountHost(
      <Flex gap="md" className="inline-flex flex-col gap-4">
        <span>Item</span>
      </Flex>,
    );
    const root = host.querySelector('[data-odui-component="flex"]')!;
    expect(root.classList.contains("inline-flex")).toBe(true);
    expect(root.classList.contains("flex")).toBe(false);
    expect(root.classList.contains("flex-col")).toBe(true);
    expect(root.classList.contains("flex-row")).toBe(false);
    expect(root.classList.contains("gap-4")).toBe(true);
    expect(root.classList.contains(flexGaps.md)).toBe(false);
  });
});

describe("Flex behaviour", () => {
  it("defaults to horizontal div flex container with md gap (--od-space-12 = 12px) and supports gap='none'", () => {
    const host = mountHost(
      <>
        <Flex>
          <span>A</span>
          <span>B</span>
        </Flex>
        <Flex gap="none">
          <span>C</span>
        </Flex>
      </>,
    );
    const [root, noGap] = host.querySelectorAll('[data-odui-component="flex"]');

    expect(root.tagName).toBe("DIV");
    expect(root.getAttribute("data-direction")).toBe("horizontal");
    expect(root.classList.contains("flex")).toBe(true);
    expect(root.classList.contains("flex-row")).toBe(true);
    expect(root.classList.contains("min-w-0")).toBe(true);
    expect(root.classList.contains(flexGaps.md)).toBe(true);
    expect(root.getAttribute("style")).toBeNull();

    expect(noGap.classList.contains("gap-0")).toBe(true);
  });

  it("supports all 11 OpenDesign spacing tokens (1..11 mapped to --Spacing..--Spacing-11)", () => {
    expect(FLEX_SPACING_STEPS).toHaveLength(11);
    expect(FLEX_SPACING_STEPS.map((s) => s.px)).toEqual([2, 4, 6, 8, 10, 12, 18, 22, 26, 32, 40]);

    const host = mountHost(
      <>
        {FLEX_SPACING_STEPS.map(({ step }) => (
          <Flex key={step} gap={step as FlexSpacingStep}>
            <span>{step}</span>
          </Flex>
        ))}
        <Flex gap={["2", "11"]}>
          <span>Tuple</span>
        </Flex>
      </>,
    );

    const nodes = host.querySelectorAll('[data-odui-component="flex"]');
    FLEX_SPACING_STEPS.forEach(({ step, token }, index) => {
      expect(nodes[index].classList.contains(`gap-(${token})`), `step ${step}`).toBe(true);
    });
    const tupleNode = nodes[FLEX_SPACING_STEPS.length];
    expect(tupleNode.classList.contains("gap-x-(--Spacing-2)")).toBe(true);
    expect(tupleNode.classList.contains("gap-y-(--Spacing-11)")).toBe(true);
  });

  it("resolves vertical precedence over direction and supports all alignment, justify, and wrap modes", () => {
    const host = mountHost(
      <>
        <Flex vertical direction="horizontal" align="stretch" justify="evenly" wrap="wrap-reverse">
          <span>V</span>
        </Flex>
        <Flex vertical={false} direction="vertical" wrap={false}>
          <span>H</span>
        </Flex>
        <Flex direction="vertical" inline wrap>
          <span>InlineV</span>
        </Flex>
      </>,
    );

    const [v, h, inlineV] = host.querySelectorAll('[data-odui-component="flex"]');

    expect(v.getAttribute("data-direction")).toBe("vertical");
    expect(v.classList.contains("flex-col")).toBe(true);
    expect(v.classList.contains("items-stretch")).toBe(true);
    expect(v.classList.contains("justify-evenly")).toBe(true);
    expect(v.classList.contains("flex-wrap-reverse")).toBe(true);

    expect(h.getAttribute("data-direction")).toBe("horizontal");
    expect(h.classList.contains("flex-row")).toBe(true);
    expect(h.classList.contains("flex-nowrap")).toBe(true);

    expect(inlineV.getAttribute("data-direction")).toBe("vertical");
    expect(inlineV.classList.contains("inline-flex")).toBe(true);
    expect(inlineV.classList.contains("flex-wrap")).toBe(true);
  });

  it("supports token gaps, numeric gaps, tuples, flex shorthand, and guards non-finite numbers", () => {
    const host = mountHost(
      <>
        <Flex gap="lg" flex={1}>
          <span>Token</span>
        </Flex>
        <Flex gap={20} flex="1 0 auto" style={{ width: "100%" }}>
          <span>Numeric</span>
        </Flex>
        <Flex gap={["sm", 14]}>
          <span>MixedA</span>
        </Flex>
        <Flex gap={[10, "xl"]}>
          <span>MixedB</span>
        </Flex>
        <Flex gap={Number.NaN} flex={Number.POSITIVE_INFINITY}>
          <span>NonFinite</span>
        </Flex>
        <Flex gap={[-8, Number.NEGATIVE_INFINITY]}>
          <span>NegativeAndInf</span>
        </Flex>
      </>,
    );

    const [tokenEl, numericEl, mixedA, mixedB, nonFinite, negAndInf] =
      host.querySelectorAll<HTMLElement>('[data-odui-component="flex"]');

    expect(tokenEl.classList.contains("gap-(--od-space-18)")).toBe(true);
    expect(tokenEl.style.flex).toContain("1");

    expect(numericEl.style.gap).toBe("20px");
    expect(numericEl.style.flex).toBe("1 0 auto");
    expect(numericEl.style.width).toBe("100%");

    expect(mixedA.classList.contains("gap-x-(--od-space-8)")).toBe(true);
    expect(mixedA.style.rowGap).toBe("14px");

    expect(mixedB.style.columnGap).toBe("10px");
    expect(mixedB.classList.contains("gap-y-(--od-space-32)")).toBe(true);

    expect(nonFinite.style.gap).toBe("");
    expect(nonFinite.style.flex).toBe("");

    expect(negAndInf.style.columnGap).toBe("0px");
    expect(negAndInf.style.rowGap).toBe("");
  });

  it("renders all supported semantic container tags via `as`", () => {
    const host = mountHost(
      <>
        {ELEMENTS.map((tag) => (
          <Flex key={tag} as={tag}>
            <span>{tag}</span>
          </Flex>
        ))}
      </>,
    );

    const roots = host.querySelectorAll('[data-odui-component="flex"]');
    expect([...roots].map((el) => el.tagName.toLowerCase())).toEqual(ELEMENTS);
  });

  it("forwards ref and lets callers override data-slot while preserving data-odui-component", () => {
    const ref = createRef<HTMLElement>();
    const host = mountHost(
      <Flex ref={ref} as="nav" data-slot="toolbar-nav" data-odui-component="spoofed">
        <span>Link</span>
      </Flex>,
    );
    const root = host.querySelector('[data-odui-component="flex"]')!;

    expect(ref.current).toBe(root);
    expect(root.tagName).toBe("NAV");
    expect(root.getAttribute("data-slot")).toBe("toolbar-nav");
    expect(root.getAttribute("data-odui-component")).toBe("flex");
  });
});
