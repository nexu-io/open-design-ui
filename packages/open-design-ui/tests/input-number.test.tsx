import { act, createRef, useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { InputNumber } from "../src/input-number.js";
import { Form, FormItem } from "../src/form.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(cleanupMounted);

function typeValue(input: HTMLInputElement, text: string, caret = text.length) {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, text);
    input.setSelectionRange(caret, caret);
    input.dispatchEvent(new InputEvent("input", { bubbles: true }));
  });
}

function key(input: HTMLInputElement, key: string) {
  act(() => {
    input.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  });
}

it("forwards native attributes and the visible field ref, submitting only the numeric value", () => {
  const ref = createRef<HTMLInputElement>();
  const host = mountHost(
    <form>
      <label htmlFor="price">Price</label>
      <InputNumber
        id="price"
        ref={ref}
        name="price"
        defaultValue={1000}
        grouping="live"
        prefix={<b>¥</b>}
        suffix="元"
        required
      />
    </form>
  );
  const input = ref.current!;
  expect(input.id).toBe("price");
  expect(input.labels?.[0].textContent).toBe("Price");
  expect(input.value).toBe("1,000");
  expect(input.required).toBe(true);
  expect(host.querySelector('[data-odui-component="input-number"]')?.getAttribute("data-slot")).toBe(
    "input-number"
  );
  const form = host.querySelector("form")!;
  expect(new FormData(form).getAll("price")).toEqual(["1000"]);
  act(() => host.querySelector<HTMLButtonElement>('[aria-label="增加"]')!.click());
  expect(input.value).toBe("1,001");
  expect(new FormData(form).getAll("price")).toEqual(["1001"]);
});

it("uses the precision needed by the step and respects both keyboard bounds", () => {
  const change = vi.fn();
  const host = mountHost(
    <InputNumber
      aria-label="数量"
      defaultValue={1.11}
      step={0.01}
      precision={1}
      min={1.1}
      max={1.13}
      onValueChange={change}
    />
  );
  const input = host.querySelector<HTMLInputElement>('[aria-label="数量"]')!;
  key(input, "ArrowUp");
  expect(input.value).toBe("1.12");
  key(input, "Home");
  key(input, "ArrowDown");
  key(input, "End");
  key(input, "ArrowUp");
  expect(input.value).toBe("1.13");
  expect(change.mock.calls).toEqual([[1.12], [1.1], [1.13]]);
});

