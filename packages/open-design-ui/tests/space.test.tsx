import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRef } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Divider } from "../src/divider.js";
import {
  Space,
  spaceSteps,
  type SpaceAlign,
  type SpaceDirection,
  type SpaceJustify,
  type SpaceSize,
  type SpaceStep,
} from "../src/space.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const NAMED_SIZES: SpaceSize[] = ["xs", "sm", "md", "lg", "xl"];
const STEP_TOKENS: SpaceSize[] = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"];
const STEPS: SpaceStep[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const DIRECTIONS: SpaceDirection[] = ["horizontal", "vertical"];
const ALIGNS: SpaceAlign[] = ["start", "center", "end", "baseline", "stretch"];
const JUSTIFIES: SpaceJustify[] = ["start", "center", "end", "between"];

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

describe("Space classes", () => {
  it("emits only classes defined by the library stylesheet across all named sizes and 11 spacing steps", () => {
    const emitted = new Set<string>();
    for (const direction of DIRECTIONS) {
      for (const size of [...NAMED_SIZES, ...STEP_TOKENS]) {
        const host = mountHost(
          <>
            <Space direction={direction} size={size} wrap split="|">
              <span>One</span>
              <span>Two</span>
            </Space>
            <Space direction={direction} size={[size, size]}>
              <span>A</span>
            </Space>
          </>,
        );
        for (const cls of collectClasses(host)) emitted.add(cls);
        cleanupMounted();
      }
    }

    for (const step of STEPS) {
      const host = mountHost(
        <Space step={step}>
          <span>Step {step}</span>
        </Space>,
      );
      for (const cls of collectClasses(host)) emitted.add(cls);
      cleanupMounted();
    }

    for (const align of ALIGNS) {
      for (const justify of JUSTIFIES) {
        const host = mountHost(
          <Space align={align} justify={justify}>
            <span>Item</span>
          </Space>,
        );
        for (const cls of collectClasses(host)) emitted.add(cls);
        cleanupMounted();
      }
    }

    expect(emitted.size).toBeGreaterThan(25);
    expect(unresolved([...emitted])).toEqual([]);
    expect(undefinedCssVars([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["gap-not-a-token"])).toEqual(["gap-not-a-token"]);
  });

  it("lets callers override display and gap classes via cn", () => {
    const host = mountHost(
      <Space size="md" className="inline-flex gap-4">
        <span>Item</span>
      </Space>,
    );
    const root = host.querySelector('[data-odui-component="space"]')!;
    expect(root.classList.contains("inline-flex")).toBe(true);
    expect(root.classList.contains("flex")).toBe(false);
    expect(root.classList.contains("gap-4")).toBe(true);
    expect(root.classList.contains("gap-(--Spacing-6)")).toBe(false);
  });
});

describe("Space behaviour", () => {
  it("defaults to horizontal layout with Spacing-6 (12px) gap and centered cross-axis alignment", () => {
    const host = mountHost(
      <Space>
        <button type="button">Confirm</button>
        <button type="button">Cancel</button>
      </Space>,
    );
    const root = host.querySelector('[data-odui-component="space"]')!;

    expect(root.getAttribute("data-direction")).toBe("horizontal");
    expect(root.classList.contains("flex-row")).toBe(true);
    expect(root.classList.contains("items-center")).toBe(true);
    expect(root.classList.contains("gap-(--Spacing-6)")).toBe(true);
    expect(root.classList.contains("flex-wrap")).toBe(false);
  });

  it("supports all 11 OpenDesign spacing steps via both step prop and string step size tokens", () => {
    expect(spaceSteps[1]).toBe("gap-(--Spacing)");
    expect(spaceSteps[6]).toBe("gap-(--Spacing-6)");
    expect(spaceSteps[11]).toBe("gap-(--Spacing-11)");

    const host = mountHost(
      <>
        <Space step={1}>
          <span>Step 1</span>
        </Space>
        <Space step={11}>
          <span>Step 11</span>
        </Space>
        <Space size="5">
          <span>Token 5</span>
        </Space>
        <Space size={["3", "9"]}>
          <span>Tuple</span>
        </Space>
      </>,
    );
    const [step1, step11, token5, tuple] = host.querySelectorAll('[data-odui-component="space"]');

    expect(step1.classList.contains("gap-(--Spacing)")).toBe(true);
    expect(step11.classList.contains("gap-(--Spacing-11)")).toBe(true);
    expect(token5.classList.contains("gap-(--Spacing-5)")).toBe(true);
    expect(tuple.classList.contains("gap-x-(--Spacing-3)")).toBe(true);
    expect(tuple.classList.contains("gap-y-(--Spacing-9)")).toBe(true);
  });

  it("switches default cross-axis alignment to start when direction is vertical", () => {
    const host = mountHost(
      <Space direction="vertical" wrap justify="between">
        <span>Top</span>
        <span>Bottom</span>
      </Space>,
    );
    const root = host.querySelector('[data-odui-component="space"]')!;

    expect(root.getAttribute("data-direction")).toBe("vertical");
    expect(root.classList.contains("flex-col")).toBe(true);
    expect(root.classList.contains("items-start")).toBe(true);
    expect(root.classList.contains("flex-wrap")).toBe(true);
    expect(root.classList.contains("justify-between")).toBe(true);
  });

  it("supports numeric sizes, zero gap, and [column, row] tuples", () => {
    const host = mountHost(
      <>
        <Space size={20} style={{ width: "100%" }}>
          <span>A</span>
        </Space>
        <Space size={0}>
          <span>B</span>
        </Space>
        <Space size={["sm", 16]}>
          <span>C</span>
        </Space>
        <Space size={[10, "lg"]}>
          <span>D</span>
        </Space>
      </>,
    );
    const [numeric, zero, tokenAndNum, numAndToken] = host.querySelectorAll<HTMLElement>(
      '[data-odui-component="space"]',
    );

    expect(numeric.style.gap).toBe("20px");
    expect(numeric.style.width).toBe("100%");

    expect(zero.style.gap).toBe("0px");

    expect(tokenAndNum.classList.contains("gap-x-(--Spacing-4)")).toBe(true);
    expect(tokenAndNum.style.rowGap).toBe("16px");

    expect(numAndToken.style.columnGap).toBe("10px");
    expect(numAndToken.classList.contains("gap-y-(--Spacing-7)")).toBe(true);
  });

  it("inserts split only between non-empty children including inside fragments", () => {
    const host = mountHost(
      <Space split={<Divider orientation="vertical" />}>
        {null}
        {false}
        <span>Design</span>
        <>
          {undefined}
          {""}
          <span>Develop</span>
          {0}
        </>
        {true}
      </Space>,
    );

    const root = host.querySelector('[data-odui-component="space"]')!;
    const splits = root.querySelectorAll('[data-slot="space-split"]');
    const separators = root.querySelectorAll('[role="separator"]');

    expect(splits.length).toBe(2);
    expect(separators.length).toBe(2);
    expect(root.textContent).toBe("DesignDevelop0");
  });

  it("stretches split wrappers in vertical direction", () => {
    const host = mountHost(
      <Space direction="vertical" split={<Divider />}>
        <span>Row 1</span>
        <span>Row 2</span>
      </Space>,
    );

    const split = host.querySelector('[data-slot="space-split"]')!;
    expect(split.classList.contains("self-stretch")).toBe(true);
  });

  it("forwards ref and lets callers override data-slot while preserving data-odui-component", () => {
    const ref = createRef<HTMLDivElement>();
    const host = mountHost(
      <Space ref={ref} data-slot="action-bar" data-odui-component="custom-space">
        <span>Go</span>
      </Space>,
    );
    const root = host.querySelector('[data-odui-component="space"]')!;

    expect(ref.current).toBe(root);
    expect(root.getAttribute("data-slot")).toBe("action-bar");
    expect(root.getAttribute("data-odui-component")).toBe("space");
  });

  it("avoids React key collisions when sibling fragments share child keys under split", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const host = mountHost(
        <Space split="|">
          <>
            <span key="dup">A</span>
          </>
          <>
            <span key="dup">B</span>
          </>
        </Space>,
      );
      expect(host.querySelectorAll('[data-slot="space-split"]')).toHaveLength(1);
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });
});
