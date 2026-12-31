import { act, createRef, useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { Checkbox } from "../src/checkbox.js";
import { Cascader } from "../src/cascader.js";
import { ColorPicker } from "../src/color-picker.js";
import { PromptInput } from "../src/prompt-input.js";
import { CanvasDock } from "../src/canvas-dock.js";
import { RailRecentMenu } from "../src/rail-recent-menu.js";
import { TabsSliding } from "../src/tabs-sliding.js";
import { ThinkingStatus } from "../src/thinking-status.js";
import { TaskProgress } from "../src/task-progress.js";
import { mountHost, cleanupMounted } from "./mountHost.js";
afterEach(cleanupMounted);

function key(target: Element, key: string) {
  act(() => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  });
}

it("shares the neutral field border while keeping the checked state distinct", () => {
  const host = mountHost(
    <>
      <Cascader label="输入" data-preview-state="hover" />
      <Checkbox data-preview-state="hover">Apple</Checkbox>
      <PromptInput />
    </>
  );
  const checkbox = host.querySelector('[data-slot="checkbox"] > span')!;
  expect(checkbox.classList.contains("border-outline-border")).toBe(true);
  expect(checkbox.classList.contains("peer-checked:border-(--od-brand)")).toBe(true);
  for (const slot of ["cascader", "prompt-input"]) {
    const field = host.querySelector(`[data-slot="${slot}"]`)!;
    expect(field.classList.contains("border-outline-border"), slot).toBe(true);
    expect(field.classList.contains("ring-outline-border"), slot).toBe(true);
  }
});

it("checks a labelled native option and respects disabled", () => {
  const host = mountHost(
    <>
      <Checkbox data-preview-state="focus">Apple</Checkbox>
      <Checkbox disabled>Pear</Checkbox>
    </>
  );
  const [a, b] = host.querySelectorAll("input");
  act(() => {
    a.click();
    b.click();
  });
  expect(a.checked).toBe(true);
  expect(b.checked).toBe(false);
  expect(a.dataset.previewState).toBe("focus");
  expect(a.labels?.[0].textContent).toBe("Apple");
});

it("supports indeterminate checkbox state with mixed aria-checked, dash glyph, and forwarded refs", () => {
  const objRef = createRef<HTMLInputElement>();
  let callbackNode: HTMLInputElement | null = null;

  function Group() {
    const [indeterminate, setIndeterminate] = useState(true);
    return (
      <>
        <Checkbox
          ref={objRef}
          indeterminate={indeterminate}
          checked={false}
          onChange={() => setIndeterminate(false)}
        >
          Select all
        </Checkbox>
        <Checkbox ref={(node) => { callbackNode = node; }} indeterminate checked onChange={() => {}}>
          Mixed checked
        </Checkbox>
      </>
    );
  }

  const host = mountHost(<Group />);
  const [first, second] = host.querySelectorAll<HTMLInputElement>("input");
  expect(objRef.current).toBe(first);
  expect(callbackNode).toBe(second);

  expect(first.indeterminate).toBe(true);
  expect(first.getAttribute("aria-checked")).toBe("mixed");
  expect(first.closest('[data-slot="checkbox"]')?.getAttribute("data-indeterminate")).toBe("true");
  expect(first.parentElement?.querySelector("svg path")?.getAttribute("d")).toBe("M3.5 8h9");

  expect(second.indeterminate).toBe(true);
  expect(second.getAttribute("aria-checked")).toBe("mixed");
  expect(second.parentElement?.querySelector("svg path")?.getAttribute("d")).toBe("M3.5 8h9");

  act(() => first.click());
  expect(first.indeterminate).toBe(false);
  expect(first.getAttribute("aria-checked")).toBeNull();
  expect(first.closest('[data-slot="checkbox"]')?.getAttribute("data-indeterminate")).toBeNull();
  expect(first.parentElement?.querySelector("svg path")?.getAttribute("d")).toBe("m2 8 4 4 8-8");
});

it("keeps callback ref identity stable across indeterminate toggles and preserves DOM indeterminate on vetoed controlled clicks", () => {
  const refCalls: Array<string> = [];
  const stableRef = (node: HTMLInputElement | null) => {
    refCalls.push(node ? "MOUNT" : "NULL");
  };

  function Demo() {
    const [indeterminate, setIndeterminate] = useState(true);
    return (
      <>
        <Checkbox
          ref={stableRef}
          indeterminate={indeterminate}
          checked={false}
          onChange={() => {}}
        >
          Controlled mixed
        </Checkbox>
        <button type="button" onClick={() => setIndeterminate((v) => !v)}>
          Toggle prop
        </button>
      </>
    );
  }

  const host = mountHost(<Demo />);
  const input = host.querySelector<HTMLInputElement>("input")!;
  const toggleBtn = host.querySelector<HTMLButtonElement>("button")!;

  expect(refCalls).toEqual(["MOUNT"]);
  expect(input.indeterminate).toBe(true);

  // Vetoed click (parent doesn't clear indeterminate) must keep DOM indeterminate in sync.
  act(() => input.click());
  expect(input.indeterminate).toBe(true);

  // Toggling indeterminate prop must not re-invoke callback ref.
  act(() => toggleBtn.click());
  expect(input.indeterminate).toBe(false);
  expect(refCalls).toEqual(["MOUNT"]);
});

