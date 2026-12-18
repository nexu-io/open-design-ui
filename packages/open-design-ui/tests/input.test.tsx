import { act, createRef } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { Input, inputHeights, type InputSize } from "../src/input.js";
import { cleanupMounted, mountHost, trackedRoot } from "./mountHost.js";

afterEach(cleanupMounted);

function typeText(input: HTMLInputElement, value: string) {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    input.dispatchEvent(new InputEvent("input", { bubbles: true }));
  });
}

it("forwards the native input ref and attributes independently of the decorated wrapper", () => {
  const ref = createRef<HTMLInputElement>();
  const host = mountHost(
    <form>
      <Input
        ref={ref}
        id="phone"
        name="phone"
        type="tel"
        required
        defaultValue="1234"
        className="field"
        inputClassName="editor"
        addonBefore={<b>+86</b>}
        prefix={<span>Tel</span>}
        suffix="ext."
        addonAfter={<button type="submit">Search</button>}
      />
    </form>,
  );
  const wrapper = host.querySelector<HTMLElement>('[data-slot="input"]')!;
  expect(wrapper.dataset.oduiComponent).toBe("input");
  expect(wrapper.dataset.size).toBe("default");
  expect(wrapper.classList).toContain("field");
  const field = ref.current!;
  expect(field).toBe(host.querySelector("input#phone.editor"));
  expect(field.required).toBe(true);
  expect(field.type).toBe("tel");
  act(() => field.focus());
  expect(document.activeElement).toBe(field);
  expect([...wrapper.children].map((node) => node.textContent)).toEqual(["+86", "Tel", "", "ext.", "Search"]);
  expect(new FormData(field.form!).get("phone")).toBe("1234");
});

it("shares the four field heights and resolves preview focus and theme colors at the field", () => {
  expect(inputHeights).toEqual({ mini: 24, small: 28, default: 32, large: 38 });
  const sizes = Object.keys(inputHeights) as InputSize[];
  const host = mountHost(
    <div data-theme="dark">
      {sizes.map((size) => <Input key={size} size={size} data-preview-state="focus" />)}
    </div>,
  );
  const fields = host.querySelectorAll<HTMLElement>('[data-slot="input"]');
  expect(fields).toHaveLength(4);
  fields.forEach((field, index) => {
    expect(field.dataset.size).toBe(sizes[index]);
    expect(field.classList).toContain(["h-ctl-sm", "h-ctl", "h-ctl-lg", "h-[38px]"][index]);
    expect(field.classList).toContain("text-(color:--od-strong)");
    expect(field.classList).toContain("border-(color:--od-outline-border)");
    expect(field.classList).toContain("focus-within:ring-1");
    expect(field.classList).toContain("data-[preview-state=focus]:ring-1");
    expect(field.dataset.previewState).toBe("focus");
    const editor = field.querySelector("input")!;
    expect(editor.classList).toContain("h-[inherit]");
    expect(editor.dataset.previewState).toBe("focus");
  });
});

it("ellipsizes long values outside editing without shortening the submitted text", async () => {
  const value = "一段超出输入框宽度的文字".repeat(10);
  const onBlur = vi.fn();
  const host = mountHost(
    <form>
      <Input name="title" showCount suffix="标题" onBlur={onBlur} />
    </form>,
  );
  const field = host.querySelector("input")!;
  act(() => field.focus());
  typeText(field, value);
  field.setSelectionRange(value.length, value.length);
  act(() => field.blur());
  field.scrollLeft = 120; // Firefox can scroll to the caret after the blur event.
  await new Promise(requestAnimationFrame);
  expect(onBlur).toHaveBeenCalledTimes(1);
  expect(field.scrollLeft).toBe(0);
  expect(field.selectionStart).toBe(value.length);
  expect(field.classList).toContain("text-ellipsis");
  expect(field.classList).toContain("focus:text-clip");
  expect(field.classList).toContain("data-[preview-state=focus]:text-clip");
  expect(field.value).toBe(value);
  expect(new FormData(field.form!).get("title")).toBe(value);
  expect(host.querySelector('[data-slot="input-count"]')?.textContent).toBe(String(value.length));
});

