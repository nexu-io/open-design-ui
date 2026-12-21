import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, useState } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuGroupLabel,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "../src/context-menu.js";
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

describe("ContextMenu classes and tokens", () => {
  it("emits only classes defined by the library stylesheet and preserves preview-state parity", () => {
    mountHost(
      <ContextMenu defaultOpen>
        <ContextMenuTrigger>Canvas area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuGroup>
            <ContextMenuGroupLabel>Layer</ContextMenuGroupLabel>
            <ContextMenuItem icon={<svg />} shortcut="⌘R">
              Rename
            </ContextMenuItem>
            <ContextMenuCheckboxItem checked shortcut="⌘G">
              Show grid
            </ContextMenuCheckboxItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuRadioGroup value="normal">
            <ContextMenuRadioItem value="normal">Normal</ContextMenuRadioItem>
            <ContextMenuRadioItem value="multiply">Multiply</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
          <ContextMenuSub defaultOpen>
            <ContextMenuSubTrigger icon={<svg />}>Export</ContextMenuSubTrigger>
            <ContextMenuContent>
              <ContextMenuItem>
                PNG
                <ContextMenuShortcut>⇧⌘P</ContextMenuShortcut>
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenuSub>
          <ContextMenuItem tone="danger">Delete</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );

    const emitted = new Set<string>();
    for (const el of document.body.querySelectorAll("*")) {
      for (const cls of el.classList) emitted.add(cls);
    }

    expect(emitted.size).toBeGreaterThan(25);
    expect(unresolved([...emitted])).toEqual([]);

    const items = document.body.querySelectorAll('[data-slot="context-menu-item"]');
    const checkbox = document.body.querySelector('[data-slot="context-menu-checkbox-item"]')!;
    const radio = document.body.querySelector('[data-slot="context-menu-radio-item"]')!;
    const subTrigger = document.body.querySelector('[data-slot="context-menu-sub-trigger"]')!;

    assertPreviewParity(items[0], "ContextMenuItem default");
    assertPreviewParity(items[items.length - 1], "ContextMenuItem danger");
    assertPreviewParity(checkbox, "ContextMenuCheckboxItem");
    assertPreviewParity(radio, "ContextMenuRadioItem");
    assertPreviewParity(subTrigger, "ContextMenuSubTrigger");
  });
});

