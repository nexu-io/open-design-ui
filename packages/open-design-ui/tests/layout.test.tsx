import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, createRef, useState } from "react";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  Layout,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  LayoutSider,
} from "../src/layout.js";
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

function assertPreviewStateParity(element: Element, label: string) {
  const classes = [...element.classList];
  const realPrefix = {
    hover: ["not-data-[released]:hover:", "hover:"],
    active: ["active:"],
    focus: ["not-data-[pointer-focus]:focus-visible:", "focus-visible:"],
  };

  for (const [state, prefixes] of Object.entries(realPrefix)) {
    const previewPrefix = `data-[preview-state=${state}]:`;
    const preview = classes
      .filter((cls) => cls.startsWith(previewPrefix))
      .map((cls) => cls.slice(previewPrefix.length));
    const real = classes
      .filter((cls) => prefixes.some((prefix) => cls.startsWith(prefix)))
      .map((cls) => {
        const matched = prefixes.find((prefix) => cls.startsWith(prefix))!;
        return cls.slice(matched.length);
      });

    expect([...preview].sort(), `${label} ${state}`).toEqual([...real].sort());
    expect(preview.length, `${label} ${state}`).toBeGreaterThan(0);
  }
}

function dispatchPointer(
  target: EventTarget,
  type: "pointerdown" | "pointermove" | "pointerup" | "pointercancel",
  init: { clientX: number; button?: number; pointerId?: number },
) {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    button: init.button ?? 0,
    clientX: init.clientX,
  });
  Object.defineProperty(event, "pointerId", { value: init.pointerId ?? 1 });
  target.dispatchEvent(event);
}

describe("Layout classes", () => {
  it("emits only classes defined by the library stylesheet across all slots and states", () => {
    const host = mountHost(
      <Layout>
        <Layout.Header>Header</Layout.Header>
        <Layout>
          <Layout.Sider collapsible resizable data-preview-state="hover">
            Left nav
          </Layout.Sider>
          <Layout.Content>Main content</Layout.Content>
          <Layout.Sider position="end" collapsible resizable defaultCollapsed>
            Right rail
          </Layout.Sider>
        </Layout>
        <Layout.Footer>Footer</Layout.Footer>
      </Layout>,
    );

    const emitted = collectClasses(host);
    expect(emitted.length).toBeGreaterThan(25);
    expect(unresolved(emitted)).toEqual([]);
    expect(undefinedCssVars(emitted)).toEqual([]);
  });

  it("fails an undefined class so the stylesheet check is not vacuous", () => {
    expect(unresolved(["bg-not-a-layout-token"])).toEqual(["bg-not-a-layout-token"]);
  });

  it("keeps every interactive LayoutSider control paired with data-preview-state", () => {
    const host = mountHost(
      <Layout>
        <Layout.Sider collapsible resizable data-preview-state="focus">
          Nav
        </Layout.Sider>
        <Layout.Content>Body</Layout.Content>
      </Layout>,
    );

    const trigger = host.querySelector('[data-slot="layout-sider-trigger"]')!;
    const resizer = host.querySelector('[data-slot="layout-sider-resizer"]')!;

    expect(trigger.getAttribute("data-preview-state")).toBe("focus");
    expect(resizer.getAttribute("data-preview-state")).toBe("focus");
    expect(trigger.classList.contains("border-outline-border")).toBe(true);
    expect(resizer.classList.contains("not-data-[released]:hover:text-outline-border")).toBe(true);
    assertPreviewStateParity(trigger, "LayoutSider trigger");
    assertPreviewStateParity(resizer, "LayoutSider resizer");
  });

  it("preserves leading-(--od-leading-body) after text-step-* on every Layout slot", () => {
    const host = mountHost(
      <Layout>
        <Layout.Header>Header</Layout.Header>
        <Layout>
          <Layout.Sider>Sider</Layout.Sider>
          <Layout.Content>Content</Layout.Content>
        </Layout>
        <Layout.Footer>Footer</Layout.Footer>
      </Layout>,
    );

    for (const slot of [
      "layout",
      "layout-header",
      "layout-sider",
      "layout-content",
      "layout-footer",
    ]) {
      const el = host.querySelector(`[data-slot="${slot}"]`)!;
      expect(el.classList.contains("leading-(--od-leading-body)"), slot).toBe(true);
    }
  });
});

