import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, useState } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { Button } from "../src/button.js";
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
  resolveTooltipPlacement,
  type TooltipPlacement,
  type TooltipSize,
} from "../src/tooltip.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(cleanupMounted);

async function flushAnimations() {
  await act(async () => {
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => setTimeout(resolve, 0));
    });
  });
}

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

function assertPreviewParity(el: Element, label: string) {
  const classes = [...el.classList];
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

const ALL_PLACEMENTS: readonly TooltipPlacement[] = [
  "top",
  "top-start",
  "top-end",
  "bottom",
  "bottom-start",
  "bottom-end",
  "left",
  "left-start",
  "left-end",
  "right",
  "right-start",
  "right-end",
];

const SIZES: readonly TooltipSize[] = ["standard", "large"];

describe("Tooltip classes and tokens", () => {
  it("emits only classes defined by the library stylesheet across standard and large sizes", () => {
    const emitted = new Set<string>();
    for (const size of SIZES) {
      mountHost(
        <Tooltip defaultOpen>
          <TooltipTrigger>Inspect</TooltipTrigger>
          <TooltipContent size={size} placement="top">
            Single-line hint
          </TooltipContent>
        </Tooltip>,
      );
      for (const el of document.body.querySelectorAll("*")) {
        for (const cls of el.classList) emitted.add(cls);
      }
      cleanupMounted();
    }

    expect(emitted.size).toBeGreaterThan(20);
    expect(unresolved([...emitted])).toEqual([]);
  });

  it.each([
    ["standard", "min-h-[30px]"],
    ["large", "min-h-[38px]"],
    ["mini", "min-h-[30px]"],
    ["default", "min-h-[38px]"],
  ] as const)("keeps shared padding and regular weight at the %s height", (size, minHeight) => {
    mountHost(
      <Tooltip defaultOpen>
        <TooltipTrigger>Spec</TooltipTrigger>
        <TooltipContent size={size}>OpenDesign</TooltipContent>
      </Tooltip>,
    );
    const popup = document.body.querySelector('[data-slot="tooltip"]')!;
    expect(popup.getAttribute("data-size")).toBe(size);
    expect([...popup.classList]).toEqual(expect.arrayContaining(["px-2", "py-0.5", minHeight, "content-center"]));
    expect(popup.classList).toContain("font-normal");
    expect(popup.classList).not.toContain("font-medium");
  });

  it("defaults to a standard 30px single-line pill with a matching arrow", () => {
    mountHost(
      <Tooltip defaultOpen>
        <TooltipTrigger>Action</TooltipTrigger>
        <TooltipContent placement="top">
          Copy share link
        </TooltipContent>
      </Tooltip>,
    );

    const trigger = document.body.querySelector('[data-slot="tooltip-trigger"]')!;
    const popup = document.body.querySelector('[data-slot="tooltip"]')!;
    const arrow = document.body.querySelector('[data-slot="tooltip-arrow"]')!;

    assertPreviewParity(trigger, "TooltipTrigger");
    expect(popup.getAttribute("data-variant")).toBe("hint");
    expect(popup.getAttribute("data-size")).toBe("standard");
    expect(popup.classList.contains("bg-(--od-hint-bg)")).toBe(true);
    expect(popup.classList.contains("text-(--od-hint-ink)")).toBe(true);
    expect(popup.classList.contains("rounded-full")).toBe(true);
    expect(popup.classList.contains("whitespace-nowrap")).toBe(true);
    expect([...popup.classList]).toEqual(expect.arrayContaining(["px-2", "py-0.5", "min-h-[30px]"]));
    expect(arrow.classList.contains("bg-(--od-hint-bg)")).toBe(true);
    expect(arrow.classList.contains("-z-10")).toBe(true);
    expect(arrow.classList.contains("data-[side=right]:left-0")).toBe(true);
    expect(arrow.classList.contains("data-[side=right]:scale-150")).toBe(true);
    expect(arrow.classList.contains("data-[side=left]:right-0")).toBe(true);
    expect(arrow.classList.contains("data-[side=left]:scale-150")).toBe(true);
    expect(arrow.classList.contains("data-[side=right]:-left-1")).toBe(false);
    expect(arrow.classList.contains("data-[side=left]:-right-1")).toBe(false);
  });
});

describe("Tooltip behaviour", () => {
  it("reuses Popover hover/click-to-pin open and Escape dismissal", async () => {
    const host = mountHost(
      <Tooltip>
        <TooltipTrigger>Hint</TooltipTrigger>
        <TooltipContent placement="top">Single-line tooltip</TooltipContent>
      </Tooltip>,
    );

    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="tooltip-trigger"]')!;
    expect(document.body.querySelector('[data-slot="tooltip"]')).toBeNull();

    act(() => trigger.click());
    const popup = document.body.querySelector<HTMLElement>('[data-slot="tooltip"]')!;
    expect(popup).not.toBeNull();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    act(() => {
      popup.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await flushAnimations();
    expect(document.body.querySelector('[data-slot="tooltip"]')).toBeNull();
  });

  it("supports controlled open and onOpenChange", async () => {
    const events: boolean[] = [];

    function ControlledTooltip() {
      const [open, setOpen] = useState(false);
      return (
        <Tooltip
          open={open}
          onOpenChange={(next) => {
            events.push(next);
            setOpen(next);
          }}
        >
          <TooltipTrigger>Toggle</TooltipTrigger>
          <TooltipContent>Controlled hint</TooltipContent>
        </Tooltip>
      );
    }

    const host = mountHost(<ControlledTooltip />);
    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="tooltip-trigger"]')!;

    act(() => trigger.click());
    expect(events).toEqual([true]);
    expect(document.body.querySelector('[data-slot="tooltip"]')).not.toBeNull();

    act(() => trigger.click());
    expect(events).toEqual([true, false]);
    await flushAnimations();
    expect(document.body.querySelector('[data-slot="tooltip"]')).toBeNull();
  });

  it("maps all 12 placements accurately via resolveTooltipPlacement", () => {
    for (const placement of ALL_PLACEMENTS) {
      const expected = resolveTooltipPlacement(placement);
      const [rawSide, rawAlign] = placement.split("-");
      expect(expected).toEqual({ side: rawSide, align: rawAlign ?? "center" });

      mountHost(
        <Tooltip defaultOpen>
          <TooltipTrigger>{placement}</TooltipTrigger>
          <TooltipContent
            placement={placement}
            collisionAvoidance={{ side: "none", align: "none", fallbackAxisSide: "none" }}
          >
            {placement}
          </TooltipContent>
        </Tooltip>,
      );

      const popup = document.body.querySelector('[data-slot="tooltip"]')!;
      const arrow = document.body.querySelector('[data-slot="tooltip-arrow"]')!;
      expect(popup.getAttribute("data-side"), placement).toBe(expected.side);
      expect(popup.getAttribute("data-align"), placement).toBe(expected.align);
      expect(arrow.getAttribute("data-side"), `${placement} arrow`).toBe(expected.side);

      cleanupMounted();
    }
  });

  it("supports arrow={false}, custom TooltipArrow, and non-overridable data-odui-component", () => {
    const host = mountHost(
      <Tooltip defaultOpen>
        <TooltipTrigger
          data-preview-state="hover"
          data-slot="custom-tooltip-trigger"
          data-odui-component="override-attempt"
        >
          Open
        </TooltipTrigger>
        <TooltipContent
          arrow={false}
          data-slot="custom-tooltip"
          data-odui-component="override-attempt"
        >
          <TooltipArrow className="size-2.5" />
          Single-line hint
        </TooltipContent>
      </Tooltip>,
    );

    const trigger = host.querySelector('[data-slot="custom-tooltip-trigger"]')!;
    const popup = document.body.querySelector('[data-slot="custom-tooltip"]')!;
    const arrow = document.body.querySelector('[data-slot="tooltip-arrow"]')!;

    expect(trigger.getAttribute("data-odui-component")).toBe("tooltip");
    expect(trigger.getAttribute("data-preview-state")).toBe("hover");
    expect(popup.getAttribute("data-odui-component")).toBe("tooltip");
    expect(arrow.classList.contains("size-2.5")).toBe(true);
    expect(document.body.querySelectorAll('[data-odui-component="tooltip"]')).toHaveLength(2);
  });

  it("composes cleanly with Button via the render prop", () => {
    const host = mountHost(
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" size="sm" />}>Share</TooltipTrigger>
        <TooltipContent>Copy share link</TooltipContent>
      </Tooltip>,
    );

    const trigger = host.querySelector<HTMLButtonElement>("button")!;
    expect(trigger.getAttribute("data-odui-component")).toBe("button");
    expect(trigger.classList.contains("bg-hover")).toBe(false);

    act(() => trigger.click());
    expect(document.body.querySelector('[data-slot="tooltip"]')).not.toBeNull();
  });
});
