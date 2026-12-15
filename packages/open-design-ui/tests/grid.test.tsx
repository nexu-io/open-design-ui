import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRef } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  Col,
  Grid,
  GridCol,
  GridRow,
  Row,
  gridGutters,
  type GridAlign,
  type GridGap,
  type GridJustify,
} from "../src/grid.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const GUTTERS: GridGap[] = ["none", "xs", "sm", "md", "lg", "xl"];
const ALIGNS: GridAlign[] = ["start", "center", "end", "stretch"];
const JUSTIFIES: GridJustify[] = ["start", "center", "end", "between", "around", "evenly"];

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

describe("Grid classes", () => {
  it("emits only classes defined by the library stylesheet across gutters, alignments, spans, offsets, orders, and breakpoints", () => {
    const emitted = new Set<string>();

    for (const gutter of GUTTERS) {
      const host = mountHost(
        <>
          <Row gutter={gutter} wrap>
            <Col>Full</Col>
          </Row>
          <Row gutter={[gutter, gutter]} wrap={false}>
            <Col span={12}>Half</Col>
          </Row>
        </>,
      );
      for (const cls of collectClasses(host)) emitted.add(cls);
      cleanupMounted();
    }

    for (const align of ALIGNS) {
      for (const justify of JUSTIFIES) {
        const host = mountHost(
          <Row align={align} justify={justify}>
            <Col span={8}>Cell</Col>
          </Row>,
        );
        for (const cls of collectClasses(host)) emitted.add(cls);
        cleanupMounted();
      }
    }

    // Exercise every 1..24 column count, span, offset, order, and responsive breakpoint class.
    const host = mountHost(
      <>
        {Array.from({ length: 24 }, (_, idx) => {
          const n = idx + 1;
          const offset = idx;
          return (
            <Row key={n} columns={n}>
              <Col
                span={n}
                offset={offset}
                order={idx}
                sm={{ span: n, offset, order: idx }}
                md={{ span: n, offset: 0, order: n }}
                lg={{ span: n, offset, order: idx }}
                xl={{ span: n, offset: 0, order: n }}
              >
                {n}
              </Col>
            </Row>
          );
        })}
      </>,
    );
    for (const cls of collectClasses(host)) emitted.add(cls);

    expect(emitted.size).toBeGreaterThan(200);
    expect(unresolved([...emitted])).toEqual([]);
    expect(undefinedCssVars([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["col-span-not-real"])).toEqual(["col-span-not-real"]);
  });

  it("lets callers override grid-cols, gutter, and col-span via cn", () => {
    const host = mountHost(
      <Row gutter="md" className="grid-cols-12 gap-4">
        <Col span={12} className="col-span-6">
          Cell
        </Col>
      </Row>,
    );
    const row = host.querySelector('[data-slot="grid-row"]')!;
    const col = host.querySelector('[data-slot="grid-col"]')!;

    expect(row.classList.contains("grid-cols-12")).toBe(true);
    expect(row.classList.contains("grid-cols-24")).toBe(false);
    expect(row.classList.contains("gap-4")).toBe(true);
    expect(row.classList.contains(gridGutters.md)).toBe(false);

    expect(col.classList.contains("col-span-6")).toBe(true);
    expect(col.classList.contains("col-span-12")).toBe(false);
  });
});

describe("Grid behaviour and compound API", () => {
  it("exports Row, Col, GridRow, GridCol, and compound Grid identically", () => {
    expect(Grid.Row).toBe(Row);
    expect(Grid.Col).toBe(Col);
    expect(GridRow).toBe(Row);
    expect(GridCol).toBe(Col);

    const host = mountHost(
      <Grid gutter="sm">
        <Grid.Col span={12}>Left</Grid.Col>
        <Grid.Col span={12}>Right</Grid.Col>
      </Grid>,
    );
    const root = host.querySelector('[data-odui-component="grid"]')!;
    expect(root.classList.contains("grid-cols-24")).toBe(true);
    expect(root.classList.contains("gap-(--od-space-8)")).toBe(true);
    expect(root.querySelectorAll('[data-slot="grid-col"]')).toHaveLength(2);
  });

  it("defaults Row to 24 columns, wrapping flow, stretch alignment, and md gutter", () => {
    const host = mountHost(
      <Row>
        <Col>Full width</Col>
      </Row>,
    );
    const row = host.querySelector('[data-slot="grid-row"]')!;
    const col = host.querySelector('[data-slot="grid-col"]')!;

    expect(row.getAttribute("data-columns")).toBe("24");
    expect(row.getAttribute("data-wrap")).toBe("true");
    expect(row.classList.contains("grid-cols-24")).toBe(true);
    expect(row.classList.contains("grid-flow-row")).toBe(true);
    expect(row.classList.contains("items-stretch")).toBe(true);
    expect(row.classList.contains("gap-(--od-space-12)")).toBe(true);
    expect(col.classList.contains("col-span-full")).toBe(true);
  });

  it("supports numeric gutters, tuples, wrap=false, and custom column counts > 24", () => {
    const host = mountHost(
      <>
        <Row gutter={16} wrap={false} justify="between" align="center">
          <Col span={8}>A</Col>
        </Row>
        <Row gutter={["sm", 20]}>
          <Col span={12}>B</Col>
        </Row>
        <Row gutter={[10, "lg"]}>
          <Col span={12}>C</Col>
        </Row>
        <Row columns={30} gutter={Number.NaN}>
          <Col span={28} offset={2}>
            Wide
          </Col>
        </Row>
      </>,
    );

    const [numeric, mixedA, mixedB, wide] = host.querySelectorAll<HTMLElement>(
      '[data-slot="grid-row"]',
    );

    expect(numeric.style.gap).toBe("16px");
    expect(numeric.getAttribute("data-wrap")).toBe("false");
    expect(numeric.classList.contains("grid-flow-col")).toBe(true);
    expect(numeric.classList.contains("justify-between")).toBe(true);
    expect(numeric.classList.contains("items-center")).toBe(true);

    expect(mixedA.classList.contains("gap-x-(--od-space-8)")).toBe(true);
    expect(mixedA.style.rowGap).toBe("20px");

    expect(mixedB.style.columnGap).toBe("10px");
    expect(mixedB.classList.contains("gap-y-(--od-space-18)")).toBe(true);

    expect(wide.getAttribute("data-columns")).toBe("30");
    expect(wide.style.gridTemplateColumns).toBe("repeat(30, minmax(0, 1fr))");
    expect(wide.style.gap).toBe("");
    const wideCol = wide.querySelector<HTMLElement>('[data-slot="grid-col"]')!;
    expect(wideCol.style.gridColumn).toBe("3 / span 28");
  });

  it("clamps span, offset, and order safely and guards non-finite numbers", () => {
    const host = mountHost(
      <Row columns={Number.NaN}>
        <Col span={0} offset={-5} order={-2}>
          Low
        </Col>
        <Col span={99} offset={99} order={40}>
          High
        </Col>
        <Col span={Number.NaN} offset={Number.POSITIVE_INFINITY} order={Number.NaN}>
          Invalid
        </Col>
        <Col span={8} offset={4} order={3}>
          Normal
        </Col>
      </Row>,
    );

    const row = host.querySelector('[data-slot="grid-row"]')!;
    expect(row.getAttribute("data-columns")).toBe("24");

    const [low, high, invalid, normal] = host.querySelectorAll<HTMLElement>(
      '[data-slot="grid-col"]',
    );

    expect(low.classList.contains("col-span-1")).toBe(true);
    expect(low.getAttribute("data-span")).toBe("1");
    expect(low.getAttribute("data-offset")).toBeNull();
    expect(low.style.order).toBe("-2");

    expect(high.classList.contains("col-span-24")).toBe(true);
    expect(high.classList.contains("col-start-24")).toBe(true);
    expect(high.getAttribute("data-offset")).toBe("23");
    expect(high.style.order).toBe("40");

    expect(invalid.classList.contains("col-span-full")).toBe(true);
    expect(invalid.getAttribute("data-span")).toBeNull();
    expect(invalid.style.order).toBe("");

    expect(normal.classList.contains("col-span-8")).toBe(true);
    expect(normal.classList.contains("col-start-5")).toBe(true);
    expect(normal.classList.contains("order-3")).toBe(true);
  });

  it("emits responsive sm/md/lg/xl span, offset, and order classes", () => {
    const host = mountHost(
      <Row>
        <Col
          span={24}
          sm={12}
          md={{ span: 8, offset: 4, order: 2 }}
          lg={{ span: 6, offset: 0, order: 1 }}
          xl={4}
        >
          Responsive
        </Col>
      </Row>,
    );

    const col = host.querySelector('[data-slot="grid-col"]')!;
    expect(col.classList.contains("col-span-24")).toBe(true);
    expect(col.classList.contains("sm:col-span-12")).toBe(true);
    expect(col.classList.contains("md:col-span-8")).toBe(true);
    expect(col.classList.contains("md:col-start-5")).toBe(true);
    expect(col.classList.contains("md:order-2")).toBe(true);
    expect(col.classList.contains("lg:col-span-6")).toBe(true);
    expect(col.classList.contains("lg:col-start-auto")).toBe(true);
    expect(col.classList.contains("lg:order-1")).toBe(true);
    expect(col.classList.contains("xl:col-span-4")).toBe(true);
    cleanupMounted();

    // Inherited base offset persists across responsive span overrides unless explicitly reset with offset: 0
    const persistHost = mountHost(
      <Row>
        <Col span={12} offset={4} md={8} lg={{ span: 6, offset: 0 }}>
          Offset persists
        </Col>
      </Row>,
    );
    const persistCol = persistHost.querySelector('[data-slot="grid-col"]')!;
    expect(persistCol.classList.contains("col-start-5")).toBe(true);
    expect(persistCol.classList.contains("md:col-span-8")).toBe(true);
    expect(persistCol.classList.contains("md:col-start-5")).toBe(true);
    expect(persistCol.classList.contains("lg:col-start-auto")).toBe(true);
  });

  it("forwards refs, lets callers override data-slot, and scopes data-odui-component to outermost Grid nodes", () => {
    const outerRowRef = createRef<HTMLDivElement>();
    const innerRowRef = createRef<HTMLDivElement>();
    const colRef = createRef<HTMLDivElement>();

    const host = mountHost(
      <>
        <Grid ref={outerRowRef} data-slot="outer-grid" data-odui-component="spoofed">
          <Grid.Col ref={colRef} span={12} data-slot="primary-col" data-odui-component="spoofed">
            <Row ref={innerRowRef} data-slot="nested-row" data-odui-component="spoofed">
              <Col span={24}>Nested</Col>
            </Row>
          </Grid.Col>
        </Grid>
        <Row data-slot="standalone-row" data-odui-component="spoofed">
          <Col span={12}>Standalone Row Child</Col>
        </Row>
        <Col span={6} data-slot="standalone-col" data-odui-component="spoofed">
          Standalone Col
        </Col>
      </>,
    );

    expect(outerRowRef.current?.getAttribute("data-slot")).toBe("outer-grid");
    expect(outerRowRef.current?.getAttribute("data-odui-component")).toBe("grid");
    expect(colRef.current?.getAttribute("data-slot")).toBe("primary-col");
    expect(colRef.current?.getAttribute("data-odui-component")).toBeNull();
    expect(innerRowRef.current?.getAttribute("data-slot")).toBe("nested-row");
    expect(innerRowRef.current?.getAttribute("data-odui-component")).toBeNull();

    const standaloneRow = host.querySelector('[data-slot="standalone-row"]')!;
    expect(standaloneRow.getAttribute("data-odui-component")).toBe("grid");
    expect(standaloneRow.querySelector('[data-slot="grid-col"]')?.getAttribute("data-odui-component")).toBeNull();

    const standaloneCol = host.querySelector('[data-slot="standalone-col"]')!;
    expect(standaloneCol.getAttribute("data-odui-component")).toBe("grid");

    expect(host.querySelectorAll('[data-odui-component="grid"]')).toHaveLength(3);
  });
});
