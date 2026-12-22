import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, useState } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { Button, buttonSizes } from "../src/button.js";
import {
  Popover,
  PopoverArrow,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  resolvePopoverPlacement,
  type PopoverPlacement,
  type PopoverSize,
  type PopoverVariant,
} from "../src/popover.js";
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

const ALL_PLACEMENTS: readonly PopoverPlacement[] = [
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

const VARIANTS: readonly PopoverVariant[] = ["card", "hint"];
const SIZES: readonly PopoverSize[] = ["default", "mini"];

describe("Popover classes and tokens", () => {
  it("emits only classes defined by the library stylesheet across card and hint variants/sizes", () => {
    const emitted = new Set<string>();
    for (const variant of VARIANTS) {
      for (const size of SIZES) {
        mountHost(
          <Popover defaultOpen>
            <PopoverTrigger>Inspect</PopoverTrigger>
            <PopoverContent variant={variant} size={size} placement="top">
              <PopoverTitle>Export settings</PopoverTitle>
              <PopoverDescription>Changes apply only to the current frame.</PopoverDescription>
              <PopoverClose>Done</PopoverClose>
            </PopoverContent>
          </Popover>,
        );
        for (const el of document.body.querySelectorAll("*")) {
          for (const cls of el.classList) emitted.add(cls);
        }
        cleanupMounted();
      }
    }

    expect(emitted.size).toBeGreaterThan(25);
    expect(unresolved([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["bg-not-a-token", "text-step-999"])).toEqual([
      "bg-not-a-token",
      "text-step-999",
    ]);
  });

  it("keeps every interactive state paired with data-preview-state and uses v33 tokens + blue outline-ring", () => {
    mountHost(
      <Popover defaultOpen>
        <PopoverTrigger>Details</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Details</PopoverTitle>
          <PopoverClose>Close</PopoverClose>
        </PopoverContent>
      </Popover>,
    );

    const trigger = document.body.querySelector('[data-slot="popover-trigger"]')!;
    const close = document.body.querySelector('[data-slot="popover-close"]')!;
    const popup = document.body.querySelector('[data-slot="popover"]')!;
    const title = popup.querySelector('[data-slot="popover-title"]')!;
    const arrow = document.body.querySelector('[data-slot="popover-arrow"]')!;

    assertPreviewParity(trigger, "PopoverTrigger");
    assertPreviewParity(close, "PopoverClose");
    expect(trigger.classList.contains("bg-hover")).toBe(true);
    expect(trigger.classList.contains("min-h-9")).toBe(true);
    expect(trigger.classList.contains("rounded-full")).toBe(true);
    expect(close.classList.contains("rounded-full")).toBe(true);
    expect(trigger.classList.contains("focus-visible:outline-ring")).toBe(true);
    expect([...close.classList]).toEqual(expect.arrayContaining([...buttonSizes.xs.split(" "), "border", "border-transparent"]));
    expect(close.classList.contains("font-normal")).toBe(true);
    expect(close.classList.contains("focus-visible:outline-ring")).toBe(true);
    expect(title.classList).toContain("font-medium");
    expect([...popup.classList]).toEqual(expect.arrayContaining(["px-2", "py-2"]));
    expect(popup.classList.contains("rounded-(--r4)")).toBe(true);
    expect(popup.classList.contains("shadow-popover-v33")).toBe(true);
    expect(popup.classList.contains("border")).toBe(false);
    expect(arrow.classList.contains("bg-raised")).toBe(true);
    expect(arrow.classList.contains("border-border")).toBe(false);
  });

  it("renders v33 dark hint variant with default (38px) and mini (30px) sizes and matching arrow", () => {
    mountHost(
      <Popover defaultOpen>
        <PopoverTrigger>Delete</PopoverTrigger>
        <PopoverContent variant="hint" size="default" placement="top">
          Deleting clears all local data
        </PopoverContent>
      </Popover>,
    );

    const defaultPopup = document.body.querySelector('[data-slot="popover"]')!;
    const defaultArrow = document.body.querySelector('[data-slot="popover-arrow"]')!;
    expect(defaultPopup.getAttribute("data-variant")).toBe("hint");
    expect(defaultPopup.getAttribute("data-size")).toBe("default");
    expect(defaultPopup.classList.contains("bg-(--od-hint-bg)")).toBe(true);
    expect(defaultPopup.classList.contains("text-(--od-hint-ink)")).toBe(true);
    expect([...defaultPopup.classList]).toEqual(expect.arrayContaining(["px-2", "py-0.5", "min-h-[38px]", "content-center"]));
    expect(defaultPopup.classList.contains("rounded-full")).toBe(true);
    expect(defaultPopup.classList.contains("leading-[22px]")).toBe(true);
    expect(defaultArrow.classList.contains("bg-(--od-hint-bg)")).toBe(true);
    cleanupMounted();

    mountHost(
      <Popover defaultOpen>
        <PopoverTrigger>Version</PopoverTrigger>
        <PopoverContent variant="hint" size="mini" placement="top">
          13
        </PopoverContent>
      </Popover>,
    );

    const miniPopup = document.body.querySelector('[data-slot="popover"]')!;
    expect(miniPopup.getAttribute("data-size")).toBe("mini");
    expect([...miniPopup.classList]).toEqual(expect.arrayContaining(["px-2", "py-0.5", "min-h-[30px]", "content-center"]));
    expect(miniPopup.classList.contains("rounded-full")).toBe(true);
  });

  it("falls back to 16px radius when a hint popover wraps onto multiple lines", () => {
    const originalClientHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientHeight");
    Object.defineProperty(HTMLElement.prototype, "clientHeight", {
      configurable: true,
      get() {
        return this.getAttribute?.("data-slot") === "popover" ? 60 : 0;
      },
    });
    try {
      mountHost(
        <Popover defaultOpen>
          <PopoverTrigger>Long hint</PopoverTrigger>
          <PopoverContent variant="hint" size="default" placement="top">
            A longer hint message that wraps across multiple lines
          </PopoverContent>
        </Popover>,
      );

      const popup = document.body.querySelector('[data-slot="popover"]')!;
      expect([...popup.classList]).toEqual(expect.arrayContaining(["px-2", "py-0.5"]));
      expect(popup.classList.contains("rounded-(--r4)")).toBe(true);
      expect(popup.classList.contains("rounded-full")).toBe(false);
    } finally {
      if (originalClientHeight) {
        Object.defineProperty(HTMLElement.prototype, "clientHeight", originalClientHeight);
      } else {
        delete (HTMLElement.prototype as { clientHeight?: number }).clientHeight;
      }
    }
  });

  it("uses reduced-motion duration tokens on popup and controls", () => {
    mountHost(
      <Popover defaultOpen>
        <PopoverTrigger>Details</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Details</PopoverTitle>
        </PopoverContent>
      </Popover>,
    );

    const popup = document.body.querySelector('[data-slot="popover"]')!;
    expect([...popup.classList]).toContain("duration-open");
    expect([...popup.classList]).toContain("data-[ending-style]:duration-close");
    expect(compileLibraryCss(["duration-open"])).toMatch(
      /\.duration-open \{[\s\S]*?prefers-reduced-motion: reduce[\s\S]*?transition-duration: 0ms/,
    );
    expect(compileLibraryCss(["duration-close"])).toMatch(
      /\.duration-close \{[\s\S]*?prefers-reduced-motion: reduce[\s\S]*?transition-duration: 0ms/,
    );
  });
});

describe("Popover behaviour", () => {
  it("opens on trigger click, closes via PopoverClose, and closes on Escape", async () => {
    const host = mountHost(
      <Popover>
        <PopoverTrigger>Open card</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Popover card</PopoverTitle>
          <PopoverDescription>Contextual detail text.</PopoverDescription>
          <PopoverClose>Dismiss</PopoverClose>
        </PopoverContent>
      </Popover>,
    );

    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="popover-trigger"]')!;
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    act(() => trigger.click());

    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    const closeBtn = document.body.querySelector<HTMLButtonElement>('[data-slot="popover-close"]')!;
    act(() => closeBtn.click());
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await flushAnimations();
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();

    // Re-open and close with Escape
    act(() => trigger.click());
    const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]')!;
    expect(dialog).not.toBeNull();

    act(() => {
      dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await flushAnimations();
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });

  it("supports triggerMode='hover' and click-to-pin open", async () => {
    const host = mountHost(
      <Popover triggerMode="hover">
        <PopoverTrigger>Top</PopoverTrigger>
        <PopoverContent placement="top">
          <PopoverTitle>Hover popover</PopoverTitle>
        </PopoverContent>
      </Popover>,
    );

    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="popover-trigger"]')!;
    act(() => trigger.click());
    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    act(() => trigger.click());
    await flushAnimations();
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });

  it("supports controlled open and onOpenChange", async () => {
    const events: boolean[] = [];

    function ControlledDemo() {
      const [open, setOpen] = useState(false);
      return (
        <Popover
          open={open}
          onOpenChange={(next) => {
            events.push(next);
            setOpen(next);
          }}
        >
          <PopoverTrigger>Toggle</PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Controlled</PopoverTitle>
            <PopoverClose>Close</PopoverClose>
          </PopoverContent>
        </Popover>
      );
    }

    const host = mountHost(<ControlledDemo />);
    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="popover-trigger"]')!;

    act(() => trigger.click());
    expect(events).toEqual([true]);
    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();

    const closeBtn = document.body.querySelector<HTMLButtonElement>('[data-slot="popover-close"]')!;
    act(() => closeBtn.click());
    expect(events).toEqual([true, false]);
    await flushAnimations();
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });

  it("maps all 12 placements accurately to Base UI side and align attributes", () => {
    for (const placement of ALL_PLACEMENTS) {
      const expected = resolvePopoverPlacement(placement);
      const [rawSide, rawAlign] = placement.split("-");
      expect(expected).toEqual({ side: rawSide, align: rawAlign ?? "center" });

      mountHost(
        <Popover defaultOpen>
          <PopoverTrigger>{placement}</PopoverTrigger>
          <PopoverContent
            placement={placement}
            collisionAvoidance={{ side: "none", align: "none", fallbackAxisSide: "none" }}
          >
            <PopoverTitle>{placement}</PopoverTitle>
          </PopoverContent>
        </Popover>,
      );

      const popup = document.body.querySelector('[data-slot="popover"]')!;
      const arrow = document.body.querySelector('[data-slot="popover-arrow"]')!;
      expect(popup.getAttribute("data-side"), placement).toBe(expected.side);
      expect(popup.getAttribute("data-align"), placement).toBe(expected.align);
      expect(arrow.getAttribute("data-side"), `${placement} arrow`).toBe(expected.side);

      cleanupMounted();
    }
  });

  it("renders an arrow by default and omits it when arrow={false}", () => {
    mountHost(
      <Popover defaultOpen>
        <PopoverTrigger>With arrow</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Default arrow</PopoverTitle>
        </PopoverContent>
      </Popover>,
    );
    const arrow = document.body.querySelector('[data-slot="popover-arrow"]');
    expect(arrow).not.toBeNull();
    expect(arrow?.getAttribute("aria-hidden")).toBe("true");
    cleanupMounted();

    mountHost(
      <Popover defaultOpen>
        <PopoverTrigger>Without arrow</PopoverTrigger>
        <PopoverContent arrow={false}>
          <PopoverTitle>No arrow</PopoverTitle>
        </PopoverContent>
      </Popover>,
    );
    expect(document.body.querySelector('[data-slot="popover-arrow"]')).toBeNull();
    cleanupMounted();

    mountHost(
      <Popover defaultOpen>
        <PopoverTrigger>Custom arrow</PopoverTrigger>
        <PopoverContent arrow={false}>
          <PopoverArrow className="size-2.5" />
          <PopoverTitle>Custom arrow</PopoverTitle>
        </PopoverContent>
      </Popover>,
    );
    expect(document.body.querySelector('[data-slot="popover-arrow"]')?.classList.contains("size-2.5")).toBe(true);
  });

  it("wires dialog accessibility attributes to title and description", () => {
    mountHost(
      <Popover defaultOpen>
        <PopoverTrigger>Info</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Render quality</PopoverTitle>
          <PopoverDescription>Higher samples improve edges at extra render cost.</PopoverDescription>
        </PopoverContent>
      </Popover>,
    );

    const dialog = document.body.querySelector('[role="dialog"]')!;
    const title = document.body.querySelector('[data-slot="popover-title"]')!;
    const description = document.body.querySelector('[data-slot="popover-description"]')!;

    expect(title.id).toBeTruthy();
    expect(description.id).toBeTruthy();
    expect(dialog.getAttribute("aria-labelledby")).toBe(title.id);
    expect(dialog.getAttribute("aria-describedby")).toBe(description.id);
  });

  it("exposes data-odui-component and overridable data-slot attributes, and keeps data-preview-state interactive", async () => {
    const host = mountHost(
      <Popover defaultOpen>
        <PopoverTrigger
          data-preview-state="hover"
          data-slot="custom-trigger"
          data-odui-component="override-attempt"
        >
          Open
        </PopoverTrigger>
        <PopoverContent data-slot="custom-popover" data-odui-component="override-attempt">
          <PopoverTitle>Card</PopoverTitle>
          <PopoverClose data-preview-state="focus" data-slot="custom-close">
            Close
          </PopoverClose>
        </PopoverContent>
      </Popover>,
    );

    const trigger = host.querySelector('[data-slot="custom-trigger"]')!;
    const popup = document.body.querySelector('[data-slot="custom-popover"]')!;
    const closeBtn = document.body.querySelector<HTMLButtonElement>('[data-slot="custom-close"]')!;

    expect(trigger.getAttribute("data-odui-component")).toBe("popover");
    expect(trigger.getAttribute("data-preview-state")).toBe("hover");
    expect(popup.getAttribute("data-odui-component")).toBe("popover");
    expect(closeBtn.getAttribute("data-odui-component")).toBeNull();
    expect(closeBtn.getAttribute("data-preview-state")).toBe("focus");
    expect(document.body.querySelectorAll('[data-odui-component="popover"]')).toHaveLength(2);

    act(() => closeBtn.click());
    await flushAnimations();
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });

  it("composes cleanly with Button via the render prop", () => {
    const host = mountHost(
      <Popover>
        <PopoverTrigger render={<Button variant="primary" />}>Share</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Share frame</PopoverTitle>
          <PopoverClose render={<Button variant="ghost" size="sm" />}>Close</PopoverClose>
        </PopoverContent>
      </Popover>,
    );

    const trigger = host.querySelector<HTMLButtonElement>("button")!;
    expect(trigger.classList.contains("hf-od-primary")).toBe(true);
    expect(trigger.classList.contains("bg-hover")).toBe(false);

    act(() => trigger.click());
    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();
  });

  it("adapts PopoverTitle, PopoverDescription, and PopoverClose ink inside variant='hint' for contrast", () => {
    mountHost(
      <Popover defaultOpen>
        <PopoverTrigger>Hint</PopoverTrigger>
        <PopoverContent variant="hint">
          <PopoverTitle>Shortcut</PopoverTitle>
          <PopoverDescription>Press Cmd+K to search</PopoverDescription>
          <PopoverClose>Dismiss</PopoverClose>
        </PopoverContent>
      </Popover>,
    );

    const title = document.body.querySelector('[data-slot="popover-title"]')!;
    const desc = document.body.querySelector('[data-slot="popover-description"]')!;
    const close = document.body.querySelector('[data-slot="popover-close"]')!;

    expect(title.classList.contains("text-(--od-hint-ink)")).toBe(true);
    expect(title.classList.contains("text-text-0")).toBe(false);
    expect(desc.classList.contains("text-(--od-hint-ink)")).toBe(true);
    expect(desc.classList.contains("text-text-1")).toBe(false);
    expect(close.classList.contains("text-(--od-hint-ink)")).toBe(true);
    expect(close.classList.contains("text-text-2")).toBe(false);
  });
});
