import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, useState } from "react";
import { renderToString } from "react-dom/server";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { BannerStack, Card, CardStack, type CardStackItem } from "../src/card.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(() => {
  vi.useRealTimers();
  cleanupMounted();
});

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

const SAMPLE_ITEMS: CardStackItem[] = [
  { id: "1", title: "已同步令牌", description: "124 个共享变量已更新", meta: "刚刚" },
  { id: "2", title: "组件构建完成", description: "46 个组件产物已生成", meta: "1 分钟前" },
  { id: "3", title: "对比度检查通过", description: "浅色与深色模式均达标", meta: "3 分钟前" },
];

describe("Card and CardStack classes and motion tokens", () => {
  it("emits only classes defined by the library stylesheet and ships banner-stacking tokens", () => {
    const emitted = new Set<string>();
    const host = mountHost(
      <>
        <Card title="设计摘要" extra="v33" hoverable data-preview-state="hover">
          语义化卡片内容
        </Card>
        <Card variant="raised" padding="lg">
          浮起表面
        </Card>
        <CardStack items={SAMPLE_ITEMS} spread />
      </>,
    );

    const ignored = new Set(["t-stack", "t-stack-banner", "is-spread", "is-enter", "is-leaving"]);
    for (const el of host.querySelectorAll("*")) {
      for (const cls of el.classList) {
        if (!ignored.has(cls)) emitted.add(cls);
      }
    }

    expect(emitted.size).toBeGreaterThan(20);
    expect(unresolved([...emitted])).toEqual([]);

    const cardCss = readFileSync(path.join(SRC_DIR, "card.css"), "utf8");
    for (const token of [
      "--stack-open",
      "--stack-close",
      "--stack-rise",
      "--stack-blur",
      "--stack-scale",
      "--stack-peek",
      "--stack-spread-gap",
      "--stack-depth-scale",
      "--stack-depth-fade",
      "--stack-depth1-blur",
      "--stack-depth2-blur",
      "--stack-ease",
      "prefers-reduced-motion: reduce",
    ]) {
      expect(cardCss).toContain(token);
    }
  });
});

describe("CardStack (Banner stacking) behaviour", () => {
  it("steps older banners back by depth and transitions the 4th item out via .is-leaving", () => {
    vi.useFakeTimers();

    let pushItem!: (item: CardStackItem) => void;
    function Harness() {
      const [items, setItems] = useState<CardStackItem[]>(SAMPLE_ITEMS);
      pushItem = (item) => setItems((prev) => [item, ...prev]);
      return <BannerStack items={items} />;
    }

    const host = mountHost(<Harness />);
    const root = host.querySelector('[data-slot="card-stack"]')!;
    expect(root.getAttribute("data-odui-component")).toBe("card");

    const initialBanners = [...host.querySelectorAll('[data-slot="card-stack-banner"]')];
    expect(initialBanners).toHaveLength(3);
    expect(initialBanners.map((b) => b.getAttribute("data-depth"))).toEqual(["0", "1", "2"]);

    act(() => {
      pushItem({ id: "4", title: "新版本已发布", description: "文档站点已预渲染", meta: "刚刚" });
    });

    const duringExit = [...host.querySelectorAll('[data-slot="card-stack-banner"]')];
    expect(duringExit).toHaveLength(4);
    expect(duringExit[0].textContent).toContain("新版本已发布");
    expect(duringExit[0].getAttribute("data-depth")).toBe("0");
    expect(duringExit[0].classList.contains("is-enter")).toBe(false);
    expect(duringExit[1].getAttribute("data-depth")).toBe("1");
    expect(duringExit[2].getAttribute("data-depth")).toBe("2");
    expect(duringExit[3].classList.contains("is-leaving")).toBe(true);

    act(() => {
      vi.advanceTimersByTime(400);
    });

    const settled = [...host.querySelectorAll('[data-slot="card-stack-banner"]')];
    expect(settled).toHaveLength(3);
    expect(settled.map((b) => b.getAttribute("data-depth"))).toEqual(["0", "1", "2"]);
  });

  it("fans open on pointer hover within the stack geometry and collapses on leave", () => {
    const spreadEvents: boolean[] = [];
    const host = mountHost(<CardStack items={SAMPLE_ITEMS} onSpreadChange={(s) => spreadEvents.push(s)} />);
    const stage = host.querySelector<HTMLElement>('[data-slot="card-stack"]')!;
    const stack = host.querySelector<HTMLElement>(".t-stack")!;

    Object.defineProperty(stack, "offsetHeight", { configurable: true, value: 72 });
    Object.defineProperty(stack, "getBoundingClientRect", {
      configurable: true,
      value: () => ({ left: 0, right: 320, top: 200, bottom: 272, width: 320, height: 72 }),
    });

    // Pointer inside collapsed stack fans it open
    act(() => {
      stage.dispatchEvent(new MouseEvent("pointermove", { bubbles: true, clientX: 100, clientY: 230 }));
    });
    expect(stack.classList.contains("is-spread")).toBe(true);
    expect(stage.getAttribute("data-spread")).toBe("true");

    // Moving upward into the spread column keeps it fanned open
    act(() => {
      stage.dispatchEvent(new MouseEvent("pointermove", { bubbles: true, clientX: 100, clientY: 100 }));
    });
    expect(stack.classList.contains("is-spread")).toBe(true);

    // Leaving the stage collapses the stack
    act(() => {
      stage.dispatchEvent(new MouseEvent("pointerleave", { bubbles: true }));
    });
    expect(stack.classList.contains("is-spread")).toBe(false);
    expect(spreadEvents).toEqual([true, false]);
  });

  it("renders cleanly during SSR", () => {
    const html = renderToString(
      <>
        <Card title="基础卡片">内容区域</Card>
        <CardStack items={SAMPLE_ITEMS} />
      </>,
    );
    expect(html).toContain('data-odui-component="card"');
    expect(html).toContain("t-stack-banner");
    expect(html).toContain('data-depth="0"');
  });
});
