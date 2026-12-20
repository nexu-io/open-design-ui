import { act, createRef } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { Form, FormItem } from "../src/form.js";
import { Mentions } from "../src/mentions.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(cleanupMounted);

const options = ["Alex", "Alice", "Mia", "小明"];
const items = () => Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'));

async function edit(input: HTMLInputElement, text: string, caret = text.length) {
  await act(async () => {
    input.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, text);
    input.setSelectionRange(caret, caret);
    input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText" }));
  });
}

async function key(input: HTMLInputElement, key: string, isComposing = false) {
  await act(async () => {
    input.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, isComposing }));
  });
}

it("only suggests @ mentions and preserves the surrounding text and caret on keyboard selection", async () => {
  const change = vi.fn();
  const host = mountHost(<Mentions options={options} onValueChange={change} aria-label="Message" />);
  const input = host.querySelector("input")!;
  await edit(input, "dev@al");
  expect(input.getAttribute("aria-expanded")).toBe("false");
  await edit(input, "Hi @aLex again", 6);
  expect(items().map((item) => item.textContent)).toEqual(["@Alex", "@Alice"]);
  await key(input, "ArrowDown");
  await key(input, "Enter");
  expect(input.value).toBe("Hi @Alice again");
  expect(change).toHaveBeenLastCalledWith(input.value);
  expect(input.selectionStart).toBe("Hi @Alice ".length);
  expect(input.selectionEnd).toBe(input.selectionStart);
  expect(input.getAttribute("aria-expanded")).toBe("false");
});

it("supports Unicode names, preserves punctuation and avoids commits during IME composition", async () => {
  const host = mountHost(<Mentions options={options} aria-label="Message" />);
  const input = host.querySelector("input")!;
  await edit(input, "谢谢 @小，收到", 5);
  expect(items().map((item) => item.textContent)).toEqual(["@小明"]);
  await key(input, "Enter", true);
  expect(input.value).toBe("谢谢 @小，收到");
  await act(async () => items()[0].click());
  expect(input.value).toBe("谢谢 @小明，收到");
  expect(input.selectionStart).toBe("谢谢 @小明".length);
});

it("preserves text immediately following a newly inserted mention", async () => {
  const host = mountHost(<Mentions options={options} aria-label="Message" />);
  const input = host.querySelector("input")!;
  await edit(input, "请@Mi参加会议", 4);
  await key(input, "Enter");
  expect(input.value).toBe("请@Mia 参加会议");
  expect(input.selectionStart).toBe("请@Mia ".length);
});

it("keeps controlled text until the owner accepts it, and dismisses without clearing on Escape", async () => {
  const change = vi.fn();
  const host = mountHost(<Mentions options={options} aria-label="Message" value="@M" onValueChange={change} />);
  const input = host.querySelector("input")!;
  await act(async () => {
    input.focus();
    input.setSelectionRange(2, 2);
  });
  await key(input, "ArrowDown");
  expect(items()).toHaveLength(1);
  await key(input, "Escape");
  expect(input.getAttribute("aria-expanded")).toBe("false");
  await key(input, "Escape");
  expect(change).not.toHaveBeenCalled();
  await key(input, "ArrowDown");
  await act(async () => items()[0].click());
  expect(change).toHaveBeenCalledExactlyOnceWith("@Mia ");
  expect(input.value).toBe("@M");
});

it("renders a content-sized single member and custom options within the enclosing portal theme", async () => {
  const host = mountHost(
    <div data-theme="dark">
      <Mentions
        mode="single"
        options={options}
        defaultValue="@Alex"
        aria-label="Member"
        renderPrefix={(name) => <span>{name?.[0]}</span>}
        renderOption={(name) => <b>{name}</b>}
      />
    </div>,
  );
  const root = host.querySelector('[data-odui-component="mentions"]')!;
  const input = root.querySelector("input")!;
  expect(input.classList).toContain("field-sizing-content");
  expect(root.classList).toContain("gap-1");
  expect(root.textContent).toBe("A");
  await key(input, "ArrowDown");
  expect(items()).toHaveLength(options.length);
  for (const item of items()) expect(item.classList).toContain("h-(--od-option-height)");
  expect(items()[0].closest("[data-theme]")?.getAttribute("data-theme")).toBe("dark");
  await act(async () => items().find((item) => item.querySelector("b")?.textContent === "Mia")!.click());
  expect(input.value).toBe("@Mia");
  expect(root.textContent).toBe("M");
});

it("forwards input refs and honors form context, form reset, disabled and preview states", async () => {
  const ref = createRef<HTMLInputElement>();
  const host = mountHost(
    <Form size="small">
      <FormItem name="reviewer" label="Reviewer" required>
        <Mentions ref={ref} options={options} defaultValue="@Alex" data-preview-state="focus" />
      </FormItem>
      <Mentions options={options} size="large" aria-label="Other" name="other" disabled data-preview-state="focus" />
    </Form>,
  );
  const form = host.querySelector("form")!;
  const [field, disabled] = host.querySelectorAll<HTMLElement>('[data-slot="mentions"]');
  const input = ref.current!;
  expect(input).toBe(field.querySelector("input"));
  expect(input.required).toBe(true);
  expect(field.dataset.size).toBe("small");
  expect(field.dataset.previewState).toBe("focus");
  expect(field.classList).toContain("focus-within:ring-1");
  expect(field.classList).toContain("data-[preview-state=focus]:ring-1");
  expect(disabled.dataset.size).toBe("large");
  expect(disabled.dataset.previewState).toBeUndefined();
  expect(disabled.querySelector("input")?.disabled).toBe(true);
  await edit(input, "@Mia");
  expect(new FormData(form).getAll("reviewer")).toEqual(["@Mia"]);
  expect(new FormData(form).has("other")).toBe(false);
  await act(async () => {
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(input.value).toBe("@Alex");
});

it.each(["inline", "single"] as const)("respects maxLength when inserting a %s suggestion", async (mode) => {
  const host = mountHost(<Mentions options={["Alex", "Al"]} mode={mode} maxLength={3} />);
  const input = host.querySelector("input")!;
  await edit(input, "@A");
  expect(items().map((option) => option.textContent)).toEqual(["@Al"]);
  await key(input, "Enter");
  expect(input.value).toBe("@Al");
});

it("validates the visible mention's pattern before form submission", async () => {
  const onSubmit = vi.fn();
  const host = mountHost(
    <Form onFormSubmit={onSubmit}>
      <FormItem name="user" label="User" errorMessage="Start with @">
        <Mentions options={options} pattern="@.+" defaultValue="Ada" />
      </FormItem>
    </Form>,
  );
  const form = host.querySelector("form")!;
  const submit = () => act(() => { form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
  submit();
  expect(onSubmit).not.toHaveBeenCalled();
  expect(host.textContent).toContain("Start with @");
  await edit(host.querySelector("input")!, "@Mia");
  submit();
  expect(onSubmit.mock.calls[0][0]).toEqual({ user: "@Mia" });
});
