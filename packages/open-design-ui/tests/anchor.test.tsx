import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, createRef, type MouseEvent } from "react";
import { compile } from "tailwindcss";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Anchor, type AnchorItem } from "../src/anchor.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(() => {
  cleanupMounted();
  vi.restoreAllMocks();
});

const items: AnchorItem[] = [
  { href: "#intro", title: "Introduction" },
  { href: "#api", title: "API", children: [{ href: "#props", title: "Props" }] },
];

function expectCurrent(host: HTMLElement, href: string) {
  const links = host.querySelectorAll('[aria-current="location"]');
  expect(links).toHaveLength(1);
  expect(links[0].getAttribute("href")).toBe(href);
  expect(links[0].querySelector('[data-slot="anchor-indicator"]')?.getAttribute("aria-hidden")).toBe("true");
}

describe("Anchor", () => {
  it("renders a named nested list and allows selecting a child without navigating", () => {
    const onClick = vi.fn((event: MouseEvent<HTMLAnchorElement>) => event.preventDefault());
    const host = mountHost(
      <Anchor aria-label="Contents" items={items} defaultActiveHref="#intro" onClick={onClick} />,
    );
    const nav = host.querySelector('nav[data-slot="anchor"][data-odui-component="anchor"]')!;
    expect(nav.getAttribute("aria-label")).toBe("Contents");
    expect(nav.querySelectorAll("a[href]")).toHaveLength(3);
    expectCurrent(host, "#intro");
    const child = nav.querySelector<HTMLAnchorElement>("ul ul a")!;
    const originalUrl = location.href;
    act(() => child.click());
    expect(onClick).toHaveBeenCalledExactlyOnceWith(expect.anything(), items[1].children![0]);
    expect(location.href).toBe(originalUrl);
    expectCurrent(host, "#props");
  });

  it("scrolls within the panel and follows its position independently of the page", () => {
    const panel = createRef<HTMLDivElement>();
    const host = mountHost(
      <>
        <div ref={panel}>
          <section id="intro" />
          <section id="api" />
          <section id="props" />
        </div>
        <Anchor items={items} containerRef={panel} />
      </>,
    );
    const container = panel.current!;
    Object.defineProperties(container, {
      clientTop: { value: 2 },
      clientHeight: { value: 120 },
      scrollHeight: { value: 290 },
    });
    vi.spyOn(container, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 50, 200, 124));
    const scrollTo = vi.spyOn(container, "scrollTo").mockImplementation(() => {});
    let offset = 0;
    Object.defineProperty(container, "scrollTop", { get: () => offset });
    container.querySelectorAll("section").forEach((section, index) => {
      vi.spyOn(section, "getBoundingClientRect").mockImplementation(
        () => new DOMRect(0, 52 + index * 120 - offset, 200, 120),
      );
    });

    act(() => container.dispatchEvent(new Event("scroll")));
    expectCurrent(host, "#intro");
    offset = 35;
    act(() => host.querySelector<HTMLAnchorElement>('a[href="#api"]')!.click());
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 120 });
    offset = 120;
    act(() => window.dispatchEvent(new Event("scroll")));
    expectCurrent(host, "#intro");
    act(() => container.dispatchEvent(new Event("scroll")));
    expectCurrent(host, "#api");
    offset = 170;
    act(() => container.dispatchEvent(new Event("scroll")));
    expectCurrent(host, "#props");
  });

  it("tracks existing document sections when no panel is supplied", () => {
    const host = mountHost(
      <>
        <Anchor items={items} />
        <section id="intro" />
        <section id="props" />
      </>,
    );
    const propsRect = vi.spyOn(host.querySelector("#props")!, "getBoundingClientRect");
    propsRect.mockReturnValue(new DOMRect(0, window.innerHeight + 1));
    act(() => window.dispatchEvent(new Event("scroll")));
    expectCurrent(host, "#intro");
    propsRect.mockReturnValue(new DOMRect(0, 0));
    act(() => window.dispatchEvent(new Event("scroll")));
    expectCurrent(host, "#props");
  });

  it("pairs interactive styles with previews and resolves the standalone utilities", async () => {
    const states = ["hover", "active", "focus"] as const;
    const host = mountHost(
      <Anchor
        items={[...items, ...states.map((state) => ({
          href: `#${state}` as const, title: state, "data-preview-state": state,
        }))]}
        defaultActiveHref="#intro"
      />,
    );
    for (const state of states) {
      const link = host.querySelector(`a[data-preview-state="${state}"]`)!;
      const styles = (prefix: string) => [...link.classList]
        .filter((name) => name.startsWith(prefix))
        .map((name) => name.slice(prefix.length)).sort();
      const preview = styles(`data-[preview-state=${state}]:`);
      expect(preview.length).toBeGreaterThan(0);
      expect(preview).toEqual(styles(state === "focus" ? "focus-visible:" : `${state}:`));
    }
    const source = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src");
    const tailwind = path.dirname(createRequire(import.meta.url).resolve("tailwindcss/package.json"));
    const compiler = await compile(readFileSync(path.join(source, "styles.css"), "utf8"), {
      base: source,
      async loadStylesheet(id, base) {
        const file = id.startsWith("tailwindcss/")
          ? path.join(tailwind, id.slice("tailwindcss/".length))
          : path.resolve(base, id);
        return { path: file, base: path.dirname(file), content: readFileSync(file, "utf8") };
      },
    });
    const classes = [...new Set([...host.querySelectorAll("*")].flatMap((element) => [...element.classList]))];
    const css = compiler.build(classes);
    expect(classes.filter((name) => !css.includes(CSS.escape(name)))).toEqual([]);
  });
});
