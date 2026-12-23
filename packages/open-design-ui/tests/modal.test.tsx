import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act } from "react";
import { compile } from "tailwindcss";
import { afterEach, expect, it, vi } from "vitest";
import { Button } from "../src/button.js";
import { Modal } from "../src/modal.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(cleanupMounted);

const trigger = <button type="button">打开对话框</button>;
const labels = { cancel: "取消", confirm: "确定", close: "关闭" };

function dialogButton(name: string) {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button');
  const button = [...buttons].find((el) => (el.getAttribute("aria-label") ?? el.textContent) === name);
  if (!button) throw new Error(`No dialog button named ${name}`);
  return button;
}

it("opens a labelled, described dialog in a portal from a single trigger", async () => {
  const host = mountHost(
    <Modal title="Title" trigger={trigger}>
      Content of the modal
    </Modal>,
  );
  const button = host.querySelector("button")!;
  expect(host.querySelectorAll("button")).toHaveLength(1);
  expect(button.closest('[data-odui-component="modal"]')).not.toBeNull();
  expect(button.getAttribute("data-slot")).toBe("modal-trigger");
  expect(button.getAttribute("aria-haspopup")).toBe("dialog");
  expect(document.querySelector('[role="dialog"]')).toBeNull();

  await act(async () => button.click());
  const dialog = document.querySelector('[role="dialog"]')!;
  expect(host.contains(dialog)).toBe(false);
  expect(button.getAttribute("aria-expanded")).toBe("true");
  expect(button.getAttribute("aria-controls")).toBe(dialog.id);
  expect(document.getElementById(dialog.getAttribute("aria-labelledby")!)?.textContent).toBe("Title");
  expect(document.getElementById(dialog.getAttribute("aria-describedby")!)?.textContent).toBe("Content of the modal");
});

it.each(["确定", "取消", "关闭", "Escape", "backdrop"])("closes once via %s and reports the correct action", async (action) => {
  const onCancel = vi.fn();
  const onConfirm = vi.fn();
  const onOpenChange = vi.fn();
  const host = mountHost(
    <Modal
      title="Title"
      trigger={trigger}
      labels={labels}
      onCancel={onCancel}
      onConfirm={onConfirm}
      onOpenChange={onOpenChange}
    >
      Content of the modal
    </Modal>,
  );
  const button = host.querySelector("button")!;
  await act(async () => button.click());
  const dialog = document.querySelector('[role="dialog"]')!;
  await act(async () => {
    if (action === "Escape") {
      dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    } else if (action === "backdrop") {
      document.querySelector<HTMLElement>('[data-slot="modal-backdrop"]')!.click();
    } else {
      dialogButton(action).click();
    }
  });

  expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true, false]);
  expect(onConfirm).toHaveBeenCalledTimes(action === "确定" ? 1 : 0);
  expect(onCancel).toHaveBeenCalledTimes(action === "确定" ? 0 : 1);
  expect(button.getAttribute("aria-expanded")).toBe("false");
});

it("lets a controlled parent keep the dialog open after a close request without a trigger", async () => {
  const onOpenChange = vi.fn();
  mountHost(
    <Modal open title="Title" labels={labels} onOpenChange={onOpenChange}>
      Content of the modal
    </Modal>,
  );
  await act(async () => dialogButton("取消").click());
  expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([false]);
  expect(document.querySelector('[role="dialog"]')).not.toBeNull();
});

it("preserves the local theme and custom action labels when initially open", () => {
  const host = mountHost(
    <section data-theme="dark">
      <Modal
        defaultOpen
        title="Publish"
        trigger={<Button>Open</Button>}
        labels={{ cancel: "Back", confirm: "Publish", close: "Dismiss" }}
      >
        Publish these changes?
      </Modal>
    </section>,
  );
  expect(host.querySelectorAll("button")).toHaveLength(1);
  expect(document.querySelector('[role="dialog"]')?.closest('[data-theme="dark"]')).toBeTruthy();
  for (const name of ["Back", "Publish", "Dismiss"]) expect(dialogButton(name).disabled).toBe(false);
});

it("uses the modal surface, typography, pill actions and circular close button", () => {
  mountHost(<Modal defaultOpen title="Title">Content of the modal</Modal>);
  const panel = document.querySelector('[role="dialog"]')!;
  const title = document.getElementById(panel.getAttribute("aria-labelledby")!)!;
  const body = document.getElementById(panel.getAttribute("aria-describedby")!)!;
  expect([...panel.classList]).toEqual(
    expect.arrayContaining(["w-[420px]", "max-w-[calc(100%-32px)]", "p-4", "rounded-(--r4)"]),
  );
  expect(title.classList).toContain("font-medium");
  expect(body.classList).toContain("text-step-13");
  expect(dialogButton("取消").classList).toContain("rounded-full");
  expect(dialogButton("确定").classList).toContain("rounded-full");
  expect(dialogButton("确定").classList).toContain("hf-od-primary");
  expect(dialogButton("关闭").classList).toContain("rounded-full");
});

