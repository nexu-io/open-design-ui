import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { Skeleton } from "../src/skeleton.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(cleanupMounted);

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

describe("Skeleton", () => {
  it("emits only classes defined by the library stylesheet across variants", () => {
    const emitted = new Set<string>();
    mountHost(
      <div>
        <Skeleton />
        <Skeleton animation image={{ shape: "circle", size: "small", position: "left" }} />
        <Skeleton image={{ shape: "square", size: "large", position: "right" }} />
      </div>,
    );
    for (const el of document.body.querySelectorAll("*")) {
      for (const cls of el.classList) emitted.add(cls);
    }
    expect(emitted.size).toBeGreaterThan(10);
    expect(unresolved([...emitted])).toEqual([]);
  });

  it("renders three default rows (100%, 100%, 60%) with shimmer animation enabled by default", () => {
    const host = mountHost(<Skeleton />);
    const root = host.querySelector<HTMLElement>('[data-slot="skeleton"]')!;
    const rows = [...host.querySelectorAll<HTMLElement>('[data-slot="skeleton-row"]')];

    expect(root.getAttribute("data-odui-component")).toBe("skeleton");
    expect(root.getAttribute("role")).toBe("status");
    expect(root.getAttribute("aria-busy")).toBe("true");
    expect(root.getAttribute("aria-label")).toBe("加载中");
    expect(root.getAttribute("data-animation")).toBe("true");
    expect(rows).toHaveLength(3);
    expect(rows.map((row) => row.style.width)).toEqual(["100%", "100%", "60%"]);
    for (const row of rows) {
      expect(row.classList.contains("bg-(--od-skeleton-base)")).toBe(true);
    }

    const shimmerCss = readFileSync(path.join(SRC_DIR, "skeleton.css"), "utf8");
    expect(shimmerCss).toContain("@keyframes odui-skeleton-shimmer");
    expect(shimmerCss).toContain("var(--od-skeleton-highlight)");
    expect(shimmerCss).toContain("prefers-reduced-motion: reduce");
  });

  it("honors explicit single-row widths and defaults to a full row", () => {
    const host = mountHost(
      <div>
        <Skeleton text={{ rows: 1 }} />
        <Skeleton text={{ rows: 1, width: 80 }} />
        <Skeleton text={{ rows: 1, width: "50%" }} />
      </div>,
    );
    const rows = [...host.querySelectorAll<HTMLElement>('[data-slot="skeleton-row"]')];
    expect(rows.map((row) => row.style.width)).toEqual(["100%", "80px", "50%"]);
  });

  it("supports disabling animation, custom row counts, explicit widths, and image placement", () => {
    const host = mountHost(
      <Skeleton
        animation={false}
        label="正在加载文章"
        text={{ rows: 4, width: [200, "90%", "80%", "40%"] }}
        image={{ shape: "circle", size: "large", position: "right" }}
      />,
    );
    const root = host.querySelector<HTMLElement>('[data-slot="skeleton"]')!;
    const rows = [...host.querySelectorAll<HTMLElement>('[data-slot="skeleton-row"]')];
    const image = host.querySelector<HTMLElement>('[data-slot="skeleton-image"]')!;

    expect(root.getAttribute("aria-label")).toBe("正在加载文章");
    expect(root.getAttribute("data-animation")).toBeNull();
    expect(rows.map((row) => row.style.width)).toEqual(["200px", "90%", "80%", "40%"]);
    expect(image.classList.contains("rounded-full")).toBe(true);
    expect(image.classList.contains("size-15")).toBe(true);
    expect(root.lastElementChild).toBe(image);
  });

  it("renders children directly when loading is false", () => {
    const host = mountHost(
      <Skeleton loading={false}>
        <p data-testid="loaded-copy">内容已就绪</p>
      </Skeleton>,
    );
    expect(host.querySelector('[data-slot="skeleton"]')).toBeNull();
    expect(host.querySelector('[data-testid="loaded-copy"]')?.textContent).toBe("内容已就绪");
  });
});
