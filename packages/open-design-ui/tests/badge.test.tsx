import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRef } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { Badge, type BadgeSize, type BadgeVariant } from "../src/badge.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const VARIANTS: BadgeVariant[] = [
  "inverted",
  "danger",
  "brand",
  "success",
  "warning",
  "info",
  "neutral",
];
const SIZES: BadgeSize[] = ["sm", "md"];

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

describe("Badge classes", () => {
  it("emits only classes defined by the library stylesheet", () => {
    const emitted = new Set<string>();
    for (const variant of VARIANTS) {
      for (const size of SIZES) {
        const host = mountHost(
          <>
            <Badge variant={variant} size={size} count={8}>
              <button type="button">Inbox</button>
            </Badge>
            <Badge variant={variant} size={size} dot>
              <button type="button">Alerts</button>
            </Badge>
            <Badge variant={variant} size={size} count={120} />
            <Badge variant={variant} size={size} dot />
          </>,
        );
        for (const el of host.querySelectorAll("*")) {
          for (const cls of el.classList) emitted.add(cls);
        }
        cleanupMounted();
      }
    }

    expect(emitted.size).toBeGreaterThan(20);
    expect(unresolved([...emitted])).toEqual([]);
    expect(undefinedCssVars([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["bg-not-a-token", "text-step-999"])).toEqual([
      "bg-not-a-token",
      "text-step-999",
    ]);
  });
});

describe("Badge behaviour and accessibility", () => {
  it("defaults count badges to inverted 22x24px pill and dot badges to 12px Error red dot", () => {
    const host = mountHost(
      <>
        <Badge count={8}>
          <span>Messages</span>
        </Badge>
        <Badge dot>
          <span>Notifications</span>
        </Badge>
      </>,
    );
    const [countWrap, dotWrap] = host.querySelectorAll('[data-odui-component="badge"]');
    const countInd = countWrap.querySelector('[data-slot="badge-indicator"]')!;
    const dotInd = dotWrap.querySelector('[data-slot="badge-indicator"]')!;

    expect(countInd.getAttribute("data-variant")).toBe("inverted");
    expect(countInd.classList.contains("bg-(--od-action)")).toBe(true);
    expect(countInd.classList.contains("text-(--od-on-action)")).toBe(true);
    expect(countInd.classList.contains("min-w-[22px]")).toBe(true);
    expect(countInd.classList.contains("h-6")).toBe(true);
    expect(countInd.classList.contains("px-[5px]")).toBe(true);
    expect(countInd.classList.contains("py-px")).toBe(true);
    expect(countInd.classList.contains("text-step-12")).toBe(true);
    expect(countInd.classList.contains("font-medium")).toBe(true);
    expect(countInd.classList.contains("border-2")).toBe(true);
    expect(countInd.classList.contains("border-bg-0")).toBe(true);

    expect(dotInd.getAttribute("data-variant")).toBe("danger");
    expect(dotInd.classList.contains("bg-(--Error)")).toBe(true);
    expect(dotInd.classList.contains("size-3")).toBe(true);
    expect(dotInd.classList.contains("border-2")).toBe(true);
    expect(dotInd.classList.contains("border-bg-0")).toBe(true);
  });

  it("exposes data-odui-component and overridable data-slot in both wrapped and standalone modes", () => {
    const host = mountHost(
      <>
        <Badge count={3}>
          <span>Messages</span>
        </Badge>
        <Badge count={5} data-slot="unread-count" data-odui-component="custom-badge" />
      </>,
    );
    const [wrapped, standalone] = host.querySelectorAll('[data-odui-component="badge"]');
    expect(wrapped.getAttribute("data-slot")).toBe("badge");
    expect(wrapped.getAttribute("data-odui-component")).toBe("badge");
    expect(standalone.getAttribute("data-slot")).toBe("unread-count");
    expect(standalone.getAttribute("data-odui-component")).toBe("badge");
  });

  it("formats counts with overflowCount and hides zero unless showZero is set", () => {
    const host = mountHost(
      <>
        <Badge count={8} />
        <Badge count={99} />
        <Badge count={100} />
        <Badge count={15} overflowCount={9} />
        <Badge count={0} />
        <Badge count={0} showZero />
        <Badge count={0}>
          <span data-testid="wrapped-zero">Inbox</span>
        </Badge>
      </>,
    );

    const standalone = [...host.querySelectorAll('[data-odui-component="badge"]')];
    expect(standalone).toHaveLength(6);
    expect(standalone[0].textContent).toBe("8");
    expect(standalone[1].textContent).toBe("99");
    expect(standalone[2].textContent).toBe("99+");
    expect(standalone[3].textContent).toBe("9+");
    expect(standalone[4].textContent).toBe("0");
    expect(standalone[5].querySelector('[data-testid="wrapped-zero"]')?.textContent).toBe("Inbox");
    expect(standalone[5].querySelector('[data-slot="badge-indicator"]')).toBeNull();
  });

  it("renders dot mode in both wrapped and standalone forms and respects count=0", () => {
    const host = mountHost(
      <>
        <Badge dot variant="danger">
          <span>Notifications</span>
        </Badge>
        <Badge dot variant="success" />
        <Badge dot count={0} />
        <Badge dot count={0} showZero />
      </>,
    );

    const badges = [...host.querySelectorAll('[data-odui-component="badge"]')];
    expect(badges).toHaveLength(3);

    const indicator = badges[0].querySelector('[data-slot="badge-indicator"]')!;
    expect(indicator.getAttribute("data-dot")).toBe("true");
    expect(indicator.textContent).toBe("");
    expect(indicator.getAttribute("aria-hidden")).toBe("true");
    expect(indicator.classList.contains("border-2")).toBe(true);
    expect(indicator.classList.contains("border-bg-0")).toBe(true);
    expect(indicator.classList.contains("translate-x-[35%]")).toBe(true);
    expect(indicator.classList.contains("-translate-y-[40%]")).toBe(true);

    expect(badges[1].getAttribute("data-dot")).toBe("true");
    expect(badges[2].getAttribute("data-dot")).toBe("true");
  });

  it("exposes accessible status semantics when label is provided and forwards ref", () => {
    const ref = createRef<HTMLSpanElement>();
    const host = mountHost(
      <>
        <Badge ref={ref} count={4} label="4 unread messages">
          <button type="button">Inbox</button>
        </Badge>
        <Badge dot label="Online" variant="success" />
      </>,
    );

    expect(ref.current).toBe(host.querySelector('[data-odui-component="badge"]'));
    const wrappedIndicator = host.querySelector('[data-slot="badge-indicator"]')!;
    expect(wrappedIndicator.getAttribute("role")).toBe("status");
    expect(wrappedIndicator.getAttribute("aria-label")).toBe("4 unread messages");

    const standaloneDot = host.querySelectorAll('[data-odui-component="badge"]')[1];
    expect(standaloneDot.getAttribute("role")).toBe("status");
    expect(standaloneDot.getAttribute("aria-label")).toBe("Online");
    expect(standaloneDot.getAttribute("aria-hidden")).toBeNull();
  });

  it("lets caller className override standalone variant surface via cn", () => {
    const host = mountHost(<Badge count={3} variant="danger" className="bg-accent" />);
    const badge = host.querySelector('[data-odui-component="badge"]')!;
    expect(badge.classList.contains("bg-accent")).toBe(true);
    expect(badge.classList.contains("bg-danger")).toBe(false);
    expect(badge.classList.contains("leading-none")).toBe(true);
  });

  it("forwards aria-label to wrapped indicator without putting aria-label on a role-less span and ignores non-finite counts", () => {
    const host = mountHost(
      <>
        <Badge dot aria-label="Online" variant="success">
          <span>User</span>
        </Badge>
        <Badge count={Number.NaN} />
      </>,
    );
    const wrapped = host.querySelector('[data-odui-component="badge"]')!;
    expect(wrapped.getAttribute("role")).toBeNull();
    expect(wrapped.getAttribute("aria-label")).toBeNull();

    const indicator = wrapped.querySelector('[data-slot="badge-indicator"]')!;
    expect(indicator.getAttribute("role")).toBe("status");
    expect(indicator.getAttribute("aria-label")).toBe("Online");
    expect(indicator.getAttribute("aria-hidden")).toBeNull();

    expect(host.querySelectorAll('[data-odui-component="badge"]')).toHaveLength(1);
  });
});
