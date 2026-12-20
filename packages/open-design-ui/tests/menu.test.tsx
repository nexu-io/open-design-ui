import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, createRef, type MouseEvent } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  Menu,
  MenuDivider,
  MenuGroup,
  MenuItem,
  MenuSub,
  MenuSubTrigger,
  type MenuMode,
  type MenuSize,
  type MenuVariant,
} from "../src/menu.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

const MODES: MenuMode[] = ["horizontal", "vertical"];
const VARIANTS: MenuVariant[] = ["minimal", "pill", "line", "subtle"];
const SIZES: MenuSize[] = ["sm", "md"];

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

describe("Menu classes", () => {
  it("emits only classes defined by the library stylesheet across modes, variants, sizes and collapsed states", () => {
    const emitted = new Set<string>();

    for (const mode of MODES) {
      for (const variant of VARIANTS) {
        for (const size of SIZES) {
          for (const collapsed of mode === "vertical" ? [false, true] : [false]) {
            const host = mountHost(
              <Menu
                mode={mode}
                variant={variant}
                size={size}
                collapsed={collapsed}
                defaultValue="home"
                brand={<span>OD</span>}
                trailing={<span>v1</span>}
              >
                <MenuGroup label="Main">
                  <MenuItem value="home" icon={<svg aria-hidden="true" />} badge="3">
                    Home
                  </MenuItem>
                  <MenuItem value="docs" href="#docs">
                    Docs
                  </MenuItem>
                  <MenuItem value="disabled" disabled>
                    Disabled
                  </MenuItem>
                </MenuGroup>
                <MenuDivider />
                <MenuSub label="Settings" icon={<svg aria-hidden="true" />} badge="New" defaultOpen>
                  <MenuItem value="profile">Profile</MenuItem>
                  <MenuItem value="billing">Billing</MenuItem>
                </MenuSub>
              </Menu>,
            );
            for (const el of host.querySelectorAll("*")) {
              for (const cls of el.classList) emitted.add(cls);
            }
            cleanupMounted();
          }
        }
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

  it("keeps every interactive state paired with data-preview-state on MenuItem and MenuSubTrigger", () => {
    const realPrefix = {
      hover: ["not-data-[disabled]:hover:", "enabled:hover:", "hover:"],
      active: ["not-data-[disabled]:active:", "enabled:active:", "active:"],
      focus: ["focus-visible:"],
    };

    for (const mode of MODES) {
      for (const variant of VARIANTS) {
        const host = mountHost(
          <Menu mode={mode} variant={variant} defaultValue="a">
            <MenuItem value="a">Item A</MenuItem>
            <MenuItem value="b" href="#b">
              Item B
            </MenuItem>
            <MenuSub label="More" defaultOpen>
              <MenuItem value="c">Item C</MenuItem>
            </MenuSub>
          </Menu>,
        );

        const controls = [
          host.querySelector('[data-slot="menu-item"][data-value="a"]')!,
          host.querySelector('[data-slot="menu-item"][data-value="b"]')!,
          host.querySelector('[data-slot="menu-sub-trigger"]')!,
        ];

        for (const control of controls) {
          const classes = [...control.classList];
          const slot = control.getAttribute("data-slot");

          for (const [state, prefixes] of Object.entries(realPrefix)) {
            const previewPrefix = `data-[preview-state=${state}]:`;
            const preview = classes
              .filter((cls) => cls.startsWith(previewPrefix))
              .map((cls) => cls.slice(previewPrefix.length));
            const real = classes
              .filter((cls) => prefixes.some((prefix) => cls.startsWith(prefix)))
              .map((cls) => cls.slice(cls.lastIndexOf(":") + 1));

            expect([...preview].sort(), `${mode} ${variant} ${slot} ${state}`).toEqual(
              [...real].sort(),
            );
            expect(preview.length, `${mode} ${variant} ${slot} ${state}`).toBeGreaterThan(0);
          }
        }
        cleanupMounted();
      }
    }
  });

  it("uses motion tokens that zero themselves under prefers-reduced-motion", () => {
    const host = mountHost(
      <Menu defaultValue="a">
        <MenuItem value="a">A</MenuItem>
        <MenuSub label="Sub">
          <MenuItem value="b">B</MenuItem>
        </MenuSub>
      </Menu>,
    );
    const item = host.querySelector('[data-slot="menu-item"]')!;
    const trigger = host.querySelector('[data-slot="menu-sub-trigger"]')!;
    expect([...item.classList]).toContain("duration-press");
    expect([...trigger.classList]).toContain("duration-press");
    expect(compileLibraryCss(["duration-press", "duration-hover"])).toMatch(
      /\.duration-press \{[\s\S]*?prefers-reduced-motion: reduce[\s\S]*?transition-duration: 0ms/,
    );
  });

  it("defaults to v33 minimal top navigation with flat transparent items and blue outline-ring focus", () => {
    const host = mountHost(
      <Menu defaultValue="home" brand={<span>OD</span>}>
        <Menu.Item value="home">Home</Menu.Item>
        <Menu.Item value="solution">Solution</Menu.Item>
      </Menu>,
    );

    const nav = host.querySelector<HTMLElement>('[data-slot="menu"]')!;
    const list = host.querySelector<HTMLElement>('[data-slot="menu-list"]')!;
    const home = host.querySelector<HTMLElement>('[data-value="home"]')!;
    const solution = host.querySelector<HTMLElement>('[data-value="solution"]')!;

    expect(nav.getAttribute("data-variant")).toBe("minimal");
    expect(nav.classList.contains("bg-bg-0")).toBe(true);
    expect(nav.classList.contains("sm:gap-12")).toBe(true);
    expect(list.classList.contains("sm:gap-8")).toBe(true);
    expect(list.classList.contains("bg-hover")).toBe(false);
    expect(list.classList.contains("border-b")).toBe(false);
    expect(host.querySelector('[data-slot="menu-indicator"]')).toBeNull();

    expect(home.classList.contains("text-step-13")).toBe(true);
    expect(home.classList.contains("py-2.5")).toBe(true);
    expect(home.classList.contains("px-0")).toBe(true);
    expect(home.classList.contains("bg-transparent")).toBe(true);
    expect(home.classList.contains("focus-visible:outline-ring")).toBe(true);
    expect(home.getAttribute("aria-current")).toBe("page");
    expect(solution.classList.contains("text-text-2")).toBe(true);
  });

  it("mounts a sliding indicator with valid resolved classes when item geometry is measurable", () => {
    const widthSpy = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(84);
    const heightSpy = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(32);

    try {
      const emitted = new Set<string>();
      for (const variant of ["pill", "line"] as const) {
        const host = mountHost(
          <Menu mode="horizontal" variant={variant} defaultValue="home">
            <MenuItem value="home">Home</MenuItem>
            <MenuItem value="docs">Docs</MenuItem>
          </Menu>,
        );
        const indicator = host.querySelector<HTMLElement>('[data-slot="menu-indicator"]');
        expect(indicator, `${variant} sliding indicator`).not.toBeNull();
        expect(indicator!.tagName).toBe("LI");
        expect(indicator!.classList.contains("duration-hover")).toBe(true);
        for (const cls of indicator!.classList) emitted.add(cls);
        cleanupMounted();
      }
      expect(unresolved([...emitted])).toEqual([]);
    } finally {
      widthSpy.mockRestore();
      heightSpy.mockRestore();
    }
  });
});

describe("Menu behaviour and accessibility", () => {
  it("exposes data-odui-component only on root and allows overriding data-slot", () => {
    const host = mountHost(
      <>
        <Menu defaultValue="home">
          <Menu.Item value="home">Home</Menu.Item>
          <Menu.Sub label="Workspace" defaultOpen>
            <Menu.Item value="team">Team</Menu.Item>
          </Menu.Sub>
        </Menu>
        <Menu defaultValue="home" data-slot="top-nav" data-odui-component="wrong">
          <Menu.Item value="home">Home</Menu.Item>
        </Menu>
      </>,
    );

    const allTagged = host.querySelectorAll("[data-odui-component]");
    expect(allTagged).toHaveLength(2);
    expect(allTagged[0].getAttribute("data-odui-component")).toBe("menu");
    expect(allTagged[0].getAttribute("data-slot")).toBe("menu");
    expect(allTagged[1].getAttribute("data-odui-component")).toBe("menu");
    expect(allTagged[1].getAttribute("data-slot")).toBe("top-nav");
  });

  it("renders links when href is provided and buttons otherwise, with aria-current and rel hardening", () => {
    const onValueChange = vi.fn();
    const host = mountHost(
      <Menu defaultValue="home" onValueChange={onValueChange}>
        <Menu.Item value="home" href="#home" onClick={(e) => e.preventDefault()}>
          Home
        </Menu.Item>
        <Menu.Item value="external" href="https://example.com" target="_blank" onClick={(e) => e.preventDefault()}>
          External
        </Menu.Item>
        <Menu.Item value="actions">Actions</Menu.Item>
        <Menu.Item value="disabled-btn" disabled>
          Locked
        </Menu.Item>
        <Menu.Item value="disabled-link" href="#locked" disabled>
          Locked Link
        </Menu.Item>
      </Menu>,
    );

    const home = host.querySelector<HTMLAnchorElement>('[data-value="home"]')!;
    const external = host.querySelector<HTMLAnchorElement>('[data-value="external"]')!;
    const actions = host.querySelector<HTMLButtonElement>('[data-value="actions"]')!;
    const disabledBtn = host.querySelector<HTMLButtonElement>('[data-value="disabled-btn"]')!;
    const disabledLink = host.querySelector<HTMLAnchorElement>('[data-value="disabled-link"]')!;

    expect(home.tagName).toBe("A");
    expect(home.getAttribute("aria-current")).toBe("page");
    expect(external.getAttribute("rel")).toBe("noopener noreferrer");
    expect(actions.tagName).toBe("BUTTON");
    expect(actions.type).toBe("button");
    expect(actions.getAttribute("aria-current")).toBeNull();
    expect(disabledBtn.disabled).toBe(true);
    expect(disabledLink.getAttribute("href")).toBeNull();
    expect(disabledLink.getAttribute("aria-disabled")).toBe("true");

    act(() => {
      disabledBtn.click();
      disabledLink.click();
    });
    expect(onValueChange).not.toHaveBeenCalled();

    act(() => {
      actions.click();
    });
    expect(onValueChange).toHaveBeenCalledWith("actions");
    expect(actions.getAttribute("aria-current")).toBe("page");
    expect(home.getAttribute("aria-current")).toBeNull();
  });

  it("supports controlled value updates", () => {
    const onValueChange = vi.fn();
    const host = mountHost(
      <Menu value="overview" onValueChange={onValueChange}>
        <MenuItem value="overview">Overview</MenuItem>
        <MenuItem value="tokens">Tokens</MenuItem>
      </Menu>,
    );

    const overview = host.querySelector<HTMLButtonElement>('[data-value="overview"]')!;
    const tokens = host.querySelector<HTMLButtonElement>('[data-value="tokens"]')!;
    expect(overview.getAttribute("aria-current")).toBe("page");

    act(() => tokens.click());
    expect(onValueChange).toHaveBeenCalledWith("tokens");
    // Controlled prop has not changed yet
    expect(overview.getAttribute("aria-current")).toBe("page");
    expect(tokens.getAttribute("aria-current")).toBeNull();
  });

  it.each(SIZES)("uses the option height only inside the %s horizontal menu popup", (size) => {
    const host = mountHost(
      <>
        <Menu mode="horizontal" size={size}>
          <Menu.Sub label="Products" defaultOpen>
            <Menu.Item value="studio">Studio</Menu.Item>
            <Menu.Sub label="More" defaultOpen>
              <Menu.Item value="canvas">Canvas</Menu.Item>
            </Menu.Sub>
          </Menu.Sub>
        </Menu>
        <Menu mode="vertical" size={size}>
          <Menu.Sub label="Settings" defaultOpen>
            <Menu.Item value="profile">Profile</Menu.Item>
          </Menu.Sub>
        </Menu>
      </>,
    );
    const [top, sidebar] = host.querySelectorAll('[data-odui-component="menu"]');
    const popup = top.querySelector('[data-slot="menu-sub-list"]')!;
    const rows = popup.querySelectorAll("[data-odui-menu-control]");
    expect(rows).toHaveLength(3);
    for (const row of rows) expect(row.classList).toContain("h-(--od-option-height)");
    expect(top.querySelector('[data-slot="menu-sub-trigger"]')!.classList).not.toContain("h-(--od-option-height)");
    for (const row of sidebar.querySelectorAll("[data-odui-menu-control]")) {
      expect(row.classList).toContain(size === "sm" ? "h-ctl" : "h-ctl-lg");
    }
  });

  it("toggles MenuSub with aria-expanded and supports explicit MenuSubTrigger children", () => {
    const onOpenChange = vi.fn();
    const host = mountHost(
      <Menu mode="vertical" defaultValue="profile">
        <Menu.Sub label="Settings" onOpenChange={onOpenChange}>
          <Menu.Item value="profile">Profile</Menu.Item>
          <Menu.Item value="security">Security</Menu.Item>
        </Menu.Sub>
        <Menu.Sub defaultOpen>
          <MenuSubTrigger data-testid="custom-trigger">Team</MenuSubTrigger>
          <Menu.Item value="members">Members</Menu.Item>
        </Menu.Sub>
      </Menu>,
    );

    const triggers = host.querySelectorAll<HTMLButtonElement>('[data-slot="menu-sub-trigger"]');
    const lists = host.querySelectorAll<HTMLUListElement>('[data-slot="menu-sub-list"]');

    expect(triggers[0].getAttribute("aria-expanded")).toBe("false");
    expect(triggers[0].getAttribute("aria-controls")).toBe(lists[0].id);
    expect(lists[0].hidden).toBe(true);

    expect(triggers[1].getAttribute("data-testid")).toBe("custom-trigger");
    expect(triggers[1].getAttribute("aria-expanded")).toBe("true");
    expect(lists[1].hidden).toBe(false);

    act(() => triggers[0].click());
    expect(triggers[0].getAttribute("aria-expanded")).toBe("true");
    expect(lists[0].hidden).toBe(false);
    expect(onOpenChange).toHaveBeenCalledWith(true);

    // ArrowLeft collapses open submenu in vertical mode
    act(() => {
      triggers[0].focus();
      triggers[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    });
    expect(triggers[0].getAttribute("aria-expanded")).toBe("false");
    expect(lists[0].hidden).toBe(true);

    // ArrowRight expands closed submenu in vertical mode
    act(() => {
      triggers[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    expect(triggers[0].getAttribute("aria-expanded")).toBe("true");
    expect(lists[0].hidden).toBe(false);
  });

  it("navigates horizontally with ArrowLeft/ArrowRight/Home/End and skips disabled items", () => {
    const host = mountHost(
      <Menu mode="horizontal" defaultValue="one">
        <MenuItem value="one">One</MenuItem>
        <MenuItem value="two" disabled>
          Two
        </MenuItem>
        <MenuItem value="three">Three</MenuItem>
        <MenuItem value="four">Four</MenuItem>
      </Menu>,
    );

    const one = host.querySelector<HTMLButtonElement>('[data-value="one"]')!;
    const three = host.querySelector<HTMLButtonElement>('[data-value="three"]')!;
    const four = host.querySelector<HTMLButtonElement>('[data-value="four"]')!;

    act(() => {
      one.focus();
      one.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    expect(document.activeElement).toBe(three);

    act(() => {
      three.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    });
    expect(document.activeElement).toBe(four);

    act(() => {
      four.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    expect(document.activeElement).toBe(one);

    act(() => {
      one.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    });
    expect(document.activeElement).toBe(four);

    act(() => {
      four.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    });
    expect(document.activeElement).toBe(one);
  });

  it("navigates vertically with ArrowUp/ArrowDown and skips hidden submenu items", () => {
    const host = mountHost(
      <Menu mode="vertical" defaultValue="overview">
        <MenuItem value="overview">Overview</MenuItem>
        <MenuSub label="Settings">
          <MenuItem value="hidden-child">Hidden Child</MenuItem>
        </MenuSub>
        <MenuItem value="billing">Billing</MenuItem>
      </Menu>,
    );

    const overview = host.querySelector<HTMLButtonElement>('[data-value="overview"]')!;
    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="menu-sub-trigger"]')!;
    const billing = host.querySelector<HTMLButtonElement>('[data-value="billing"]')!;

    act(() => {
      overview.focus();
      overview.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    });
    expect(document.activeElement).toBe(trigger);

    act(() => {
      trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    });
    expect(document.activeElement).toBe(billing);

    act(() => {
      billing.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    });
    expect(document.activeElement).toBe(trigger);
  });

  it("supports collapsed compact sidebar mode and forwards refs", () => {
    const navRef = createRef<HTMLElement>();
    const itemRef = createRef<HTMLElement>();

    const host = mountHost(
      <Menu ref={navRef} mode="vertical" collapsed defaultValue="home">
        <MenuGroup label="General">
          <MenuItem ref={itemRef} value="home" icon={<svg aria-hidden="true" />} badge="5">
            Home
          </MenuItem>
        </MenuGroup>
        <MenuDivider />
      </Menu>,
    );

    const nav = host.querySelector('[data-odui-component="menu"]')!;
    const item = host.querySelector('[data-value="home"]')!;
    const label = host.querySelector('[data-slot="menu-item-label"]')!;
    const groupLabel = host.querySelector('[data-slot="menu-group-label"]')!;
    const divider = host.querySelector('[data-slot="menu-divider"]')!;

    expect(navRef.current).toBe(nav);
    expect(itemRef.current).toBe(item);
    expect(nav.getAttribute("data-collapsed")).toBe("true");
    expect(item.getAttribute("title")).toBe("Home");
    expect(label.classList.contains("sr-only")).toBe(true);
    expect(groupLabel.classList.contains("sr-only")).toBe(true);
    expect(host.querySelector('[data-slot="menu-item-badge"]')).toBeNull();
    expect(divider.getAttribute("aria-orientation")).toBe("horizontal");
    expect(divider.classList.contains("bg-outline-border")).toBe(true);
  });

  it("supports typed anchor/button onClick handlers, collapsed MenuSub aria-expanded parity, horizontal submenu overlay, and data-slot overrides", () => {
    const linkClicks: string[] = [];
    const btnClicks: string[] = [];
    const host = mountHost(
      <>
        <Menu mode="vertical" collapsed defaultValue="home">
          <Menu.Sub label="Settings" defaultOpen>
            <Menu.Item value="profile">Profile</Menu.Item>
          </Menu.Sub>
        </Menu>
        <Menu mode="horizontal" variant="line" defaultValue="home">
          <Menu.Item
            value="home"
            href="#home"
            data-slot="custom-home"
            onClick={(e: MouseEvent<HTMLAnchorElement>) => {
              e.preventDefault();
              linkClicks.push(e.currentTarget.tagName);
            }}
          >
            Home
          </Menu.Item>
          <Menu.Item
            value="actions"
            data-slot="custom-actions"
            onClick={(e: MouseEvent<HTMLButtonElement>) => {
              btnClicks.push(e.currentTarget.tagName);
            }}
          >
            Actions
          </Menu.Item>
          <Menu.Sub label="More" defaultOpen>
            <Menu.Item value="nested">Nested</Menu.Item>
          </Menu.Sub>
        </Menu>
      </>,
    );

    const menus = host.querySelectorAll('[data-odui-component="menu"]');
    const collapsedTrigger = menus[0].querySelector<HTMLButtonElement>('[data-slot="menu-sub-trigger"]')!;
    const collapsedList = menus[0].querySelector<HTMLUListElement>('[data-slot="menu-sub-list"]')!;
    expect(collapsedList.hidden).toBe(true);
    expect(collapsedTrigger.getAttribute("aria-expanded")).toBe("false");
    expect(collapsedTrigger.getAttribute("data-open")).toBe("false");

    const horizontalSubList = menus[1].querySelector<HTMLUListElement>('[data-slot="menu-sub-list"]')!;
    expect(horizontalSubList.classList.contains("absolute")).toBe(true);
    expect(horizontalSubList.hidden).toBe(false);

    // Custom data-slot must not break keyboard navigation or typed onClick
    const home = menus[1].querySelector<HTMLAnchorElement>('[data-slot="custom-home"]')!;
    const actions = menus[1].querySelector<HTMLButtonElement>('[data-slot="custom-actions"]')!;
    act(() => {
      home.click();
      actions.click();
    });
    expect(linkClicks).toEqual(["A"]);
    expect(btnClicks).toEqual(["BUTTON"]);

    act(() => {
      home.focus();
      home.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    expect(document.activeElement).toBe(actions);
  });

  it("avoids overflow-x-auto clipping when horizontal minimal Menu contains Menu.Sub and dismisses on outside click, Escape, and item select", () => {
    const selected: string[] = [];
    const host = mountHost(
      <div>
        <button type="button" data-testid="outside">
          Outside
        </button>
        <Menu defaultValue="home" onValueChange={(v) => selected.push(v)}>
          <Menu.Item value="home">Home</Menu.Item>
          <Menu.Sub label="Products">
            <Menu.Item value="studio">Studio</Menu.Item>
            <Menu.Item value="canvas">Canvas</Menu.Item>
          </Menu.Sub>
        </Menu>
      </div>,
    );

    const list = host.querySelector<HTMLUListElement>('[data-slot="menu-list"]')!;
    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="menu-sub-trigger"]')!;
    const subList = host.querySelector<HTMLUListElement>('[data-slot="menu-sub-list"]')!;
    const outside = host.querySelector<HTMLButtonElement>('[data-testid="outside"]')!;

    expect(list.classList.contains("overflow-x-auto")).toBe(false);

    // Open -> Escape closes and restores focus to trigger
    act(() => trigger.click());
    expect(subList.hidden).toBe(false);
    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    expect(subList.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);

    // Open -> outside pointerdown closes
    act(() => trigger.click());
    expect(subList.hidden).toBe(false);
    act(() => {
      outside.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
    });
    expect(subList.hidden).toBe(true);

    // Open -> clicking child item selects and closes
    act(() => trigger.click());
    const studio = subList.querySelector<HTMLButtonElement>('[data-value="studio"]')!;
    act(() => studio.click());
    expect(selected).toEqual(["studio"]);
    expect(subList.hidden).toBe(true);
  });
});