it("submits fractional values without an explicit step and still increments by one within bounds", () => {
  const submit = vi.fn();
  const host = mountHost(
    <Form onFormSubmit={submit}>
      <FormItem name="price" label="Price">
        <InputNumber precision={2} min={0} max={14} mode="buttons" />
      </FormItem>
    </Form>
  );
  const form = host.querySelector("form")!;
  const input = form.querySelector("input")!;
  const number = form.querySelector<HTMLInputElement>('input[type="number"]')!;
  typeValue(input, "12.5");
  expect(number.validity.stepMismatch).toBe(false);
  expect(form.checkValidity()).toBe(true);
  act(() => { form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
  expect(submit.mock.calls[0][0]).toEqual({ price: 12.5 });
  const plus = form.querySelector<HTMLButtonElement>('[aria-label="增加"]')!;
  act(() => plus.click());
  expect(input.value).toBe("13.5");
  act(() => plus.click());
  expect(input.value).toBe("14");
  key(input, "Home");
  key(input, "ArrowDown");
  expect(input.value).toBe("0");
});

it.each([1, 0.5])("preserves native validation for an explicit step of %s with fractional precision", (step) => {
  const host = mountHost(
    <form>
      <InputNumber name="amount" precision={2} step={step} min={0} max={10} />
    </form>
  );
  const form = host.querySelector("form")!;
  const input = form.querySelector("input")!;
  const number = form.querySelector<HTMLInputElement>('input[type="number"]')!;
  typeValue(input, "2.25");
  expect(number.validity.stepMismatch).toBe(true);
  expect(form.checkValidity()).toBe(false);
  typeValue(input, "2");
  key(input, "ArrowUp");
  expect(number.valueAsNumber).toBe(2 + step);
  expect(form.checkValidity()).toBe(true);
});

it("keeps controlled changes and clearing in sync with the parent", () => {
  function Counter() {
    const [value, setValue] = useState<number | null>(2);
    return (
      <>
        <InputNumber value={value} onValueChange={setValue} mode="buttons" />
        <output>{value ?? "empty"}</output>
        <button type="button" onClick={() => setValue(10)}>
          Reset
        </button>
      </>
    );
  }
  const host = mountHost(<Counter />);
  const [minus, plus, reset] = host.querySelectorAll("button");
  const input = host.querySelector("input")!;
  act(() => minus.click());
  expect(input.value).toBe("1");
  act(() => plus.click());
  expect(host.querySelector("output")?.textContent).toBe("2");
  act(() => reset.click());
  expect(input.value).toBe("10");
  typeValue(input, "");
  expect(host.querySelector("output")?.textContent).toBe("empty");
});

it("groups digits during typing without moving the caret past the next digit", () => {
  const change = vi.fn();
  const host = mountHost(<InputNumber grouping="live" precision={2} onValueChange={change} />);
  const input = host.querySelector("input")!;
  act(() => input.focus());
  typeValue(input, "-12345.6", 3);
  expect(input.value).toBe("-12,345.6");
  expect(input.selectionStart).toBe(4);
  expect(change).toHaveBeenLastCalledWith(-12345.6);
  typeValue(input, "-12,345.678");
  act(() => input.blur());
  expect(input.value).toBe("-12,345.68");
});

it("formats only on blur when requested", () => {
  const host = mountHost(<InputNumber grouping="blur" defaultValue={12000} precision={2} />);
  const input = host.querySelector("input")!;
  expect(input.value).toBe("12,000");
  act(() => input.focus());
  expect(input.value).toBe("12000");
  typeValue(input, "12345.67");
  expect(input.value).toBe("12345.67");
  act(() => input.blur());
  expect(input.value).toBe("12,345.67");
});

it("inherits required and size, and permits explicit overrides and validation states", () => {
  const host = mountHost(
    <Form size="large">
      <FormItem label="年龄" name="age" required>
        <InputNumber status="error" defaultValue={20} />
      </FormItem>
      <FormItem label="数量" required>
        <InputNumber size="mini" required={false} status="warning" />
      </FormItem>
    </Form>
  );
  const [first, second] = host.querySelectorAll('[data-slot="input-number-group"]');
  expect(first.classList).toContain("h-[38px]");
  expect(new FormData(host.querySelector("form")!).get("age")).toBe("20");
  expect(first.querySelector("input")?.getAttribute("aria-labelledby")).toBe(host.querySelector("label")?.id);
  expect(first.querySelector("input")?.required).toBe(true);
  expect(first.querySelector("input")?.getAttribute("aria-invalid")).toBe("true");
  expect(second.classList).toContain("h-ctl-sm");
  expect(second.classList).toContain("border-(color:--od-warning)");
  expect(second.querySelector("input")?.required).toBe(false);
});

it("associates the visible input with its form item's validation error", () => {
  const host = mountHost(
    <Form>
      <FormItem label="年龄" name="age" error="请输入正整数">
        <InputNumber defaultValue={-1} />
      </FormItem>
    </Form>
  );
  const input = host.querySelector<HTMLInputElement>('[data-slot="input-number-group"] input')!;
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(document.getElementById(input.getAttribute("aria-describedby")!)?.textContent).toBe("请输入正整数");
});

it("separates affixes from steppers and places a divider on either side in button mode", () => {
  const host = mountHost(
    <>
      <InputNumber suffix="%" separateControls data-preview-state="focus" />
      <InputNumber mode="buttons" prefix="¥" separateControls data-preview-state="hover" />
      <InputNumber size="small" />
    </>
  );
  const [percent, currency, plain] = host.querySelectorAll<HTMLElement>('[data-slot="input-number-group"]');
  const divider = '[data-slot="input-number-divider"]';
  expect(percent.querySelector(divider)?.previousElementSibling?.textContent).toBe("%");
  expect(percent.classList).toContain("h-ctl-lg");
  expect(percent.dataset.previewState).toBe("focus");
  expect(percent.classList).toContain("focus-within:ring-1");
  expect(percent.classList).toContain("data-[preview-state=focus]:ring-1");
  const [left, right] = currency.querySelectorAll(divider);
  expect(left.previousElementSibling?.getAttribute("aria-label")).toBe("减少");
  expect(left.nextElementSibling?.textContent).toBe("¥");
  expect(right.nextElementSibling?.getAttribute("aria-label")).toBe("增加");
  expect(right.previousElementSibling?.tagName).toBe("INPUT");
  expect(plain.querySelector(divider)).toBeNull();
  expect(plain.classList).toContain("h-ctl");
  for (const button of currency.querySelectorAll("button")) {
    expect(button.dataset.previewState).toBe("hover");
    expect(button.type).toBe("button");
    expect(button.classList).toContain("not-aria-disabled:hover:bg-(--od-hover)");
    expect(button.classList).toContain("data-[preview-state=hover]:bg-(--od-hover)");
    expect(button.classList).toContain("not-aria-disabled:active:bg-(--od-border)");
    expect(button.classList).toContain("data-[preview-state=active]:bg-(--od-border)");
  }
});

it("does not mutate disabled or read-only inputs", () => {
  const change = vi.fn();
  const host = mountHost(
    <>
      <InputNumber defaultValue={5} disabled separateControls onValueChange={change} />
      <InputNumber
        mode="buttons"
        defaultValue={5}
        disabled
        data-preview-state="active"
        onValueChange={change}
      />
      <InputNumber mode="buttons" defaultValue={5} readOnly onValueChange={change} />
    </>
  );
  const [disabled, buttons, readOnly] = host.querySelectorAll('[data-slot="input-number-group"]');
  expect(disabled.querySelector("input")?.disabled).toBe(true);
  expect(disabled.querySelector("button")).toBeNull();
  expect(disabled.querySelector('[data-slot="input-number-divider"]')).toBeNull();
  expect(buttons.querySelectorAll("button")).toHaveLength(2);
  expect(readOnly.querySelector("input")?.readOnly).toBe(true);
  for (const control of host.querySelectorAll("button")) {
    expect(control.getAttribute("aria-disabled")).toBe("true");
    expect(control.dataset.previewState).toBeUndefined();
    act(() => control.click());
  }
  expect(change).not.toHaveBeenCalled();
});

it("restores the initial value of an uncontrolled field on form reset", async () => {
  const host = mountHost(
    <form>
      <InputNumber defaultValue={5} name="qty" />
    </form>
  );
  const form = host.querySelector("form")!;
  typeValue(host.querySelector("input")!, "8");
  expect(new FormData(form).get("qty")).toBe("8");
  await act(async () => {
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(host.querySelector("input")?.value).toBe("5");
  expect(new FormData(form).get("qty")).toBe("5");
});

it("hides steppers and tightens padding when controls={false} while keeping keyboard editing", () => {
  const change = vi.fn();
  const host = mountHost(
    <InputNumber
      aria-label="X"
      size="mini"
      controls={false}
      separateControls
      defaultValue={12}
      onValueChange={change}
    />
  );
  const group = host.querySelector('[data-slot="input-number-group"]')!;
  expect(group.getAttribute("data-controls")).toBe("false");
  expect(group.classList).toContain("px-2");
  expect(group.classList).toContain("gap-1");
  expect(group.querySelector("button")).toBeNull();
  expect(group.querySelector('[data-slot="input-number-divider"]')).toBeNull();

  const input = host.querySelector<HTMLInputElement>('input[aria-label="X"]')!;
  key(input, "ArrowUp");
  expect(input.value).toBe("13");
  expect(change).toHaveBeenLastCalledWith(13);
});

it("respects an explicit locale instead of hardcoding zh-CN formatting", () => {
  const change = vi.fn();
  const host = mountHost(
    <InputNumber
      aria-label="Amount"
      locale="de-DE"
      grouping="live"
      precision={2}
      defaultValue={1234.5}
      onValueChange={change}
    />
  );
  const input = host.querySelector<HTMLInputElement>('input[aria-label="Amount"]')!;
  expect(input.value).toBe("1.234,5");
  act(() => input.focus());
  typeValue(input, "12345,6", 4);
  expect(input.value).toBe("12.345,6");
  expect(change).toHaveBeenLastCalledWith(12345.6);
});

it("forwards onValueCommitted on blur, keyboard step, and stepper click", () => {
  const committed = vi.fn();
  const host = mountHost(
    <InputNumber
      aria-label="Opacity"
      defaultValue={50}
      min={0}
      max={100}
      onValueCommitted={(value) => committed(value)}
    />
  );
  const input = host.querySelector<HTMLInputElement>('input[aria-label="Opacity"]')!;
  act(() => input.focus());
  typeValue(input, "75");
  expect(committed).not.toHaveBeenCalled();
  act(() => input.blur());
  expect(committed).toHaveBeenLastCalledWith(75);

  key(input, "ArrowUp");
  expect(committed).toHaveBeenLastCalledWith(76);

  act(() => host.querySelector<HTMLButtonElement>('[aria-label="增加"]')!.click());
  expect(committed).toHaveBeenLastCalledWith(77);
});

it("does not corrupt min2-grouping locales such as es-ES during live grouping", () => {
  const change = vi.fn();
  const host = mountHost(
    <InputNumber aria-label="Importe" locale="es-ES" grouping="live" precision={2} onValueChange={change} />
  );
  const input = host.querySelector<HTMLInputElement>('input[aria-label="Importe"]')!;
  act(() => input.focus());
  typeValue(input, "1234,5");
  expect(input.value).toBe("1.234,5");
  expect(change).toHaveBeenLastCalledWith(1234.5);

  typeValue(input, "12345,6");
  expect(input.value).toBe("12.345,6");
  expect(change).toHaveBeenLastCalledWith(12345.6);
});
