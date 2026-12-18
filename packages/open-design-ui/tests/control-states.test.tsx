import { act } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { CanvasDock } from "../src/canvas-dock.js";
import { Checkbox } from "../src/checkbox.js";
import { RailRecentMenu } from "../src/rail-recent-menu.js";
import { TaskProgress } from "../src/task-progress.js";
import { ThinkingStatus } from "../src/thinking-status.js";
import { cleanupMounted, mountHost, trackedRoot } from "./mountHost.js";

afterEach(() => {
  cleanupMounted();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function thinkingStream() {
  let frame: FrameRequestCallback | undefined;
  const request = vi.fn((callback: FrameRequestCallback) => {
    expect(frame).toBeUndefined();
    frame = callback;
    return 1;
  });
  const cancel = vi.fn(() => {
    frame = undefined;
  });
  vi.stubGlobal("requestAnimationFrame", request);
  vi.stubGlobal("cancelAnimationFrame", cancel);
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  vi.spyOn(window, "matchMedia").mockReturnValue(media);
  const host = mountHost(<div />).querySelector("div")!;
  const root = trackedRoot(host);
  const update = (value: string) =>
    act(() => root.render(<ThinkingStatus>{value}</ThinkingStatus>));
  update("a");
  const box = host.querySelector<HTMLDivElement>("[tabindex]")!;
  Object.defineProperties(box, {
    clientHeight: { value: 80 },
    scrollHeight: { get: () => box.textContent!.length * 20 },
  });
  return {
    box,
    update,
    request,
    cancel,
    tick(time: number) {
      const queued = frame;
      frame = undefined;
      expect(queued).toBeDefined();
      queued!(time);
    },
    idle: () => expect(frame).toBeUndefined(),
    reduce(matches: boolean) {
      Object.defineProperty(media, "matches", { configurable: true, value: matches });
      media.dispatchEvent(new Event("change"));
    },
  };
}

it("keeps one scroll clock during rapid streaming, rests at the end and resumes from there", () => {
  const { box, update, request, cancel, tick, idle } = thinkingStream();
  update("abcd");
  expect(request).not.toHaveBeenCalled();
  update("abcde");
  tick(0);
  update("abcdef");
  tick(400);
  update("abcdefg");
  tick(800);
  expect(box.scrollTop).toBe(0);
  update("abcdefgh");
  for (let time = 810; time <= 1100; time += 10) tick(time);
  expect(box.scrollTop).toBe(6);
  expect(cancel).not.toHaveBeenCalled();
  tick(4800);
  expect(box.scrollTop).toBe(80);
  idle();
  update("abcdefghi");
  tick(9800);
  expect(box.scrollTop).toBe(80);
  tick(9900);
  expect(box.scrollTop).toBe(82);
  // Fractional scrollTop can stop just shy of the integer scrollHeight.
  box.scrollTop = 99.25;
  tick(9910);
  idle();
  cleanupMounted();
  idle();
});

it("pauses for reduced motion, hover, focus and collapse without catching up while paused", () => {
  const { box, update, reduce, tick, idle } = thinkingStream();
  reduce(true);
  update("abcdef");
  idle();
  reduce(false);
  tick(0);
  tick(1000);
  expect(box.scrollTop).toBe(4);
  box.dispatchEvent(new MouseEvent("mouseenter"));
  idle();
  box.focus();
  box.dispatchEvent(new MouseEvent("mouseleave"));
  update("abcdefg");
  idle();
  box.blur();
  tick(6000);
  expect(box.scrollTop).toBe(4);
  tick(6100);
  expect(box.scrollTop).toBe(6);
  const details = box.closest("details")!;
  details.open = false;
  details.dispatchEvent(new Event("toggle"));
  idle();
  details.open = true;
  details.dispatchEvent(new Event("toggle"));
  tick(6200);
  reduce(true);
  idle();
});

function key(target: Element, key: string) {
  act(() => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  });
}

const tool = (id: string, disabled = false) => ({ id, label: id, icon: id, disabled });

it("skips disabled dock tools and keeps one tab stop as tools change", () => {
  const change = vi.fn();
  const host = mountHost(<div />).querySelector("div")!;
  const root = trackedRoot(host);
  const render = (...tools: ReturnType<typeof tool>[]) => {
    act(() =>
      root.render(
        <CanvasDock
          tools={tools}
          defaultValue="x"
          onValueChange={change}
          data-preview-state="hover"
        />
      )
    );
    return Array.from(host.querySelectorAll("button"));
  };
  const [x, a, y, b, z] = render(
    tool("x", true),
    tool("a"),
    tool("y", true),
    tool("b"),
    tool("z", true)
  );
  expect([x, a, y, b, z].map((button) => button.tabIndex)).toEqual([-1, 0, -1, -1, -1]);
  expect(x.dataset.previewState).toBeUndefined();
  expect(x.getAttribute("aria-pressed")).toBe("false");
  expect(x.disabled).toBe(true);
  act(() => x.click());
  expect(change).not.toHaveBeenCalled();
  for (const [from, command, to] of [
    [a, "ArrowLeft", b],
    [b, "ArrowRight", a],
    [a, "End", b],
    [b, "Home", a],
    [a, "ArrowRight", b],
  ] as const) {
    key(from, command);
    expect(document.activeElement).toBe(to);
    expect(to.tabIndex).toBe(0);
    expect(to.getAttribute("aria-pressed")).toBe("true");
    expect(change).toHaveBeenLastCalledWith(to.title);
  }
  expect(render(tool("b"), tool("a")).map((button) => button.tabIndex)).toEqual([0, -1]);
  expect(render(tool("b", true), tool("a")).map((button) => button.tabIndex)).toEqual([-1, 0]);
  expect(render(tool("a"))[0].tabIndex).toBe(0);
  change.mockClear();
  for (const tools of [[tool("a", true)], []]) {
    expect(render(...tools).every((button) => button.tabIndex === -1)).toBe(true);
    const toolbar = host.querySelector('[role="toolbar"]')!;
    for (const command of ["Home", "End", "ArrowLeft", "ArrowRight", "Escape"])
      key(toolbar, command);
  }
  expect(change).not.toHaveBeenCalled();
});

it("pairs preview styles with real states on disclosures, toolbar buttons, menu and checkbox", () => {
  const host = mountHost(
    <>
      <ThinkingStatus data-preview-state="focus">Draft</ThinkingStatus>
      <TaskProgress
        data-preview-state="focus"
        steps={[{ id: "1", title: "Build", details: "Files", status: "running" }]}
      />
      <CanvasDock data-preview-state="focus" tools={[tool("a")]} />
      <RailRecentMenu data-preview-state="focus" onAction={vi.fn()} />
      <Checkbox data-preview-state="focus">Apple</Checkbox>
    </>
  );
  const controls = host.querySelectorAll<HTMLElement>("summary, button, input");
  expect(controls).toHaveLength(6);
  for (const control of controls) {
    expect(control.dataset.previewState).toBe("focus");
    const peer = control.tagName === "INPUT";
    const classes = Array.from((peer ? control.nextElementSibling! : control).classList);
    for (const state of ["hover", "active", "focus"]) {
      const real = state === "focus" ? "focus-visible" : state;
      const utilities = (prefix: string) =>
        classes
          .filter(
            (cls) =>
              cls.startsWith(prefix) ||
              cls.startsWith((peer ? "peer-enabled:" : "enabled:") + prefix)
          )
          .map((cls) => cls.slice(cls.lastIndexOf(":") + 1))
          .sort();
      const preview = utilities((peer ? "peer-" : "") + "data-[preview-state=" + state + "]:");
      // The checkbox keeps its neutral border on hover and shrinks only while pressed.
      if (peer && state === "hover") expect(preview).toHaveLength(0);
      else expect(preview.length).toBeGreaterThan(0);
      expect(preview).toEqual(utilities((peer ? "peer-" : "") + real + ":"));
    }
  }
  const indicator = host.querySelector("input + span")!;
  expect(indicator.classList).toContain("border-outline-border");
  expect(indicator.classList).toContain("peer-enabled:peer-active:scale-95");
  expect(indicator.classList).toContain("peer-checked:bg-(--od-brand)");
  expect(indicator.classList).toContain("peer-checked:text-(--od-on-brand)");
});