describe("ContextMenu behaviour", () => {
  it("opens on right-click, executes items, toggles checkboxes, and selects radio options", async () => {
    const onRename = vi.fn();

    function Demo() {
      const [grid, setGrid] = useState(true);
      const [blend, setBlend] = useState("normal");
      return (
        <>
          <ContextMenu>
            <ContextMenuTrigger data-testid="surface">Right click here</ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem onClick={onRename}>Rename</ContextMenuItem>
              <ContextMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
                Show grid
              </ContextMenuCheckboxItem>
              <ContextMenuRadioGroup value={blend} onValueChange={(next) => setBlend(String(next))}>
                <ContextMenuRadioItem value="normal">Normal</ContextMenuRadioItem>
                <ContextMenuRadioItem value="screen">Screen</ContextMenuRadioItem>
              </ContextMenuRadioGroup>
            </ContextMenuContent>
          </ContextMenu>
          <output data-testid="state">
            {String(grid)}:{blend}
          </output>
        </>
      );
    }

    const host = mountHost(<Demo />);
    const surface = host.querySelector<HTMLElement>('[data-testid="surface"]')!;
    expect(surface.getAttribute("data-odui-component")).toBe("context-menu");
    expect(document.body.querySelector('[role="menu"]')).toBeNull();

    act(() => {
      surface.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 60, clientY: 40 }));
    });
    expect(document.body.querySelector('[role="menu"]')).not.toBeNull();

    const checkbox = document.body.querySelector<HTMLElement>('[role="menuitemcheckbox"]')!;
    expect(checkbox.getAttribute("aria-checked")).toBe("true");
    act(() => checkbox.click());
    expect(checkbox.getAttribute("aria-checked")).toBe("false");
    expect(document.body.querySelector('[role="menu"]')).not.toBeNull();

    const screenRadio = document.body.querySelectorAll<HTMLElement>('[role="menuitemradio"]')[1];
    act(() => screenRadio.click());
    expect(host.querySelector('[data-testid="state"]')?.textContent).toBe("false:screen");
    await flushAnimations();
    expect(document.body.querySelector('[role="menu"]')).toBeNull();

    act(() => {
      surface.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 60, clientY: 40 }));
    });
    act(() => document.body.querySelector<HTMLElement>('[role="menuitem"]')!.click());
    expect(onRename).toHaveBeenCalledTimes(1);
    await flushAnimations();
    expect(document.body.querySelector('[role="menu"]')).toBeNull();
  });

  it("supports density='compact', inline portal={false}, nested dark theme propagation, and custom data-slot", () => {
    const host = mountHost(
      <>
        <div data-testid="inline-host">
          <ContextMenu defaultOpen>
            <ContextMenuTrigger data-slot="canvas-surface" data-odui-component="override">
              Clip
            </ContextMenuTrigger>
            <ContextMenuContent density="compact" portal={false} data-slot="clip-menu" data-odui-component="override">
              <ContextMenuItem>Split</ContextMenuItem>
              <ContextMenuSub defaultOpen>
                <ContextMenuSubTrigger>Speed</ContextMenuSubTrigger>
                <ContextMenuContent portal={false}>
                  <ContextMenuItem>2x</ContextMenuItem>
                </ContextMenuContent>
              </ContextMenuSub>
            </ContextMenuContent>
          </ContextMenu>
        </div>
        <section className="dark">
          <ContextMenu defaultOpen>
            <ContextMenuTrigger>Dark target</ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem>Dark action</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </section>
      </>,
    );

    const trigger = host.querySelector('[data-slot="canvas-surface"]')!;
    expect(trigger.getAttribute("data-odui-component")).toBe("context-menu");

    const inlineHost = host.querySelector('[data-testid="inline-host"]')!;
    const inlineMenu = inlineHost.querySelector('[data-slot="clip-menu"]')!;
    expect(inlineMenu).not.toBeNull();
    expect(inlineMenu.getAttribute("data-odui-component")).toBe("context-menu");
    expect(inlineMenu.getAttribute("data-density")).toBe("compact");
    for (const row of inlineHost.querySelectorAll('[data-slot="context-menu-item"], [data-slot="context-menu-sub-trigger"]')) {
      expect(row.classList).toContain("h-ctl-sm");
    }

    const darkPopup = Array.from(document.body.querySelectorAll('[data-slot="context-menu"]')).find(
      (node) => node.textContent?.includes("Dark action"),
    );
    expect(darkPopup?.closest('[data-theme="dark"]')).toBeTruthy();
  });

  it("mounts zero extra sibling nodes when closed and activates theme observation lazily on open", () => {
    const observeSpy = vi.spyOn(MutationObserver.prototype, "observe");
    const host = mountHost(
      <section data-theme="dark">
        <div data-testid="wrapper">
          <ContextMenu>
            <ContextMenuTrigger>Canvas</ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem>Inspect</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </div>
      </section>,
    );

    const wrapper = host.querySelector('[data-testid="wrapper"]')!;
    const trigger = host.querySelector<HTMLElement>('[data-slot="context-menu-trigger"]')!;
    expect(wrapper.children).toHaveLength(1);
    expect(trigger.matches(":only-child")).toBe(true);
    expect(observeSpy).not.toHaveBeenCalled();

    act(() => {
      trigger.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 20, clientY: 20 }));
    });
    expect(observeSpy).toHaveBeenCalled();
    expect(document.body.querySelector('[data-slot="context-menu"]')?.closest('[data-theme="dark"]')).toBeTruthy();
    observeSpy.mockRestore();
  });
});