it("pairs cascader action previews with enabled hover and press feedback", () => {
  const host = mountHost(
    <>
      <Cascader label="输入" data-preview-state="hover" />
      <Cascader label="搜索" mode="compact" data-preview-state="active" />
      <Cascader label="禁用" disabled data-preview-state="active" />
    </>
  );
  const [toggle, compact, disabled] = host.querySelectorAll("button");
  expect(toggle.dataset.previewState).toBe("hover");
  expect(toggle.classList).toContain("enabled:hover:bg-hover");
  expect(toggle.classList).toContain("data-[preview-state=hover]:bg-hover");
  expect(compact.dataset.previewState).toBe("active");
  expect(compact.classList).toContain("enabled:active:scale-95");
  expect(compact.classList).toContain("data-[preview-state=active]:scale-95");
  expect(disabled.disabled).toBe(true);
  expect(disabled.dataset.previewState).toBeUndefined();
});

it("selects a suggestion by keyboard then clears the field", () => {
  const host = mountHost(<Cascader mode="clear" defaultValue="示例" label="输入" />);
  const input = host.querySelector("input")!;
  key(input, "ArrowDown");
  expect(host.querySelectorAll('[role="option"]')).toHaveLength(3);
  key(input, "Enter");
  expect(input.value).toBe("示例_0");
  act(() => host.querySelector("button")!.click());
  expect(input.value).toBe("");
});

