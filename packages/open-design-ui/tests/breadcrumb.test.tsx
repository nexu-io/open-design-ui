import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../src/breadcrumb.js";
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

describe("Breadcrumb classes", () => {
  it("emits only classes defined by the library stylesheet", () => {
    const emitted = new Set<string>();
    const host = mountHost(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#components">Components</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );

    for (const el of host.querySelectorAll("*")) {
      for (const cls of el.classList) emitted.add(cls);
    }

    expect(emitted.size).toBeGreaterThan(15);
    expect(unresolved([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["bg-not-a-token", "text-step-999"])).toEqual([
      "bg-not-a-token",
      "text-step-999",
    ]);
  });

  it("keeps every interactive state paired with data-preview-state on BreadcrumbLink", () => {
    const realPrefix = {
      hover: ["hover:"],
      active: ["active:"],
      focus: ["focus-visible:"],
    };

    const host = mountHost(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home">Home</BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );
    const classes = [...host.querySelector("a")!.classList];

    for (const [state, prefixes] of Object.entries(realPrefix)) {
      const previewPrefix = `data-[preview-state=${state}]:`;
      const preview = classes
        .filter((cls) => cls.startsWith(previewPrefix))
        .map((cls) => cls.slice(previewPrefix.length));
      const real = classes
        .filter((cls) => prefixes.some((prefix) => cls.startsWith(prefix)))
        .map((cls) => cls.slice(cls.lastIndexOf(":") + 1));

      expect([...preview].sort(), state).toEqual([...real].sort());
      expect(preview.length, state).toBeGreaterThan(0);
    }
  });
});

describe("Breadcrumb behaviour and accessibility", () => {
  it("renders semantic nav, ordered list, separators, ellipsis and current page attributes", () => {
    const host = mountHost(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Laptop</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );

    const nav = host.querySelector("nav")!;
    expect(nav.getAttribute("aria-label")).toBe("Breadcrumb");
    expect(nav.getAttribute("data-slot")).toBe("breadcrumb");
    expect(nav.getAttribute("data-odui-component")).toBe("breadcrumb");

    const list = nav.querySelector("ol")!;
    expect(list.getAttribute("data-slot")).toBe("breadcrumb-list");

    const separators = nav.querySelectorAll('[data-slot="breadcrumb-separator"]');
    expect(separators).toHaveLength(2);
    expect(separators[0].textContent).toBe("/");
    expect(separators[0].getAttribute("role")).toBe("presentation");
    expect(separators[0].getAttribute("aria-hidden")).toBe("true");

    const ellipsis = nav.querySelector('[data-slot="breadcrumb-ellipsis"]')!;
    expect(ellipsis.getAttribute("aria-hidden")).toBeNull();
    expect(ellipsis.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(ellipsis.querySelector(".sr-only")?.textContent).toBe("More");

    const page = nav.querySelector('[data-slot="breadcrumb-page"]')!;
    expect(page.tagName).toBe("SPAN");
    expect(page.getAttribute("role")).toBe("link");
    expect(page.getAttribute("aria-disabled")).toBe("true");
    expect(page.getAttribute("aria-current")).toBe("page");
    expect(page.textContent).toBe("Laptop");
  });

  it("propagates custom separator from Breadcrumb and allows per-separator overrides", () => {
    const host = mountHost(
      <Breadcrumb separator=">">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#home">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#docs">Docs</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>·</BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbPage>Tokens</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );

    const separators = host.querySelectorAll('[data-slot="breadcrumb-separator"]');
    expect(separators[0].textContent).toBe(">");
    expect(separators[1].textContent).toBe("·");
  });

  it("lets callers override data-slot and aria-label while preserving data-odui-component", () => {
    const host = mountHost(
      <Breadcrumb
        aria-label="Project path"
        data-slot="project-breadcrumb"
        data-odui-component="custom-breadcrumb"
      >
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage>Workspace</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );

    const nav = host.querySelector("nav")!;
    expect(nav.getAttribute("aria-label")).toBe("Project path");
    expect(nav.getAttribute("data-slot")).toBe("project-breadcrumb");
    expect(nav.getAttribute("data-odui-component")).toBe("breadcrumb");
  });

  it("fires click handler on BreadcrumbLink even when data-preview-state is forced", () => {
    let clicks = 0;
    const host = mountHost(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink
              href="#home"
              data-preview-state="hover"
              onClick={(event) => {
                event.preventDefault();
                clicks += 1;
              }}
            >
              Home
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );

    const link = host.querySelector<HTMLAnchorElement>("a")!;
    expect(link.getAttribute("data-preview-state")).toBe("hover");

    act(() => link.click());
    expect(clicks).toBe(1);
  });
});
