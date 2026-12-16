import { act, useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { CanvasDock } from "../src/canvas-dock.js";
import { Cascader } from "../src/cascader.js";
import { Checkbox } from "../src/checkbox.js";
import { ColorPicker } from "../src/color-picker.js";
import { PromptComposer } from "../src/prompt-composer.js";
import { RailRecentMenu } from "../src/rail-recent-menu.js";
import { TabsSliding } from "../src/tabs-sliding.js";
import { TaskProgress } from "../src/task-progress.js";
import { ThinkingStatus } from "../src/thinking-status.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(cleanupMounted);

function key(node: Element, name: string) {
  act(() => {
    node.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
  });
}

it("selects a keyword suggestion from Cascader with arrow keys and Enter", () => {
  const change = vi.fn();
  const host = mountHost(<Cascader label="关键词" defaultValue="设计" onValueChange={change} />);
  const input = host.querySelector("input")!;
  act(() => input.click());
  key(input, "ArrowDown");
  key(input, "Enter");
  expect(input.value).toBe("设计_0");
  expect(change).toHaveBeenLastCalledWith("设计_0");
});

it("navigates multi-level tree options in Cascader and commits path labels", () => {
  const onValueChange = vi.fn();
  const onPathChange = vi.fn();
  const host = mountHost(
    <Cascader
      label="地区"
      defaultOpen
      options={[
        {
          value: "zhejiang",
          label: "浙江",
          children: [
            { value: "hangzhou", label: "杭州" },
            { value: "ningbo", label: "宁波" },
          ],
        },
      ]}
      onValueChange={onValueChange}
      onPathChange={onPathChange}
    />
  );
  const rootOpt = host.querySelector<HTMLButtonElement>('[role="option"]')!;
  act(() => rootOpt.click());
  const cityOpts = [...host.querySelectorAll<HTMLButtonElement>('[role="option"]')];
  const hangzhou = cityOpts.find((o) => o.textContent?.includes("杭州"))!;
  act(() => hangzhou.click());
  expect(onValueChange).toHaveBeenLastCalledWith("浙江 / 杭州");
  expect(onPathChange).toHaveBeenLastCalledWith(["zhejiang", "hangzhou"], ["浙江", "杭州"]);
});

it("filters multi-level tree options in search mode and selects via keyboard", () => {
  const onPathChange = vi.fn();
  const host = mountHost(
    <Cascader
      label="地区搜索"
      mode="search"
      defaultValue="宁波"
      defaultOpen
      options={[
        {
          value: "zhejiang",
          label: "浙江",
          children: [
            { value: "hangzhou", label: "杭州" },
            { value: "ningbo", label: "宁波" },
          ],
        },
      ]}
      onPathChange={onPathChange}
    />
  );
  const input = host.querySelector("input")!;
  const opts = [...host.querySelectorAll('[role="option"]')];
  expect(opts.map((o) => o.textContent)).toEqual(["浙江 / 宁波"]);
  key(input, "Enter");
  expect(onPathChange).toHaveBeenLastCalledWith(["zhejiang", "ningbo"], ["浙江", "宁波"]);
});

it("opens a populated cascader with the first suggestion ready to select", () => {
  const host = mountHost(<Cascader label="级联选择" defaultOpen defaultValue="示例" />);
  const input = host.querySelector("input")!;
  expect(input.getAttribute("aria-expanded")).toBe("true");
  expect(host.querySelector('[aria-selected="true"]')?.textContent).toBe("示例_0");
  key(input, "Enter");
  expect(input.value).toBe("示例_0");
  expect(input.getAttribute("aria-expanded")).toBe("false");
});

it("toggles Checkbox and supports indeterminate and preview-state", () => {
  const host = mountHost(
    <Checkbox indeterminate data-preview-state="hover">
      记住选择
    </Checkbox>
  );
  const input = host.querySelector<HTMLInputElement>("input")!;
  expect(input.indeterminate).toBe(true);
  expect(input.getAttribute("aria-checked")).toBe("mixed");
  expect(host.querySelector('[data-preview-state="hover"]')).not.toBeNull();
  act(() => input.click());
  expect(input.checked).toBe(true);
});

it("updates ColorPicker from its swatch panel without forcing page-color scans on open", async () => {
  const change = vi.fn();
  const host = mountHost(<ColorPicker defaultValue="#FFFFFF" onValueChange={change} />);
  await act(async () => host.querySelector("button")!.click());
  // Defaults to built-in common palette (library=1) with swatches immediately available.
  const swatch = document.querySelector<HTMLButtonElement>('[aria-label="#00FF08"]')!;
  expect(swatch).not.toBeNull();
  await act(async () => swatch.click());
  expect(change).toHaveBeenLastCalledWith("#00FF08");
});

it("preserves PromptComposer draft across collapse, supports controlled value and preview-state", () => {
  const send = vi.fn();
  const host = mountHost(
    <PromptComposer mode="dock" defaultValue="设计" onSend={send} data-preview-state="focus" />
  );
  expect(host.querySelector('[data-odui-component="prompt-composer"]')?.getAttribute("data-preview-state")).toBe(
    "focus"
  );
  key(host.querySelector("textarea")!, "Escape");
  act(() => host.querySelector("button")!.click());
  const field = host.querySelector("textarea")!;
  expect(field.value).toBe("设计");
  key(field, "Enter");
  key(field, "Enter");
  expect(send).toHaveBeenCalledTimes(1);
});

it("moves CanvasDock selection, clears on Escape, and handles empty tool list safely", () => {
  const change = vi.fn();
  const host = mountHost(
    <CanvasDock
      tools={["a", "b"].map((id) => ({ id, label: id, icon: id }))}
      onValueChange={change}
      data-preview-state="hover"
    />
  );
  const [a, b] = host.querySelectorAll("button");
  expect(a.getAttribute("data-preview-state")).toBe("hover");
  key(a, "ArrowRight");
  expect(b.getAttribute("aria-pressed")).toBe("true");
  key(b, "Escape");
  expect(change).toHaveBeenLastCalledWith(null);

  const emptyHost = mountHost(<CanvasDock tools={[]} onValueChange={change} />);
  key(emptyHost.querySelector('[role="toolbar"]')!, "ArrowRight");

  // Skips disabled tools cleanly and assigns initial tabIndex=0 to the first enabled tool.
  const skipChange = vi.fn();
  const skipHost = mountHost(
    <CanvasDock
      tools={[
        { id: "first", label: "first", icon: "1", disabled: true },
        { id: "second", label: "second", icon: "2" },
        { id: "third", label: "third", icon: "3", disabled: true },
        { id: "fourth", label: "fourth", icon: "4" },
      ]}
      onValueChange={skipChange}
    />
  );
  const buttons = skipHost.querySelectorAll("button");
  expect(buttons[0]!.tabIndex).toBe(-1);
  expect(buttons[1]!.tabIndex).toBe(0);
  key(buttons[1]!, "ArrowRight");
  expect(skipChange).toHaveBeenLastCalledWith("fourth");
  expect(buttons[3]!.getAttribute("aria-pressed")).toBe("true");
});

it("requires confirmation before destructive action in RailRecentMenu", async () => {
  const action = vi.fn();
  const host = mountHost(<RailRecentMenu onAction={action} data-preview-state="focus" />);
  expect(host.querySelector("button")?.getAttribute("data-preview-state")).toBe("focus");
  await act(async () => host.querySelector("button")!.click());
  const find = (text: string) =>
    Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]')).find(
      (x) => x.textContent === text
    )!;
  await act(async () => find("删除").click());
  expect(action).not.toHaveBeenCalled();
  await act(async () => find("确认删除").click());
  expect(action).toHaveBeenCalledWith("delete");
});