it("synchronizes the color panel, hue plane and alpha", async () => {
  const change = vi.fn();
  const host = mountHost(<ColorPicker defaultValue="#FF000080" onValueChange={change} />);
  const button = host.querySelector("button")!;
  expect(button.title).toContain("#FF000080");
  await act(async () => button.click());
  const dialog = document.querySelector('[role="dialog"]')!;
  expect(dialog.querySelector<HTMLInputElement>('[aria-label="不透明度"]')?.value).toBe("50");
  key(dialog.querySelector('[role="group"]')!, "ArrowDown");
  expect(change).toHaveBeenLastCalledWith("#FC000080");
});
it.each([
  ["page", false],
  ["page", true],
  ["dock", false],
  ["dock", true],
  ["compact", false],
  ["compact", true],
] as const)("applies prompt spacing and panel radii in %s mode (footer=%s)", (mode, withFooter) => {
  const host = mountHost(<PromptInput mode={mode} footer={withFooter && <span>工作目录</span>} />);
  if (mode === "compact") act(() => host.querySelector("button")!.click());
  const field = host.querySelector("textarea")!;
  const panel = host.querySelector('[data-slot="prompt-input"]')!;
  expect(panel.classList).toContain("rounded-(--r4)");
  expect(field.parentElement!.classList).toContain(withFooter ? "rounded-(--r3)" : "rounded-(--r4)");
  expect(field.parentElement!.classList).toContain("p-3");
  expect(field.classList).toContain("mb-1");
});
it("expands the compact prompt from a pill to a single bordered panel without a footer", () => {
  const host = mountHost(<PromptInput mode="compact" />);
  const opener = host.querySelector("button")!;
  expect(opener.classList).toContain("rounded-full");
  expect(opener.classList).toContain("pl-3");
  act(() => opener.click());
  const panel = host.querySelector('[data-slot="prompt-input"]')!;
  expect(panel.classList).toContain("border");
  expect(panel.classList).toContain("bg-(--od-bg)");
  expect(panel.classList).not.toContain("border-4");
  expect(panel.classList).not.toContain("bg-outline-border");
});
it("swaps the send button for a stop button with a progress arc while loading", () => {
  const onSend = vi.fn();
  const onStop = vi.fn();
  const idle = mountHost(<PromptInput defaultValue="设计" onSend={onSend} />);
  expect(idle.querySelector('[data-slot="prompt-input-progress"]')).toBeNull();
  expect(idle.querySelector('[aria-label="停止"]')).toBeNull();

  const host = mountHost(
    <PromptInput loading defaultValue="设计" onSend={onSend} onStop={onStop} />,
  );
  const stop = host.querySelector<HTMLButtonElement>('[aria-label="停止"]')!;
  const arc = host.querySelector('[data-slot="prompt-input-progress"]')!;
  expect(host.querySelector('[aria-label="发送"]')).toBeNull();
  expect(stop.querySelector("svg")).toBeNull();
  expect(arc.classList).toContain("animate-spin");
  expect(arc.classList).toContain("motion-reduce:animate-none");
  expect(arc.classList).toContain("text-accent");

  act(() => {
    host
      .querySelector("textarea")!
      .dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
  });
  expect(onSend).not.toHaveBeenCalled();
  act(() => stop.click());
  expect(onStop).toHaveBeenCalledTimes(1);

  const unstoppable = mountHost(<PromptInput loading labels={{ stop: "Stop" }} />);
  expect(unstoppable.querySelector<HTMLButtonElement>('[aria-label="Stop"]')!.disabled).toBe(true);
});
it("renders the outer tray only when footer is provided", () => {
  const host = mountHost(<PromptInput mode="page" footer={<span>工作目录</span>} />);
  const panel = host.querySelector('[data-slot="prompt-input"]')!;
  expect(panel.classList).toContain("border-4");
  expect(panel.classList).toContain("bg-outline-border");
});
it("renders attachments above the textarea when provided", () => {
  const host = mountHost(
    <PromptInput mode="page" attachments={<span>report.pdf</span>} />,
  );
  const slot = host.querySelector<HTMLDivElement>('[data-slot="prompt-input-attachments"]')!;
  expect(slot.textContent).toContain("report.pdf");
  expect(slot.classList.contains("flex-nowrap")).toBe(true);
  expect(slot.classList.contains("overflow-x-auto")).toBe(true);
  expect(slot.classList.contains("[scrollbar-width:none]")).toBe(true);
  expect(slot.classList.contains("[&::-webkit-scrollbar]:hidden")).toBe(true);

  Object.defineProperty(slot, "clientWidth", { configurable: true, value: 200 });
  Object.defineProperty(slot, "scrollWidth", { configurable: true, value: 500 });
  const wheelEvent = new WheelEvent("wheel", { deltaY: 80, bubbles: true, cancelable: true });
  act(() => {
    slot.dispatchEvent(wheelEvent);
  });
  expect(wheelEvent.defaultPrevented).toBe(true);
  expect(slot.scrollLeft).toBe(80);

  // Continuing to scroll past the last item stays clamped and does not leak vertical page scroll.
  slot.scrollLeft = 300;
  const endWheelEvent = new WheelEvent("wheel", { deltaY: 80, bubbles: true, cancelable: true });
  act(() => {
    slot.dispatchEvent(endWheelEvent);
  });
  expect(endWheelEvent.defaultPrevented).toBe(true);
  expect(slot.scrollLeft).toBe(300);
});
it("keeps a draft across collapse and sends only once", () => {
  const send = vi.fn();
  const host = mountHost(<PromptInput mode="dock" defaultValue="设计" onSend={send} />);
  key(host.querySelector("textarea")!, "Escape");
  act(() => host.querySelector("button")!.click());
  const field = host.querySelector("textarea")!;
  expect(field.value).toBe("设计");
  key(field, "Enter");
  key(field, "Enter");
  expect(send).toHaveBeenCalledTimes(1);
});
it("moves dock selection and clears on Escape", () => {
  const change = vi.fn();
  const host = mountHost(
    <CanvasDock
      tools={["a", "b"].map((id) => ({ id, label: id, icon: id }))}
      onValueChange={change}
    />
  );
  const [a, b] = host.querySelectorAll("button");
  key(a, "ArrowRight");
  expect(b.getAttribute("aria-pressed")).toBe("true");
  key(b, "Escape");
  expect(change).toHaveBeenLastCalledWith(null);
});
it("requires confirmation before removing a project", async () => {
  const action = vi.fn();
  const host = mountHost(<RailRecentMenu onAction={action} />);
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
it("renders a named sliding tablist with regular 13px labels in both states", () => {
  const host = mountHost(
    <TabsSliding
      label="导航"
      items={[
        { value: "one", label: "设计变量", content: "内容" },
        { value: "two", label: "使用说明", content: "说明" },
      ]}
    />
  );
  expect(host.querySelector('[role="tablist"]')?.getAttribute("aria-label")).toBe("导航");
  expect(host.querySelector('[role="tabpanel"]')?.textContent).toBe("内容");
  const tabs = host.querySelectorAll('[role="tab"]');
  expect(tabs).toHaveLength(2);
  for (const tab of tabs) {
    expect(tab.classList).toContain("text-step-13");
    expect(tab.classList).not.toContain("text-step-14");
    expect(tab.classList).toContain("font-normal");
    expect(tab.classList).not.toContain("data-[active]:font-medium");
  }
});
it("renders collapsible status and task details", () => {
  const host = mountHost(
    <>
      <ThinkingStatus>草稿</ThinkingStatus>
      <TaskProgress steps={[{ id: "1", title: "构建", details: "文件", status: "running" }]} />
    </>
  );
  const [thinking, task, step] = host.querySelectorAll("details");
  expect(thinking.open && task.open && step.open).toBe(true);
  expect(task.textContent).toContain("0/1");
});

it("opens a populated cascader with the first suggestion ready to select", () => {
  const host = mountHost(<Cascader label="级联选择" defaultOpen defaultValue="示例" />);
  const input = host.querySelector("input")!;
  expect(input.getAttribute("aria-expanded")).toBe("true");
  const list = host.querySelector('[role="listbox"]')!;
  expect(list.classList).toContain("border-outline-border");
  expect(list.classList).toContain("gap-px");
  for (const option of list.querySelectorAll('[role="option"]')) {
    expect(option.classList).toContain("h-(--od-option-height)");
    expect(option.classList).toContain("leading-(--od-option-height)");
    expect(option.classList).toContain("truncate");
  }
  expect(list.querySelector('[aria-selected="true"]')?.textContent).toBe("示例_0");
  key(input, "Enter");
  expect(input.value).toBe("示例_0");
  expect(input.getAttribute("aria-expanded")).toBe("false");
});

it.each(["page", "dock", "compact"] as const)("never submits the host form in %s mode", (mode) => {
  const submit = vi.fn();
  const send = vi.fn();
  const host = mountHost(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <PromptInput
        mode={mode}
        defaultValue="  设计  "
        onSend={send}
        data-preview-state="focus"
        footer={<span>工作目录</span>}
      />
    </form>
  );
  function click(button: HTMLButtonElement) {
    expect(button.type).toBe("button");
    expect(button.dataset.previewState).toBe("focus");
    act(() => button.click());
  }
  if (mode === "compact") click(host.querySelector("button")!);
  if (mode !== "page") {
    expect(host.textContent).not.toContain("收起");
    key(host.querySelector("textarea")!, "Escape");
    expect(host.querySelector("textarea")).toBeNull();
    expect(host.textContent).not.toContain("工作目录");
    click(host.querySelector("button")!);
  }
  expect(host.textContent).toContain("工作目录");
  const textarea = host.querySelector("textarea")!;
  expect(textarea.dataset.previewState).toBe("focus");
  expect(textarea.value).toBe("  设计  ");
  for (const options of [{ isComposing: true }, { shiftKey: true }]) {
    act(() => {
      textarea.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, ...options })
      );
    });
  }
  expect(send).not.toHaveBeenCalled();
  const button = host.querySelector<HTMLButtonElement>('[aria-label="发送"]')!;
  click(button);
  expect(send).toHaveBeenCalledExactlyOnceWith("设计");
  expect(button.disabled).toBe(true);
  expect(submit).not.toHaveBeenCalled();
});