describe("Layout structure and sider detection", () => {
  it("supports both named exports and compound Layout.* properties", () => {
    expect(Layout.Header).toBe(LayoutHeader);
    expect(Layout.Sider).toBe(LayoutSider);
    expect(Layout.Content).toBe(LayoutContent);
    expect(Layout.Footer).toBe(LayoutFooter);

    const host = mountHost(
      <Layout>
        <Layout.Header>Top</Layout.Header>
        <Layout.Content>Main</Layout.Content>
        <Layout.Footer>Bottom</Layout.Footer>
      </Layout>,
    );

    expect(host.querySelector("header")?.textContent).toBe("Top");
    expect(host.querySelector("main")?.textContent).toBe("Main");
    expect(host.querySelector("footer")?.textContent).toBe("Bottom");
  });

  it("auto-detects direct, Fragment-wrapped, and component-wrapped LayoutSider children without leaking across nested Layouts", () => {
    function CustomSidebar() {
      return <LayoutSider>Wrapped</LayoutSider>;
    }

    const host = mountHost(
      <>
        <Layout data-testid="outer-shell">
          <LayoutHeader>Header</LayoutHeader>
          <Layout data-testid="inner-shell">
            <>
              <LayoutSider>Sider</LayoutSider>
            </>
            <LayoutContent as="div">Body</LayoutContent>
          </Layout>
          <LayoutFooter>Footer</LayoutFooter>
        </Layout>
        <Layout data-testid="wrapped-shell">
          <CustomSidebar />
          <LayoutContent as="div">Wrapped body</LayoutContent>
        </Layout>
        <Layout data-testid="forced-vertical" hasSider={false}>
          <LayoutSider>Forced</LayoutSider>
          <LayoutContent as="div">Forced body</LayoutContent>
        </Layout>
        <Layout data-testid="forced-horizontal" hasSider={true}>
          <LayoutContent as="div">Explicit row</LayoutContent>
        </Layout>
      </>,
    );

    const outer = host.querySelector('[data-testid="outer-shell"]')!;
    const inner = host.querySelector('[data-testid="inner-shell"]')!;
    const wrapped = host.querySelector('[data-testid="wrapped-shell"]')!;
    const forcedVertical = host.querySelector('[data-testid="forced-vertical"]')!;
    const forcedHorizontal = host.querySelector('[data-testid="forced-horizontal"]')!;

    expect(outer.getAttribute("data-has-sider")).toBe("false");
    expect(outer.classList.contains("flex-col")).toBe(true);

    expect(inner.getAttribute("data-has-sider")).toBe("true");
    expect(inner.classList.contains("flex-row")).toBe(true);

    expect(wrapped.getAttribute("data-has-sider")).toBe("true");
    expect(wrapped.classList.contains("flex-row")).toBe(true);

    expect(forcedVertical.getAttribute("data-has-sider")).toBe("false");
    expect(forcedVertical.classList.contains("flex-col")).toBe(true);

    expect(forcedHorizontal.getAttribute("data-has-sider")).toBe("true");
    expect(forcedHorizontal.classList.contains("flex-row")).toBe(true);
  });
});