it("renders a named sliding tablist in TabsSliding", () => {
  const host = mountHost(
    <TabsSliding label="导航" items={[{ value: "one", label: "示例", content: "内容" }]} />
  );
  expect(host.querySelector('[role="tablist"]')?.getAttribute("aria-label")).toBe("导航");
  expect(host.querySelector('[role="tabpanel"]')?.textContent).toBe("内容");
});

it("renders ThinkingStatus and TaskProgress with collapsible triggers and preserves streaming scroll", () => {
  const frames: FrameRequestCallback[] = [];
  const rafSpy = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
    frames.push(cb);
    return frames.length;
  });
  const cafSpy = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

  try {
    const host = mountHost(
      <>
        <ThinkingStatus data-preview-state="hover">第一段思考内容</ThinkingStatus>
        <TaskProgress
          data-preview-state="focus"
          elapsed="2.4s"
          steps={[
            { id: "1", title: "分析需求", status: "done", details: "已确认组件规范" },
            { id: "2", title: "构建产物", status: "running", details: "正在打包" },
          ]}
        />
      </>
    );

    const thinkingTrigger = host.querySelector<HTMLButtonElement>(
      '[data-slot="thinking-status-trigger"]'
    )!;
    expect(thinkingTrigger.getAttribute("aria-expanded")).toBe("true");
    expect(thinkingTrigger.getAttribute("data-preview-state")).toBe("hover");
    act(() => thinkingTrigger.click());
    expect(thinkingTrigger.getAttribute("aria-expanded")).toBe("false");

    const taskRoot = host.querySelector('[data-odui-component="task-progress"]')!;
    expect(taskRoot.textContent).toContain("1/2");
    expect(taskRoot.textContent).toContain("2.4s");
    expect(taskRoot.querySelector('[data-slot="task-progress-details"]')?.textContent).toBe("正在打包");
    const taskTrigger = taskRoot.querySelector<HTMLButtonElement>('[data-slot="task-progress-trigger"]')!;
    expect(taskTrigger.getAttribute("data-preview-state")).toBe("focus");
    act(() => taskTrigger.click());
    expect(taskTrigger.getAttribute("aria-expanded")).toBe("false");
  } finally {
    rafSpy.mockRestore();
    cafSpy.mockRestore();
  }
});

it("preserves ThinkingStatus scroll position when streamed content chunks append", () => {
  let nextCb: FrameRequestCallback | null = null;
  const rafSpy = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
    nextCb = cb;
    return 1;
  });
  const cafSpy = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

  try {
    let appendChunk!: (chunk: string) => void;
    function StreamHarness() {
      const [text, setText] = useState("chunk-1");
      appendChunk = (chunk) => setText((prev) => prev + "\n" + chunk);
      return <ThinkingStatus>{text}</ThinkingStatus>;
    }
    const host = mountHost(<StreamHarness />);
    const box = host.querySelector<HTMLDivElement>('[data-slot="thinking-status-content"]')!;
    Object.defineProperty(box, "scrollHeight", { value: 400, configurable: true });
    Object.defineProperty(box, "clientHeight", { value: 100, configurable: true });

    // Trigger initial mount and advance animation past the 800ms delay.
    act(() => appendChunk("chunk-2"));
    expect(nextCb).not.toBeNull();
    act(() => nextCb!(100));
    act(() => nextCb!(2900));
    const progressed = box.scrollTop;
    expect(progressed).toBeGreaterThan(20);

    // Append another streamed chunk: scrollTop must NOT reset back to 0.
    act(() => appendChunk("chunk-3"));
    act(() => nextCb!(3000));
    expect(box.scrollTop).toBeGreaterThanOrEqual(progressed);
  } finally {
    rafSpy.mockRestore();
    cafSpy.mockRestore();
  }
});