it("locks the input and its internal actions when disabled", () => {
  const host = mountHost(
    <>
      <PromptInput mode="compact" disabled />
      <PromptInput mode="dock" disabled defaultValue="Draft" onSend={vi.fn()} />
    </>
  );
  expect(host.querySelectorAll("button:disabled")).toHaveLength(2);
  expect(host.querySelector("textarea")?.disabled).toBe(true);
});

it("supports localized labels on PromptInput, TaskProgress, and RailRecentMenu", () => {
  const host = mountHost(
    <>
      <PromptInput
        mode="dock"
        defaultValue="Hello"
        labels={{ send: "Send" }}
        onSend={vi.fn()}
      />
      <TaskProgress
        labels={{ done: "Done", running: "Running", pending: "Pending" }}
        steps={[
          { id: "1", title: "Step one", status: "done", details: "OK" },
          { id: "2", title: "Step two", status: "pending", details: "Next" },
        ]}
      />
      <RailRecentMenu labels={{ trigger: "Project actions" }} onAction={vi.fn()} />
    </>
  );
  expect(host.textContent).not.toContain("收起");
  expect(host.querySelector('[aria-label="Send"]')).not.toBeNull();
  expect(host.textContent).toContain("Running · 1/2");
  expect(host.textContent).toContain("✓ Done");
  expect(host.textContent).toContain("○ Pending");
  expect(host.querySelector('[aria-label="Project actions"]')).not.toBeNull();
});
