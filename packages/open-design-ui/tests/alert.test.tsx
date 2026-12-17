import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, createRef } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Alert, alertActionClasses, type AlertVariant } from "../src/alert.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const VARIANTS: AlertVariant[] = ["info", "success", "warning", "error", "neutral"];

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

function assertPreviewParity(classes: string[], label: string) {
  const realPrefix = {
    hover: ["enabled:hover:", "hover:"],
    active: ["enabled:active:", "active:"],
    focus: ["focus-visible:"],
  };

  for (const [state, prefixes] of Object.entries(realPrefix)) {
    const previewPrefix = `data-[preview-state=${state}]:`;
    const preview = classes
      .filter((cls) => cls.startsWith(previewPrefix))
      .map((cls) => cls.slice(previewPrefix.length));
    const real = classes
      .filter((cls) => prefixes.some((prefix) => cls.startsWith(prefix)))
      .map((cls) => cls.slice(cls.lastIndexOf(":") + 1));

    expect([...preview].sort(), `${label} ${state}`).toEqual([...real].sort());
    expect(preview.length, `${label} ${state}`).toBeGreaterThan(0);
  }
}

describe("Alert classes", () => {
  it("emits only classes defined by the library stylesheet", () => {
    const emitted = new Set<string>();
    for (const variant of VARIANTS) {
      const host = mountHost(
        <>
          <Alert variant={variant} description="Workspace settings synced." closable />
          <Alert variant={variant} compact showIcon={false} description="Compact note." />
          <Alert
            variant={variant}
            title="Update available"
            description="Reload to apply."
            action={
              <button type="button" className={alertActionClasses}>
                Reload
              </button>
            }
            closable
          >
            Extra details
          </Alert>
        </>,
      );
      for (const el of host.querySelectorAll("*")) {
        for (const cls of el.classList) emitted.add(cls);
      }
      cleanupMounted();
    }

    expect(emitted.size).toBeGreaterThan(25);
    expect(unresolved([...emitted])).toEqual([]);
    expect(undefinedCssVars([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["bg-not-a-token", "text-step-999"])).toEqual([
      "bg-not-a-token",
      "text-step-999",
    ]);
  });

  it("keeps every interactive state on the close button and action recipe paired with data-preview-state", () => {
    const host = mountHost(<Alert variant="info" description="Dismissible notice" closable />);
    const closeButton = host.querySelector<HTMLButtonElement>('[data-slot="alert-close"]');
    expect(closeButton).not.toBeNull();
    assertPreviewParity([...closeButton!.classList], "alert-close");
    assertPreviewParity(alertActionClasses.split(/\s+/).filter(Boolean), "alert-action");
  });

  it("uses a motion token that zeroes itself under prefers-reduced-motion", () => {
    const host = mountHost(<Alert closable description="Notice" />);
    const closeButton = host.querySelector('[data-slot="alert-close"]')!;
    expect([...closeButton.classList]).toContain("duration-press");
    expect(compileLibraryCss(["duration-press"])).toMatch(
      /\.duration-press \{[\s\S]*?prefers-reduced-motion: reduce[\s\S]*?transition-duration: 0ms/,
    );
  });
});

describe("Alert behaviour and accessibility", () => {
  it("exposes data-odui-component and overridable data-slot attributes", () => {
    const host = mountHost(
      <>
        <Alert description="Default slot" />
        <Alert
          description="Custom slot"
          data-slot="banner"
          data-odui-component="custom-alert"
        />
      </>,
    );
    const [defaultAlert, customAlert] = host.querySelectorAll('[data-odui-component="alert"]');
    expect(defaultAlert.getAttribute("data-slot")).toBe("alert");
    expect(defaultAlert.getAttribute("data-odui-component")).toBe("alert");
    expect(customAlert.getAttribute("data-slot")).toBe("banner");
    expect(customAlert.getAttribute("data-odui-component")).toBe("alert");
  });

  it("maps default ARIA roles by variant and uses v33 solid alert tokens", () => {
    const host = mountHost(
      <>
        <Alert variant="info" description="Info" />
        <Alert variant="success" description="Success" />
        <Alert variant="neutral" description="Neutral" />
        <Alert variant="warning" description="Warning" />
        <Alert variant="error" description="Error" />
        <Alert variant="error" role="status" description="Polite error" />
      </>,
    );
    const alerts = [...host.querySelectorAll('[data-odui-component="alert"]')];
    expect(alerts.map((el) => el.getAttribute("role"))).toEqual([
      "status",
      "status",
      "status",
      "alert",
      "alert",
      "status",
    ]);
    expect(alerts[0].classList.contains("bg-(--od-alert-info-bg)")).toBe(true);
    expect(alerts[0].classList.contains("text-(--od-alert-ink)")).toBe(true);
    expect(alerts[1].classList.contains("bg-(--od-alert-success-bg)")).toBe(true);
    expect(alerts[3].classList.contains("bg-(--od-alert-warning-bg)")).toBe(true);
    expect(alerts[4].classList.contains("bg-(--od-alert-error-bg)")).toBe(true);
  });

  it("uses v33 pill geometry without title, 16px card radius with title, and supports compact text", () => {
    const host = mountHost(
      <>
        <Alert description="Short note" />
        <Alert compact description="Compact note" />
        <Alert title="Saved" description="All changes are synced." />
      </>,
    );
    const [pillAlert, compactAlert, titledAlert] = host.querySelectorAll(
      '[data-odui-component="alert"]',
    );

    expect(pillAlert.classList.contains("rounded-full")).toBe(true);
    expect(pillAlert.classList.contains("p-(--Spacing-4)")).toBe(true);
    expect(
      pillAlert.querySelector('[data-slot="alert-description"]')?.classList.contains("text-step-13"),
    ).toBe(true);
    expect(pillAlert.querySelector('[data-slot="alert-icon"]')?.classList.contains("mt-[1px]")).toBe(
      true,
    );

    expect(compactAlert.classList.contains("p-(--Spacing-4)")).toBe(true);
    expect(compactAlert.getAttribute("data-compact")).toBe("true");
    expect(
      compactAlert
        .querySelector('[data-slot="alert-description"]')
        ?.classList.contains("text-step-12"),
    ).toBe(true);
    expect(compactAlert.querySelector('[data-slot="alert-icon"]')?.classList.contains("mt-0")).toBe(
      true,
    );

    expect(titledAlert.classList.contains("rounded-xl")).toBe(true);
    expect(titledAlert.classList.contains("p-(--Spacing-4)")).toBe(true);
    const titleEl = titledAlert.querySelector('[data-slot="alert-title"]')!;
    expect(titleEl.textContent).toBe("Saved");
    expect(titleEl.classList.contains("text-step-14")).toBe(true);
    expect(titleEl.classList.contains("mb-(--Spacing-2)")).toBe(true);
    expect(
      titledAlert
        .querySelector('[data-slot="alert-description"]')
        ?.classList.contains("text-step-12"),
    ).toBe(true);
    expect(
      titledAlert.querySelector('[data-slot="alert-icon"]')?.classList.contains("mt-[1.5px]"),
    ).toBe(true);
  });

  it("renders a default status icon, supports custom icons, and hides icon when showIcon is false", () => {
    const host = mountHost(
      <>
        <Alert variant="success" description="Default icon" />
        <Alert variant="info" icon={<span data-testid="custom-icon">★</span>} description="Custom icon" />
        <Alert variant="warning" showIcon={false} description="No icon" />
        <Alert variant="error" icon={null} description="Null icon" />
      </>,
    );
    const alerts = [...host.querySelectorAll('[data-odui-component="alert"]')];
    expect(alerts[0].querySelector('[data-slot="alert-icon"] svg')).not.toBeNull();
    expect(alerts[1].querySelector('[data-testid="custom-icon"]')?.textContent).toBe("★");
    expect(alerts[2].querySelector('[data-slot="alert-icon"]')).toBeNull();
    expect(alerts[3].querySelector('[data-slot="alert-icon"]')).toBeNull();
  });

  it("dismisses when close button is clicked and invokes onClose", () => {
    const onClose = vi.fn();
    const host = mountHost(
      <Alert
        variant="warning"
        title="Unsaved changes"
        description="Save before leaving."
        closable
        closeLabel="Dismiss warning"
        onClose={onClose}
        data-preview-state="hover"
      />,
    );

    const closeBtn = host.querySelector<HTMLButtonElement>('[data-slot="alert-close"]');
    expect(closeBtn).not.toBeNull();
    expect(closeBtn?.parentElement?.classList.contains("pe-(--Spacing-2)")).toBe(true);
    expect(closeBtn?.classList.contains("size-7")).toBe(true);
    expect(closeBtn?.classList.contains("hover:bg-current/12")).toBe(true);
    expect(closeBtn?.getAttribute("aria-label")).toBe("Dismiss warning");
    expect(closeBtn?.getAttribute("data-preview-state")).toBe("hover");

    act(() => closeBtn!.click());

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(host.querySelector('[data-odui-component="alert"]')).toBeNull();
  });

  it("renders action slot, children fallback, default closeLabel, and forwards ref", () => {
    const ref = createRef<HTMLDivElement>();
    const host = mountHost(
      <Alert
        ref={ref}
        closable
        className="w-full"
        action={
          <button type="button" className={alertActionClasses}>
            Undo
          </button>
        }
      >
        Item archived.
      </Alert>,
    );

    const root = host.querySelector('[data-odui-component="alert"]')!;
    expect(ref.current).toBe(root);
    expect(root.classList.contains("w-full")).toBe(true);
    expect(root.classList.contains("w-fit")).toBe(false);
    expect(host.querySelector('[data-slot="alert-description"]')?.textContent).toBe("Item archived.");
    const action = host.querySelector('[data-slot="alert-action"] button')!;
    expect(action.textContent).toBe("Undo");
    expect(action.classList.contains("font-normal")).toBe(true);
    expect(action.classList.contains("px-(--Spacing-4)")).toBe(true);
    expect(host.querySelector('[data-slot="alert-close"]')?.getAttribute("aria-label")).toBe(
      "Close alert",
    );
  });
});
