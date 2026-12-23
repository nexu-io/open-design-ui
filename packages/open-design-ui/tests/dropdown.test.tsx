import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, useState } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Button } from "../src/button.js";
import {
  createDropdownHandle,
  Dropdown,
  DropdownCheckboxItem,
  DropdownContent,
  DropdownGroup,
  DropdownGroupLabel,
  DropdownItem,
  DropdownRadioGroup,
  DropdownRadioItem,
  DropdownSeparator,
  DropdownShortcut,
  DropdownSplit,
  DropdownSub,
  DropdownSubTrigger,
  DropdownTrigger,
  resolveDropdownPlacement,
  type DropdownPlacement,
} from "../src/dropdown.js";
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

describe("Dropdown classes and tokens", () => {
  it("offers a compact trigger without changing the default or overriding caller styles", () => {
    const host = mountHost(
      <>
        <Dropdown><DropdownTrigger>Default</DropdownTrigger></Dropdown>
        <Dropdown><DropdownTrigger size="sm">Compact</DropdownTrigger></Dropdown>
        <Dropdown><DropdownTrigger size="sm" className="px-1">Custom</DropdownTrigger></Dropdown>
      </>,
    );
    const [regular, compact, custom] = host.querySelectorAll('[data-slot="dropdown-trigger"]');
    expect(regular.classList).toContain("min-h-[38px]");
    expect(regular.classList).toContain("rounded-full");
    expect(compact.hasAttribute("size")).toBe(false);
    expect([...compact.classList]).toEqual(expect.arrayContaining(["h-8", "min-h-8", "rounded-xl", "px-3", "text-step-13"]));
    expect(compact.classList).not.toContain("min-h-[38px]");
    expect(unresolved([...compact.classList])).toEqual([]);
    expect(custom.classList).toContain("px-1");
    expect(custom.classList).not.toContain("px-3");
  });

  it("emits only classes defined by the library stylesheet including split button and radio items", () => {
    mountHost(
      <>
        <Dropdown defaultOpen>
          <DropdownTrigger>Actions</DropdownTrigger>
          <DropdownContent>
            <DropdownGroup>
              <DropdownGroupLabel>Project</DropdownGroupLabel>
              <DropdownItem icon={<svg />} shortcut="⌘E">
                Rename
              </DropdownItem>
              <DropdownItem disabled>Archive</DropdownItem>
            </DropdownGroup>
            <DropdownSeparator />
            <DropdownCheckboxItem checked>Show grid</DropdownCheckboxItem>
            <DropdownRadioGroup value="bottom">
              <DropdownRadioItem value="top">Top</DropdownRadioItem>
              <DropdownRadioItem value="bottom">Bottom</DropdownRadioItem>
            </DropdownRadioGroup>
            <DropdownSeparator />
            <DropdownSub defaultOpen>
              <DropdownSubTrigger icon={<svg />}>Export</DropdownSubTrigger>
              <DropdownContent>
                <DropdownItem>
                  PNG
                  <DropdownShortcut>⇧⌘P</DropdownShortcut>
                </DropdownItem>
              </DropdownContent>
            </DropdownSub>
            <DropdownItem tone="danger">Delete</DropdownItem>
          </DropdownContent>
        </Dropdown>
        <Dropdown>
          <DropdownSplit primary="Open project" triggerLabel="More options" />
          <DropdownContent>
            <DropdownItem>Duplicate</DropdownItem>
          </DropdownContent>
        </Dropdown>
      </>,
    );

    const emitted = new Set<string>();
    for (const el of document.body.querySelectorAll("*")) {
      for (const cls of el.classList) emitted.add(cls);
    }

    expect(emitted.size).toBeGreaterThan(30);
    expect(unresolved([...emitted])).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["bg-not-a-token", "text-step-999"])).toEqual([
      "bg-not-a-token",
      "text-step-999",
    ]);
  });

  it("keeps every interactive state paired with data-preview-state and uses v33 pill trigger + blue outline-ring", () => {
    mountHost(
      <>
        <Dropdown defaultOpen>
          <DropdownTrigger>Actions</DropdownTrigger>
          <DropdownContent>
            <DropdownItem>Rename</DropdownItem>
            <DropdownItem tone="danger">Delete</DropdownItem>
            <DropdownCheckboxItem checked>Show grid</DropdownCheckboxItem>
            <DropdownRadioGroup value="a">
              <DropdownRadioItem value="a">Option A</DropdownRadioItem>
            </DropdownRadioGroup>
            <DropdownSub>
              <DropdownSubTrigger>More</DropdownSubTrigger>
              <DropdownContent>
                <DropdownItem>Nested</DropdownItem>
              </DropdownContent>
            </DropdownSub>
          </DropdownContent>
        </Dropdown>
        <Dropdown>
          <DropdownSplit primary="Open" triggerLabel="More" />
          <DropdownContent>
            <DropdownItem>Action</DropdownItem>
          </DropdownContent>
        </Dropdown>
      </>,
    );

    const trigger = document.body.querySelector('[data-slot="dropdown-trigger"]')!;
    const items = document.body.querySelectorAll('[data-slot="dropdown-item"]');
    const checkboxItem = document.body.querySelector('[data-slot="dropdown-checkbox-item"]')!;
    const radioItem = document.body.querySelector('[data-slot="dropdown-radio-item"]')!;
    const subTrigger = document.body.querySelector('[data-slot="dropdown-sub-trigger"]')!;
    const splitPrimary = document.body.querySelector('[data-slot="dropdown-split-primary"]')!;
    const popup = document.body.querySelector('[data-slot="dropdown"]')!;

    assertPreviewParity(trigger, "DropdownTrigger");
    assertPreviewParity(items[0], "DropdownItem default");
    assertPreviewParity(items[1], "DropdownItem danger");
    assertPreviewParity(checkboxItem, "DropdownCheckboxItem");
    assertPreviewParity(radioItem, "DropdownRadioItem");
    assertPreviewParity(subTrigger, "DropdownSubTrigger");
    assertPreviewParity(splitPrimary, "DropdownSplit primary");

    expect(trigger.classList.contains("rounded-full")).toBe(true);
    expect(trigger.classList.contains("min-h-[38px]")).toBe(true);
    expect([...trigger.classList]).toEqual(expect.arrayContaining(["text-step-14", "font-medium"]));
    expect(trigger.classList.contains("border-outline-border")).toBe(true);
    expect(trigger.classList.contains("enabled:active:scale-[0.98]")).toBe(true);
    expect(trigger.classList.contains("focus-visible:outline-ring")).toBe(true);
    expect(trigger.classList.contains("data-[popup-open]:border-transparent")).toBe(true);
    expect(popup.classList.contains("border-outline-border")).toBe(true);
    expect(popup.classList.contains("shadow-none")).toBe(true);
    expect([...popup.classList]).toEqual(expect.arrayContaining(["rounded-(--r4)", "border", "p-1"]));
    for (const row of [...items, radioItem, subTrigger]) {
      expect(row.classList).toContain("h-(--od-option-height)");
      expect([...row.classList]).toEqual(
        expect.arrayContaining(["rounded-(--r3)", "gap-1", "px-2", "text-step-13", "font-normal"]),
      );
    }
    const css = compileLibraryCss(["h-(--od-option-height)", "rounded-(--r4)", "rounded-(--r3)"]);
    expect(css).toContain("--r4: 16px;");
    expect(css).toContain("--r3: 12px;");
    expect(css).toContain("--od-option-height: 36px;");
    expect(css).toContain("height: var(--od-option-height);");
  });

  it("uses reduced-motion duration tokens on popup and controls", () => {
    mountHost(
      <Dropdown defaultOpen>
        <DropdownTrigger>Actions</DropdownTrigger>
        <DropdownContent>
          <DropdownItem>Rename</DropdownItem>
        </DropdownContent>
      </Dropdown>,
    );

    const popup = document.body.querySelector('[data-slot="dropdown"]')!;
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

describe("Dropdown behaviour", () => {
  it("opens from the trigger, selects an item, and closes the menu", async () => {
    const selected: string[] = [];
    const host = mountHost(
      <Dropdown>
        <DropdownTrigger>Project actions</DropdownTrigger>
        <DropdownContent>
          <DropdownItem onClick={() => selected.push("rename")}>Rename</DropdownItem>
          <DropdownItem onClick={() => selected.push("copy")}>Copy link</DropdownItem>
        </DropdownContent>
      </Dropdown>,
    );

    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="dropdown-trigger"]')!;
    expect(document.body.querySelector('[role="menu"]')).toBeNull();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    act(() => trigger.click());

    const menu = document.body.querySelector('[role="menu"]');
    expect(menu).not.toBeNull();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    const items = document.body.querySelectorAll<HTMLElement>('[role="menuitem"]');
    expect(items).toHaveLength(2);

    act(() => items[0].click());

    expect(selected).toEqual(["rename"]);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await flushAnimations();
    expect(document.body.querySelector('[role="menu"]')).toBeNull();
  });

  it("supports DropdownSplit primary action independently from trailing dropdown trigger", async () => {
    const onPrimary = vi.fn();
    const onSecondary = vi.fn();
    const host = mountHost(
      <Dropdown>
        <DropdownSplit
          primary="Open project"
          onPrimaryClick={onPrimary}
          triggerLabel="More project actions"
        />
        <DropdownContent placement="bottom-end">
          <DropdownItem onClick={onSecondary}>Download copy</DropdownItem>
        </DropdownContent>
      </Dropdown>,
    );

    const split = host.querySelector('[data-slot="dropdown-split"]')!;
    const primaryBtn = split.querySelector<HTMLButtonElement>('[data-slot="dropdown-split-primary"]')!;
    const triggerBtn = split.querySelector<HTMLButtonElement>('[data-slot="dropdown-trigger"]')!;

    expect(primaryBtn.classList.contains("rounded-r-none")).toBe(true);
    expect(triggerBtn.classList.contains("rounded-l-none")).toBe(true);
    expect(triggerBtn.classList.contains("border-l-0")).toBe(true);
    expect(triggerBtn.getAttribute("aria-label")).toBe("More project actions");

    act(() => primaryBtn.click());
    expect(onPrimary).toHaveBeenCalledTimes(1);
    expect(document.body.querySelector('[role="menu"]')).toBeNull();

    act(() => triggerBtn.click());
    const item = document.body.querySelector<HTMLElement>('[role="menuitem"]')!;
    expect(item).not.toBeNull();
    act(() => item.click());
    expect(onSecondary).toHaveBeenCalledTimes(1);
    await flushAnimations();
    expect(document.body.querySelector('[role="menu"]')).toBeNull();
  });

  it("supports DropdownRadioGroup and DropdownRadioItem selection with trailing checkmark", async () => {
    function RadioDemo() {
      const [value, setValue] = useState("bottom");
      return (
        <Dropdown defaultOpen>
          <DropdownTrigger>Position: {value}</DropdownTrigger>
          <DropdownContent>
            <DropdownRadioGroup value={value} onValueChange={(next) => setValue(String(next))}>
              <DropdownRadioItem value="top">Top</DropdownRadioItem>
              <DropdownRadioItem value="bottom">Bottom</DropdownRadioItem>
              <DropdownRadioItem value="bottom-end">Bottom right</DropdownRadioItem>
            </DropdownRadioGroup>
          </DropdownContent>
        </Dropdown>
      );
    }

    const host = mountHost(<RadioDemo />);
    const radios = document.body.querySelectorAll<HTMLElement>('[role="menuitemradio"]');
    expect(radios).toHaveLength(3);
    expect(radios[1].getAttribute("aria-checked")).toBe("true");
    expect(radios[0].getAttribute("aria-checked")).toBe("false");
    expect(radios[1].querySelector('[data-slot="dropdown-radio-indicator"] svg')).not.toBeNull();

    act(() => radios[2].click());
    expect(host.querySelector('[data-slot="dropdown-trigger"]')?.textContent).toBe(
      "Position: bottom-end",
    );
    await flushAnimations();
    expect(document.body.querySelector('[role="menu"]')).toBeNull();
  });

  it("accepts triggerMode='hover' without breaking click/keyboard interaction", () => {
    const host = mountHost(
      <Dropdown triggerMode="hover">
        <DropdownTrigger>Hover actions</DropdownTrigger>
        <DropdownContent>
          <DropdownItem>Copy link</DropdownItem>
        </DropdownContent>
      </Dropdown>,
    );
    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="dropdown-trigger"]')!;
    act(() => trigger.click());
    expect(document.body.querySelector('[role="menu"]')).not.toBeNull();
  });

  it("does not fire onClick or close when a disabled item is clicked", () => {
    let clicks = 0;
    mountHost(
      <Dropdown defaultOpen>
        <DropdownTrigger>Actions</DropdownTrigger>
        <DropdownContent>
          <DropdownItem disabled onClick={() => (clicks += 1)}>
            Archive
          </DropdownItem>
          <DropdownItem>Rename</DropdownItem>
        </DropdownContent>
      </Dropdown>,
    );

    const disabledItem = document.body.querySelectorAll<HTMLElement>('[role="menuitem"]')[0];
    expect(disabledItem.getAttribute("aria-disabled")).toBe("true");
    expect(disabledItem.hasAttribute("data-disabled")).toBe(true);

    act(() => disabledItem.click());

    expect(clicks).toBe(0);
    expect(document.body.querySelector('[role="menu"]')).not.toBeNull();
  });

  it("styles danger tone items with danger tokens and tone attribute", () => {
    mountHost(
      <Dropdown defaultOpen>
        <DropdownTrigger>Actions</DropdownTrigger>
        <DropdownContent>
          <DropdownItem tone="danger">Delete project</DropdownItem>
        </DropdownContent>
      </Dropdown>,
    );

    const dangerItem = document.body.querySelector('[data-slot="dropdown-item"]')!;
    expect(dangerItem.getAttribute("data-tone")).toBe("danger");
    expect(dangerItem.classList.contains("text-danger-ink")).toBe(true);
    expect(dangerItem.classList.contains("hover:bg-(--od-danger-soft)")).toBe(true);
    expect(dangerItem.classList.contains("data-[highlighted]:bg-(--od-danger-soft)")).toBe(true);
  });

  it("supports keyboard navigation and closes on Escape", async () => {
    const changes: boolean[] = [];
    mountHost(
      <Dropdown defaultOpen onOpenChange={(next) => changes.push(next)}>
        <DropdownTrigger>Actions</DropdownTrigger>
        <DropdownContent>
          <DropdownItem>Rename</DropdownItem>
          <DropdownItem>Duplicate</DropdownItem>
        </DropdownContent>
      </Dropdown>,
    );

    const menu = document.body.querySelector<HTMLElement>('[role="menu"]')!;
    const items = document.body.querySelectorAll<HTMLElement>('[role="menuitem"]');
    expect(menu).not.toBeNull();

    act(() => {
      menu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    });
    expect([...items].some((item) => item.hasAttribute("data-highlighted"))).toBe(true);

    act(() => {
      menu.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });

    expect(changes).toContain(false);
    await flushAnimations();
    expect(document.body.querySelector('[role="menu"]')).toBeNull();
  });

  it("maps all 12 placement shorthands to Base UI side and align", () => {
    const expected: Record<DropdownPlacement, { side: string; align: string }> = {
      top: { side: "top", align: "center" },
      "top-start": { side: "top", align: "start" },
      "top-end": { side: "top", align: "end" },
      bottom: { side: "bottom", align: "center" },
      "bottom-start": { side: "bottom", align: "start" },
      "bottom-end": { side: "bottom", align: "end" },
      left: { side: "left", align: "center" },
      "left-start": { side: "left", align: "start" },
      "left-end": { side: "left", align: "end" },
      right: { side: "right", align: "center" },
      "right-start": { side: "right", align: "start" },
      "right-end": { side: "right", align: "end" },
    };

    for (const [placement, target] of Object.entries(expected)) {
      expect(resolveDropdownPlacement(placement as DropdownPlacement)).toEqual(target);
    }

    mountHost(
      <Dropdown defaultOpen>
        <DropdownTrigger>Placement</DropdownTrigger>
        <DropdownContent
          placement="top-end"
          collisionAvoidance={{ side: "none", align: "none", fallbackAxisSide: "none" }}
        >
          <DropdownItem>Item</DropdownItem>
        </DropdownContent>
      </Dropdown>,
    );

    const popup = document.body.querySelector('[data-slot="dropdown"]')!;
    expect(popup.getAttribute("data-side")).toBe("top");
    expect(popup.getAttribute("data-align")).toBe("end");
  });

  it("renders submenu triggers with a currentColor geometric chevron and opens nested submenus", () => {
    mountHost(
      <Dropdown defaultOpen>
        <DropdownTrigger>Actions</DropdownTrigger>
        <DropdownContent>
          <DropdownSub defaultOpen>
            <DropdownSubTrigger>Export as</DropdownSubTrigger>
            <DropdownContent>
              <DropdownItem>SVG</DropdownItem>
              <DropdownItem>PNG</DropdownItem>
            </DropdownContent>
          </DropdownSub>
        </DropdownContent>
      </Dropdown>,
    );

    const subTrigger = document.body.querySelector('[data-slot="dropdown-sub-trigger"]')!;
    const chevron = subTrigger.querySelector("svg");
    expect(chevron).not.toBeNull();
    expect(chevron?.getAttribute("aria-hidden")).toBe("true");
    expect(chevron?.querySelector("path")?.getAttribute("stroke")).toBe("currentColor");
    expect(document.body.querySelectorAll('[role="menu"]')).toHaveLength(2);
  });

  it("exposes data-odui-component and overridable data-slot attributes, and keeps data-preview-state clickable", () => {
    let clicks = 0;
    mountHost(
      <Dropdown defaultOpen>
        <DropdownTrigger
          data-preview-state="hover"
          data-slot="custom-trigger"
          data-odui-component="override-attempt"
        >
          Actions
        </DropdownTrigger>
        <DropdownContent data-slot="custom-menu" data-odui-component="override-attempt">
          <DropdownItem data-preview-state="focus" onClick={() => (clicks += 1)}>
            Rename
          </DropdownItem>
        </DropdownContent>
      </Dropdown>,
    );

    const trigger = document.body.querySelector('[data-slot="custom-trigger"]')!;
    const popup = document.body.querySelector('[data-slot="custom-menu"]')!;
    const item = document.body.querySelector<HTMLElement>('[data-slot="dropdown-item"]')!;

    expect(trigger.getAttribute("data-odui-component")).toBe("dropdown");
    expect(trigger.getAttribute("data-preview-state")).toBe("hover");
    expect(popup.getAttribute("data-odui-component")).toBe("dropdown");
    expect(item.getAttribute("data-preview-state")).toBe("focus");

    act(() => item.click());
    expect(clicks).toBe(1);
  });

  it("composes cleanly with Button via the render prop without clobbering variant classes", () => {
    const host = mountHost(
      <Dropdown>
        <DropdownTrigger render={<Button variant="primary" />}>Save options</DropdownTrigger>
        <DropdownContent>
          <DropdownItem>Save draft</DropdownItem>
        </DropdownContent>
      </Dropdown>,
    );

    const button = host.querySelector<HTMLButtonElement>("button")!;
    expect(button.classList.contains("hf-od-primary")).toBe(true);
    expect(button.classList.contains("bg-bg-0")).toBe(false);

    act(() => button.click());
    expect(document.body.querySelector('[role="menu"]')).not.toBeNull();
  });

  it("supports DropdownCheckboxItem toggling while staying open by default", async () => {
    function CheckboxDemo() {
      const [grid, setGrid] = useState(true);
      const [snap, setSnap] = useState(false);
      return (
        <Dropdown defaultOpen>
          <DropdownTrigger>View</DropdownTrigger>
          <DropdownContent>
            <DropdownCheckboxItem checked={grid} onCheckedChange={setGrid}>
              Show grid
            </DropdownCheckboxItem>
            <DropdownCheckboxItem checked={snap} onCheckedChange={setSnap} closeOnClick>
              Snap to grid
            </DropdownCheckboxItem>
          </DropdownContent>
        </Dropdown>
      );
    }

    mountHost(<CheckboxDemo />);
    const checkboxes = document.body.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]');
    expect(checkboxes).toHaveLength(2);
    expect(checkboxes[0].getAttribute("aria-checked")).toBe("true");
    expect(checkboxes[1].getAttribute("aria-checked")).toBe("false");

    act(() => checkboxes[0].click());
    expect(checkboxes[0].getAttribute("aria-checked")).toBe("false");
    expect(document.body.querySelector('[role="menu"]')).not.toBeNull();

    act(() => checkboxes[1].click());
    await flushAnimations();
    expect(document.body.querySelector('[role="menu"]')).toBeNull();
  });

  it("shares a single popup across detached triggers via createDropdownHandle and typed payload", () => {
    const handle = createDropdownHandle<{ id: string; label: string }>();
    const onSelect = vi.fn();

    const host = mountHost(
      <>
        <DropdownTrigger handle={handle} payload={{ id: "a", label: "Layer A" }}>
          Open A
        </DropdownTrigger>
        <DropdownTrigger handle={handle} payload={{ id: "b", label: "Layer B" }}>
          Open B
        </DropdownTrigger>
        <Dropdown handle={handle}>
          {({ payload }) => (
            <DropdownContent>
              <DropdownItem onClick={() => payload && onSelect(payload.id)}>
                Delete {payload?.label}
              </DropdownItem>
            </DropdownContent>
          )}
        </Dropdown>
      </>,
    );

    const [triggerA, triggerB] = host.querySelectorAll<HTMLButtonElement>('[data-slot="dropdown-trigger"]');
    act(() => triggerA.click());
    expect(document.body.querySelector('[role="menuitem"]')?.textContent).toBe("Delete Layer A");

    act(() => triggerB.click());
    expect(document.body.querySelector('[role="menuitem"]')?.textContent).toBe("Delete Layer B");

    act(() => document.body.querySelector<HTMLElement>('[role="menuitem"]')!.click());
    expect(onSelect).toHaveBeenCalledExactlyOnceWith("b");
  });

  it("supports density='compact', inline portal={false}, and nested theme propagation", () => {
    const host = mountHost(
      <>
        <div data-testid="inline-owner">
          <Dropdown defaultOpen>
            <DropdownTrigger>Compact</DropdownTrigger>
            <DropdownContent density="compact" portal={false}>
              <DropdownItem>Cut</DropdownItem>
              <DropdownCheckboxItem checked>Snap</DropdownCheckboxItem>
              <DropdownSub defaultOpen>
                <DropdownSubTrigger>Nested</DropdownSubTrigger>
                <DropdownContent portal={false}>
                  <DropdownItem>Sub compact</DropdownItem>
                </DropdownContent>
              </DropdownSub>
            </DropdownContent>
          </Dropdown>
        </div>
        <section data-theme="dark">
          <Dropdown defaultOpen>
            <DropdownTrigger>Dark portal</DropdownTrigger>
            <DropdownContent>
              <DropdownItem>Dark item</DropdownItem>
            </DropdownContent>
          </Dropdown>
        </section>
      </>,
    );

    const inlineOwner = host.querySelector('[data-testid="inline-owner"]')!;
    const inlinePopup = inlineOwner.querySelector('[data-slot="dropdown"]')!;
    expect(inlinePopup).not.toBeNull();
    expect(inlinePopup.getAttribute("data-density")).toBe("compact");
    for (const row of inlineOwner.querySelectorAll(
      '[data-slot="dropdown-item"], [data-slot="dropdown-checkbox-item"], [data-slot="dropdown-sub-trigger"]',
    )) {
      expect(row.classList).toContain("h-ctl-sm");
    }

    const darkPopup = Array.from(document.body.querySelectorAll('[data-slot="dropdown"]')).find(
      (node) => node.textContent?.includes("Dark item"),
    );
    expect(darkPopup?.closest('[data-theme="dark"]')).toBeTruthy();
  });

  it("mounts zero extra sibling nodes when portal={true} and observes ancestor theme only while open", () => {
    const observeSpy = vi.spyOn(MutationObserver.prototype, "observe");
    const host = mountHost(
      <section data-theme="dark">
        <div data-testid="row" className="flex">
          <Button>First</Button>
          <Dropdown>
            <DropdownTrigger>Actions</DropdownTrigger>
            <DropdownContent>
              <DropdownItem>Item</DropdownItem>
            </DropdownContent>
          </Dropdown>
        </div>
      </section>,
    );

    const row = host.querySelector('[data-testid="row"]')!;
    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="dropdown-trigger"]')!;
    expect(row.children).toHaveLength(2);
    expect(trigger.matches(":last-child")).toBe(true);
    expect(observeSpy).not.toHaveBeenCalled();

    act(() => trigger.click());
    expect(observeSpy).toHaveBeenCalled();
    expect(document.body.querySelector('[data-slot="dropdown"]')?.closest('[data-theme="dark"]')).toBeTruthy();
    observeSpy.mockRestore();
  });
});