it("preserves the editing position when refocused before the next frame", async () => {
  const field = mountHost(<Input defaultValue={"a".repeat(100)} />).querySelector("input")!;
  act(() => {
    field.focus();
    field.blur();
    field.focus();
  });
  field.scrollLeft = 120;
  await new Promise(requestAnimationFrame);
  expect(field.scrollLeft).toBe(120);
});

it("distinguishes warning, invalid and disabled states", () => {
  const host = mountHost(
    <>
      <Input status="warning" />
      <Input status="error" />
      <Input aria-invalid="true" />
      <Input disabled data-preview-state="focus" />
    </>,
  );
  const [warning, error, invalid, disabled] = host.querySelectorAll<HTMLElement>('[data-slot="input"]');
  expect(warning.classList).toContain("border-(color:--od-input-warning-border)");
  expect(warning.classList).toContain("ring-(color:--od-input-warning-border)");
  expect(warning.querySelector("input")?.getAttribute("aria-invalid")).not.toBe("true");
  for (const field of [error, invalid]) {
    expect(field.dataset.status).toBe("error");
    expect(field.classList).toContain("border-(color:--od-error)");
    expect(field.querySelector("input")?.getAttribute("aria-invalid")).toBe("true");
  }
  expect(disabled.querySelector("input")?.disabled).toBe(true);
  expect(disabled.dataset.previewState).toBeUndefined();
});

it("counts uncontrolled edits, preserves descriptions and follows native form resets", async () => {
  const change = vi.fn();
  const update = vi.fn();
  const host = mountHost(
    <form>
      <p id="help">Public name</p>
      <Input defaultValue="A" showCount maxLength={5} aria-describedby="help" onChange={change} onValueChange={update} />
    </form>,
  );
  const field = host.querySelector("input")!;
  const count = host.querySelector('[data-slot="input-count"]')!;
  expect(count.textContent).toBe("1/5");
  expect(field.maxLength).toBe(5);
  expect(field.getAttribute("aria-describedby")?.split(" ")).toEqual(["help", count.id]);
  typeText(field, "小明");
  expect(change).toHaveBeenCalledTimes(1);
  expect(update).toHaveBeenCalledExactlyOnceWith("小明");
  expect(count.textContent).toBe("2/5");
  await act(async () => {
    field.form!.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(field.value).toBe("A");
  expect(count.textContent).toBe("1/5");
});

it("marks soft overflow and removes the error when the value falls within the limit", () => {
  const host = mountHost(<Input showCount maxLength={3} allowOverflow status="warning" />);
  const field = host.querySelector("input")!;
  const count = host.querySelector('[data-slot="input-count"]')!;
  expect(field.hasAttribute("maxlength")).toBe(false);
  typeText(field, "more");
  expect(count.textContent).toBe("4/3");
  expect(field.getAttribute("aria-invalid")).toBe("true");
  expect(field.parentElement?.classList).toContain("border-(color:--od-error)");
  typeText(field, "ok");
  expect(count.textContent).toBe("2/3");
  expect(field.getAttribute("aria-invalid")).not.toBe("true");
  expect(field.parentElement?.dataset.status).toBe("warning");
  expect(field.parentElement?.classList).toContain("border-(color:--od-input-warning-border)");
});

it("keeps a controlled input and counter in sync with the owner's value", () => {
  const host = document.createElement("div");
  const root = trackedRoot(host);
  const update = vi.fn();
  const render = (value: string) => act(() => root.render(<Input showCount value={value} onValueChange={update} />));
  render("A");
  const field = host.querySelector("input")!;
  typeText(field, "Alex");
  expect(update).toHaveBeenCalledExactlyOnceWith("Alex");
  expect(field.value).toBe("A");
  expect(host.textContent).toBe("1");
  render("Alex");
  expect(field.value).toBe("Alex");
  expect(host.textContent).toBe("4");
});