describe("LayoutSider collapse and resize", () => {
  it("supports uncontrolled collapse toggle, accessible attributes, custom labels, and trigger={null}", () => {
    const onCollapse = vi.fn();
    const host = mountHost(
      <Layout>
        <LayoutSider
          collapsible
          width={240}
          collapsedWidth={56}
          collapseLabel="Fold navigation"
          expandLabel="Unfold navigation"
          onCollapse={onCollapse}
        >
          Nav
        </LayoutSider>
        <LayoutSider collapsible trigger={null}>
          No trigger
        </LayoutSider>
        <LayoutContent as="div">Body</LayoutContent>
      </Layout>,
    );

    const [firstSider, secondSider] = host.querySelectorAll<HTMLElement>(
      '[data-slot="layout-sider"]',
    );
    const trigger = firstSider.querySelector<HTMLButtonElement>('[data-slot="layout-sider-trigger"]')!;

    expect(firstSider.style.width).toBe("240px");
    expect(firstSider.getAttribute("data-collapsed")).toBe("false");
    expect(trigger.getAttribute("aria-controls")).toBe(firstSider.id);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-label")).toBe("Fold navigation");
    expect(secondSider.querySelector('[data-slot="layout-sider-trigger"]')).toBeNull();

    act(() => trigger.click());

    expect(onCollapse).toHaveBeenCalledWith(true);
    expect(firstSider.style.width).toBe("56px");
    expect(firstSider.getAttribute("data-collapsed")).toBe("true");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.getAttribute("aria-label")).toBe("Unfold navigation");

    act(() => trigger.click());
    expect(onCollapse).toHaveBeenLastCalledWith(false);
    expect(firstSider.style.width).toBe("240px");
  });

  it("supports controlled collapsed state and custom trigger content", () => {
    const onCollapse = vi.fn();
    const host = mountHost(
      <Layout>
        <LayoutSider
          collapsible
          collapsed={true}
          onCollapse={onCollapse}
          trigger={<span data-testid="custom-icon">Toggle</span>}
        >
          Nav
        </LayoutSider>
        <LayoutContent as="div">Body</LayoutContent>
      </Layout>,
    );

    const sider = host.querySelector<HTMLElement>('[data-slot="layout-sider"]')!;
    const trigger = sider.querySelector<HTMLButtonElement>('[data-slot="layout-sider-trigger"]')!;

    expect(sider.style.width).toBe("60px");
    expect(sider.getAttribute("data-collapsed")).toBe("true");
    expect(trigger.querySelector('[data-testid="custom-icon"]')?.textContent).toBe("Toggle");

    act(() => trigger.click());
    expect(onCollapse).toHaveBeenCalledWith(false);
    // Still collapsed because controlled prop has not changed
    expect(sider.style.width).toBe("60px");
  });

  it("resizes via keyboard ArrowLeft/ArrowRight/Home/End and clamps within minWidth/maxWidth", () => {
    const onWidthChange = vi.fn();
    const host = mountHost(
      <Layout>
        <LayoutSider
          resizable
          width={220}
          minWidth={160}
          maxWidth={300}
          onWidthChange={onWidthChange}
        >
          Nav
        </LayoutSider>
        <LayoutContent as="div">Body</LayoutContent>
      </Layout>,
    );

    const sider = host.querySelector<HTMLElement>('[data-slot="layout-sider"]')!;
    const resizer = sider.querySelector<HTMLDivElement>('[role="separator"]')!;

    expect(resizer.getAttribute("aria-orientation")).toBe("vertical");
    expect(resizer.getAttribute("aria-valuemin")).toBe("160");
    expect(resizer.getAttribute("aria-valuemax")).toBe("300");
    expect(resizer.getAttribute("aria-valuenow")).toBe("220");

    act(() => {
      resizer.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });
    expect(sider.style.width).toBe("236px");
    expect(resizer.getAttribute("aria-valuenow")).toBe("236");
    expect(onWidthChange).toHaveBeenLastCalledWith(236);

    act(() => {
      resizer.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowLeft", shiftKey: true, bubbles: true }),
      );
    });
    expect(sider.style.width).toBe("204px");
    expect(onWidthChange).toHaveBeenLastCalledWith(204);

    act(() => {
      resizer.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    });
    expect(sider.style.width).toBe("160px");
    expect(onWidthChange).toHaveBeenLastCalledWith(160);

    act(() => {
      resizer.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    });
    expect(sider.style.width).toBe("300px");
    expect(onWidthChange).toHaveBeenLastCalledWith(300);
  });

  it("resizes via pointer drag, supports right-edge position='end', and hides resizer while collapsed", () => {
    const onLeftChange = vi.fn();
    const onRightChange = vi.fn();

    const host = mountHost(
      <Layout>
        <LayoutSider
          data-testid="left-sider"
          collapsible
          resizable
          width={220}
          minWidth={160}
          maxWidth={320}
          onWidthChange={onLeftChange}
        >
          Left
        </LayoutSider>
        <LayoutContent as="div">Body</LayoutContent>
        <LayoutSider
          data-testid="right-sider"
          position="end"
          resizable
          width={200}
          minWidth={160}
          maxWidth={320}
          onWidthChange={onRightChange}
        >
          Right
        </LayoutSider>
      </Layout>,
    );

    const leftSider = host.querySelector<HTMLElement>('[data-testid="left-sider"]')!;
    const leftResizer = leftSider.querySelector<HTMLDivElement>('[role="separator"]')!;

    // Ignore secondary mouse button
    act(() => dispatchPointer(leftResizer, "pointerdown", { clientX: 220, button: 2, pointerId: 1 }));
    expect(leftResizer.getAttribute("data-dragging")).toBeNull();

    // Primary drag right widens start-positioned sider and clamps at maxWidth
    act(() => dispatchPointer(leftResizer, "pointerdown", { clientX: 220, button: 0, pointerId: 1 }));
    expect(leftResizer.getAttribute("data-dragging")).toBe("true");

    act(() => dispatchPointer(window, "pointermove", { clientX: 270, pointerId: 1 }));
    expect(leftSider.style.width).toBe("270px");
    expect(onLeftChange).toHaveBeenLastCalledWith(270);

    act(() => dispatchPointer(window, "pointermove", { clientX: 500, pointerId: 1 }));
    expect(leftSider.style.width).toBe("320px");
    expect(onLeftChange).toHaveBeenLastCalledWith(320);

    act(() => dispatchPointer(window, "pointerup", { clientX: 500, pointerId: 1 }));
    expect(leftResizer.getAttribute("data-dragging")).toBeNull();

    // Collapsing hides resizer; expanding restores resized width
    const trigger = leftSider.querySelector<HTMLButtonElement>('[data-slot="layout-sider-trigger"]')!;
    act(() => trigger.click());
    expect(leftSider.style.width).toBe("60px");
    expect(leftSider.querySelector('[role="separator"]')).toBeNull();

    act(() => trigger.click());
    expect(leftSider.style.width).toBe("320px");
    expect(leftSider.querySelector('[role="separator"]')).not.toBeNull();

    // End-positioned sider widens when dragging left (negative delta)
    const rightSider = host.querySelector<HTMLElement>('[data-testid="right-sider"]')!;
    const rightResizer = rightSider.querySelector<HTMLDivElement>('[role="separator"]')!;
    act(() => dispatchPointer(rightResizer, "pointerdown", { clientX: 600, button: 0, pointerId: 2 }));
    act(() => dispatchPointer(window, "pointermove", { clientX: 560, pointerId: 2 }));
    expect(rightSider.style.width).toBe("240px");
    expect(onRightChange).toHaveBeenLastCalledWith(240);
    act(() => dispatchPointer(window, "pointerup", { clientX: 560, pointerId: 2 }));
  });

  it("guards non-finite dimensions and inverted minWidth/maxWidth bounds", () => {
    const host = mountHost(
      <Layout>
        <LayoutSider
          resizable
          width={Number.NaN}
          collapsedWidth={Number.POSITIVE_INFINITY}
          minWidth={300}
          maxWidth={180}
        >
          Safe
        </LayoutSider>
        <LayoutContent as="div">Body</LayoutContent>
      </Layout>,
    );

    const sider = host.querySelector<HTMLElement>('[data-slot="layout-sider"]')!;
    const resizer = sider.querySelector<HTMLDivElement>('[role="separator"]')!;
    expect(sider.style.width).toBe("220px");
    expect(resizer.getAttribute("aria-valuemin")).toBe("180");
    expect(resizer.getAttribute("aria-valuemax")).toBe("300");
    expect(resizer.getAttribute("aria-valuenow")).toBe("220");
  });

  it("forwards refs, lets callers override data-slot, and scopes data-odui-component to outermost Layout nodes", () => {
    const rootRef = createRef<HTMLDivElement>();
    const headerRef = createRef<HTMLElement>();
    const siderRef = createRef<HTMLElement>();
    const contentRef = createRef<HTMLElement>();
    const footerRef = createRef<HTMLElement>();

    const host = mountHost(
      <>
        <Layout ref={rootRef} data-slot="app-shell" data-odui-component="spoofed">
          <Layout.Header ref={headerRef} data-slot="top-bar" data-odui-component="spoofed">
            Header
          </Layout.Header>
          <Layout data-slot="body-shell" data-odui-component="spoofed">
            <Layout.Sider ref={siderRef} data-slot="nav-rail" data-odui-component="spoofed">
              Sider
            </Layout.Sider>
            <Layout.Content ref={contentRef} as="section" data-slot="workspace" data-odui-component="spoofed">
              Content
            </Layout.Content>
          </Layout>
          <Layout.Footer ref={footerRef} data-slot="status-bar" data-odui-component="spoofed">
            Footer
          </Layout.Footer>
        </Layout>
        <LayoutHeader data-slot="standalone-header" data-odui-component="spoofed">
          Standalone Header
        </LayoutHeader>
      </>,
    );

    expect(rootRef.current?.getAttribute("data-slot")).toBe("app-shell");
    expect(rootRef.current?.getAttribute("data-odui-component")).toBe("layout");
    expect(headerRef.current?.getAttribute("data-slot")).toBe("top-bar");
    expect(headerRef.current?.getAttribute("data-odui-component")).toBeNull();
    expect(siderRef.current?.getAttribute("data-slot")).toBe("nav-rail");
    expect(siderRef.current?.getAttribute("data-odui-component")).toBeNull();
    expect(contentRef.current?.tagName).toBe("SECTION");
    expect(contentRef.current?.getAttribute("data-slot")).toBe("workspace");
    expect(contentRef.current?.getAttribute("data-odui-component")).toBeNull();
    expect(footerRef.current?.getAttribute("data-slot")).toBe("status-bar");
    expect(footerRef.current?.getAttribute("data-odui-component")).toBeNull();

    const innerLayout = host.querySelector('[data-slot="body-shell"]')!;
    expect(innerLayout.getAttribute("data-odui-component")).toBeNull();

    const standalone = host.querySelector('[data-slot="standalone-header"]')!;
    expect(standalone.getAttribute("data-odui-component")).toBe("layout");

    expect(host.querySelectorAll('[data-odui-component="layout"]')).toHaveLength(2);
  });

  it("cleans up active pointer drag when collapsed/resizable flips mid-drag and preserves user width when minWidth updates", () => {
    const onWidthChange = vi.fn();
    let setCollapsedExternal!: (v: boolean) => void;
    let setMinWidthExternal!: (v: number) => void;

    function DynamicSider() {
      const [collapsed, setCollapsed] = useState(false);
      const [minWidth, setMinWidth] = useState(160);
      setCollapsedExternal = setCollapsed;
      setMinWidthExternal = setMinWidth;
      return (
        <Layout>
          <Layout.Sider
            collapsible
            collapsed={collapsed}
            resizable
            width={220}
            minWidth={minWidth}
            maxWidth={360}
            onWidthChange={onWidthChange}
          >
            Nav
          </Layout.Sider>
          <Layout.Content as="div">Body</Layout.Content>
        </Layout>
      );
    }

    const host = mountHost(<DynamicSider />);
    const sider = host.querySelector<HTMLElement>('[data-slot="layout-sider"]')!;
    const resizer = sider.querySelector<HTMLDivElement>('[role="separator"]')!;

    // Drag to 300px
    act(() => dispatchPointer(resizer, "pointerdown", { clientX: 220, button: 0, pointerId: 1 }));
    act(() => dispatchPointer(window, "pointermove", { clientX: 300, pointerId: 1 }));
    expect(sider.style.width).toBe("300px");

    // Flip collapsed mid-drag -> subsequent pointermove must not update width or fire onWidthChange
    const callsBeforeCollapse = onWidthChange.mock.calls.length;
    act(() => setCollapsedExternal(true));
    act(() => dispatchPointer(window, "pointermove", { clientX: 340, pointerId: 1 }));
    act(() => dispatchPointer(window, "pointerup", { clientX: 340, pointerId: 1 }));
    expect(onWidthChange).toHaveBeenCalledTimes(callsBeforeCollapse);

    // Expanding back keeps 300px, and raising minWidth to 250 must not reset user width to 250px
    act(() => setCollapsedExternal(false));
    expect(sider.style.width).toBe("300px");
    act(() => setMinWidthExternal(250));
    expect(sider.style.width).toBe("300px");
  });

  it("supports container-width responsive auto-collapse via collapseAt and ResizeObserver", () => {
    const originalRO = globalThis.ResizeObserver;
    let observerCallback: ResizeObserverCallback | null = null;
    const disconnectSpy = vi.fn();

    class MockResizeObserver {
      constructor(cb: ResizeObserverCallback) {
        observerCallback = cb;
      }
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = disconnectSpy;
    }

    globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;

    try {
      const onCollapse = vi.fn();
      const host = mountHost(
        <Layout data-testid="responsive-layout">
          <Layout.Sider collapsible width={200} collapseAt={560} onCollapse={onCollapse}>
            Nav
          </Layout.Sider>
          <Layout.Content as="div">Main</Layout.Content>
        </Layout>,
      );

      const layout = host.querySelector('[data-testid="responsive-layout"]')!;
      const sider = host.querySelector<HTMLElement>('[data-slot="layout-sider"]')!;
      expect(sider.getAttribute("data-collapsed")).toBe("false");
      expect(sider.style.width).toBe("200px");

      // Shrink parent Layout below collapseAt -> collapses to v33 default 60px
      act(() => {
        observerCallback?.(
          [
            {
              target: layout,
              contentRect: { width: 520 } as DOMRectReadOnly,
            } as unknown as ResizeObserverEntry,
          ],
          {} as ResizeObserver,
        );
      });
      expect(sider.getAttribute("data-collapsed")).toBe("true");
      expect(sider.style.width).toBe("60px");
      expect(onCollapse).toHaveBeenLastCalledWith(true);

      // Expand parent Layout above collapseAt -> restores 200px
      act(() => {
        observerCallback?.(
          [
            {
              target: layout,
              contentRect: { width: 700 } as DOMRectReadOnly,
            } as unknown as ResizeObserverEntry,
          ],
          {} as ResizeObserver,
        );
      });
      expect(sider.getAttribute("data-collapsed")).toBe("false");
      expect(sider.style.width).toBe("200px");
      expect(onCollapse).toHaveBeenLastCalledWith(false);

      cleanupMounted();
      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    } finally {
      globalThis.ResizeObserver = originalRO;
    }
  });

  it("collapses on drag past minWidth/2 or ArrowLeft at minWidth and restores last expanded width in double-left layout", () => {
    function DoubleLeftShell() {
      const [secondaryCollapsed, setSecondaryCollapsed] = useState(false);
      return (
        <Layout>
          <Layout.Sider width={72} minWidth={44} maxWidth={160} resizable data-testid="primary-sider">
            {secondaryCollapsed ? (
              <button
                type="button"
                data-testid="unfold-secondary"
                onClick={() => setSecondaryCollapsed(false)}
              >
                Unfold
              </button>
            ) : null}
          </Layout.Sider>
          <Layout.Sider
            data-testid="secondary-sider"
            collapsible
            resizable
            collapsed={secondaryCollapsed}
            onCollapse={setSecondaryCollapsed}
            collapsedWidth={0}
            trigger={null}
            width={200}
            minWidth={120}
            maxWidth={280}
          >
            Secondary
          </Layout.Sider>
          <Layout.Content as="div">Canvas</Layout.Content>
        </Layout>
      );
    }

    const host = mountHost(<DoubleLeftShell />);
    const secondary = host.querySelector<HTMLElement>('[data-testid="secondary-sider"]')!;
    const resizer = secondary.querySelector<HTMLDivElement>('[role="separator"]')!;

    // Invisible at rest dual-hairline divider
    expect(resizer.classList.contains("bg-transparent")).toBe(true);
    expect(resizer.classList.contains("text-transparent")).toBe(true);
    expect(resizer.querySelector('[data-slot="layout-sider-resizer-line"]')).toBeNull();

    // Widen secondary to 240px first and verify data-released lifecycle on hover release
    vi.spyOn(resizer, "matches").mockImplementation((sel) => sel === ":hover");
    act(() => dispatchPointer(resizer, "pointerdown", { clientX: 200, button: 0, pointerId: 1 }));
    expect(resizer.getAttribute("data-pointer-focus")).toBe("");
    act(() => dispatchPointer(window, "pointermove", { clientX: 240, pointerId: 1 }));
    act(() => dispatchPointer(window, "pointerup", { clientX: 240, pointerId: 1 }));
    expect(secondary.style.width).toBe("240px");
    expect(resizer.getAttribute("data-released")).toBe("");
    act(() => {
      resizer.dispatchEvent(new MouseEvent("pointerout", { bubbles: true, relatedTarget: null }));
    });
    expect(resizer.getAttribute("data-released")).toBeNull();

    // Drag past minWidth/2 (60px): start 240 -> delta -190 => proposed 50 <= 60 => collapses to 0px
    act(() => dispatchPointer(resizer, "pointerdown", { clientX: 240, button: 0, pointerId: 2 }));
    act(() => dispatchPointer(window, "pointermove", { clientX: 50, pointerId: 2 }));
    expect(secondary.getAttribute("data-collapsed")).toBe("true");
    expect(secondary.style.width).toBe("0px");

    // Click primary sider's unfold button -> restores previous 240px width
    const unfold = host.querySelector<HTMLButtonElement>('[data-testid="unfold-secondary"]')!;
    act(() => unfold.click());
    expect(secondary.getAttribute("data-collapsed")).toBe("false");
    expect(secondary.style.width).toBe("240px");

    // Press Home to minWidth (120px), then ArrowLeft -> collapses cleanly
    const restoredResizer = secondary.querySelector<HTMLDivElement>('[role="separator"]')!;
    act(() => {
      restoredResizer.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    });
    expect(secondary.style.width).toBe("120px");
    act(() => {
      restoredResizer.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    });
    expect(secondary.getAttribute("data-collapsed")).toBe("true");
  });
});