it("supports size presets, custom/null footer, confirmVariant, and confirmLoading", () => {
  mountHost(
    <Modal
      defaultOpen
      size="lg"
      confirmVariant="danger"
      confirmLoading
      title="Delete workspace"
    >
      This cannot be undone.
    </Modal>,
  );
  const panel = document.querySelector('[role="dialog"]')!;
  expect(panel.getAttribute("data-size")).toBe("lg");
  expect(panel.classList).toContain("w-[560px]");
  const confirmBtn = dialogButton("确定");
  expect(confirmBtn.classList).toContain("bg-danger");
  expect(confirmBtn.disabled).toBe(true);
  expect(confirmBtn.getAttribute("aria-busy")).toBe("true");
  expect(dialogButton("取消").disabled).toBe(true);
  cleanupMounted();

  mountHost(
    <Modal defaultOpen size="sm" footer={null} title="Notice">
      Read-only notice
    </Modal>,
  );
  expect(document.querySelector('[role="dialog"]')!.classList).toContain("w-[360px]");
  expect(document.querySelector('[data-slot="modal-footer"]')).toBeNull();
  cleanupMounted();

  mountHost(
    <Modal
      defaultOpen
      title="Custom footer"
      footer={<Button type="button" variant="secondary">知道了</Button>}
    >
      Custom actions
    </Modal>,
  );
  expect(document.querySelector('[data-slot="modal-footer"]')?.textContent).toBe("知道了");
});

it("supports synchronous false and async Promise confirmation interception", async () => {
  const syncReject = vi.fn(() => false);
  const onOpenChangeSync = vi.fn();
  mountHost(
    <Modal defaultOpen title="Validate" onConfirm={syncReject} onOpenChange={onOpenChangeSync}>
      Check fields
    </Modal>,
  );
  await act(async () => dialogButton("确定").click());
  expect(syncReject).toHaveBeenCalledTimes(1);
  expect(onOpenChangeSync).not.toHaveBeenCalled();
  expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  cleanupMounted();

  let resolvePromise!: (value: boolean | void) => void;
  const asyncConfirm = vi.fn(
    () =>
      new Promise<boolean | void>((resolve) => {
        resolvePromise = resolve;
      }),
  );
  const onOpenChangeAsync = vi.fn();
  mountHost(
    <Modal defaultOpen title="Publish" onConfirm={asyncConfirm} onOpenChange={onOpenChangeAsync}>
      Publishing...
    </Modal>,
  );

  await act(async () => {
    dialogButton("确定").click();
  });
  expect(asyncConfirm).toHaveBeenCalledTimes(1);
  expect(dialogButton("确定").getAttribute("aria-busy")).toBe("true");
  expect(document.querySelector('[role="dialog"]')).not.toBeNull();

  // Resolving false keeps modal open and clears loading
  await act(async () => {
    resolvePromise(false);
    await Promise.resolve();
  });
  expect(dialogButton("确定").getAttribute("aria-busy")).toBeNull();
  expect(onOpenChangeAsync).not.toHaveBeenCalled();
  expect(document.querySelector('[role="dialog"]')).not.toBeNull();

  // Resolving void closes the modal
  await act(async () => {
    dialogButton("确定").click();
  });
  await act(async () => {
    resolvePromise(undefined);
    await Promise.resolve();
  });
  expect(onOpenChangeAsync).toHaveBeenCalledWith(false);
});

it("pairs button interactions with their preview states", () => {
  mountHost(<Modal defaultOpen title="Title">Content of the modal</Modal>);
  const dialog = document.querySelector('[role="dialog"]')!;
  const buttons = dialog.querySelectorAll("button");
  expect(buttons).toHaveLength(3);
  for (const button of buttons) {
    const classes = [...button.classList];
    for (const state of ["hover", "active", "focus"] as const) {
      const real = state === "focus" ? "focus-visible" : state;
      const preview = `data-[preview-state=${state}]:`;
      const expected = classes
        .filter((cls) => cls.startsWith(`${real}:`) || cls.startsWith(`enabled:${real}:`))
        .map((cls) => cls.split(`${real}:`)[1]);
      const actual = classes.filter((cls) => cls.startsWith(preview)).map((cls) => cls.slice(preview.length));
      expect(expected.length, state).toBeGreaterThan(0);
      expect(actual.sort()).toEqual(expected.sort());
    }
  }
});

it("resolves the emitted modal classes in the library stylesheet", async () => {
  mountHost(<Modal defaultOpen title="Title">Content of the modal</Modal>);
  const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src");
  const tailwind = path.dirname(createRequire(import.meta.url).resolve("tailwindcss/package.json"));
  const compiled = await compile(readFileSync(path.join(src, "styles.css"), "utf8"), {
    base: src,
    async loadStylesheet(id, base) {
      const file = id.startsWith("tailwindcss/")
        ? path.join(tailwind, id.slice("tailwindcss/".length))
        : path.resolve(base, id);
      return { path: file, base: path.dirname(file), content: readFileSync(file, "utf8") };
    },
  });
  const emitted = new Set([...document.body.querySelectorAll("[class]")].flatMap((el) => [...el.classList]));
  expect(emitted.size).toBeGreaterThan(0);
  const css = compiled.build([...emitted]) + readFileSync(path.join(src, "theme.css"), "utf8");
  expect([...emitted].filter((cls) => !css.includes(CSS.escape(cls)))).toEqual([]);
});
