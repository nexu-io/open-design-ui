import { act, createRef, useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { Form, FormItem } from "../src/form.js";
import { Input } from "../src/input.js";
import { InputNumber } from "../src/input-number.js";
import { Mentions } from "../src/mentions.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(cleanupMounted);

function submit(host: HTMLElement) {
  const event = new Event("submit", { bubbles: true, cancelable: true });
  act(() => { host.querySelector("form")!.dispatchEvent(event); });
  expect(event.defaultPrevented).toBe(true);
}

function type(input: HTMLInputElement, value: string) {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

it("connects labels, descriptions and validation feedback and focuses the first invalid control", () => {
  const onSubmit = vi.fn();
  const host = mountHost(
    <Form onFormSubmit={onSubmit}>
      <FormItem label="Username" name="user" description="Public name" required errorMessage="Enter a name">
        <Input pattern=".*\S.*" />
      </FormItem>
      <FormItem label="Password" name="password" required errorMessage="Enter a password">
        <Input type="password" />
      </FormItem>
    </Form>,
  );
  const [user, password] = host.querySelectorAll("input");
  const label = host.querySelector("label")!;
  expect(label.htmlFor).toBe(user.id);
  expect(user.name).toBe("user");
  expect(user.required).toBe(true);
  expect(label.querySelector('[aria-hidden="true"]')?.textContent).toBe("*");
  expect(host.querySelector('[data-slot="form-error"]')).toBeNull();
  submit(host);
  expect(onSubmit).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(user);
  expect(user.getAttribute("aria-invalid")).toBe("true");
  const ids = user.getAttribute("aria-describedby")!.split(" ");
  expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual(
    expect.arrayContaining(["Public name", "Enter a name"]),
  );
  type(user, "   ");
  submit(host);
  expect(document.activeElement).toBe(user);
  type(user, "Ada");
  submit(host);
  expect(document.activeElement).toBe(password);
  type(password, "secret");
  submit(host);
  expect(onSubmit).toHaveBeenCalledTimes(1);
  expect(onSubmit.mock.calls[0][0]).toEqual({ user: "Ada", password: "secret" });
});

it("propagates size and required to text, numeric and mention controls while allowing overrides", () => {
  const ref = createRef<HTMLFormElement>();
  const itemRef = createRef<HTMLDivElement>();
  const onSubmit = vi.fn();
  const host = mountHost(
    <Form ref={ref} layout="horizontal" labelWidth={96} size="mini" onFormSubmit={onSubmit}>
      <FormItem label="Username" ref={itemRef} name="user" required>
        <Input defaultValue="Ada" />
      </FormItem>
      <FormItem label="Age" name="age" required>
        <InputNumber defaultValue={25} />
      </FormItem>
      <FormItem label="Member" name="member" required>
        <Mentions options={["Ada"]} defaultValue="@Ada" />
      </FormItem>
      <FormItem label="Note" name="note" required>
        <Input size="large" required={false} />
      </FormItem>
    </Form>,
  );
  expect(ref.current).toBe(host.querySelector('[data-odui-component="form"]'));
  expect(ref.current?.style.getPropertyValue("--od-form-label-width")).toBe("96px");
  expect(ref.current?.style.getPropertyValue("--od-form-height")).toBe("24px");
  expect(itemRef.current?.classList).toContain("sm:grid-cols-subgrid");
  for (const slot of ["input", "input-number", "mentions"]) {
    const control = host.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!;
    expect(control.dataset.size).toBe("mini");
    expect(control.querySelector("input")?.required).toBe(true);
  }
  const overrides = host.querySelectorAll<HTMLElement>('[data-slot="input"]')[1];
  expect(overrides.dataset.size).toBe("large");
  expect(overrides.querySelector("input")?.required).toBe(false);
  submit(host);
  expect(onSubmit.mock.calls[0][0]).toEqual({ user: "Ada", age: 25, member: "@Ada", note: "" });
});

it("clears stale validation on reset and submits the restored text and number", async () => {
  const submitValues = vi.fn();
  const item = createRef<HTMLDivElement>();
  const host = mountHost(
    <Form onFormSubmit={submitValues}>
      <FormItem ref={item} label="User" name="user" required errorMessage="Enter a name">
        <Input defaultValue="Ada" />
      </FormItem>
      <FormItem label="Age" name="age" required errorMessage="Enter an age">
        <InputNumber defaultValue={25} />
      </FormItem>
      <button type="reset">Reset</button>
    </Form>,
  );
  const button = host.querySelector<HTMLButtonElement>('button[type="reset"]')!;
  const user = host.querySelector<HTMLInputElement>('[name="user"]')!;
  act(() => { user.focus(); });
  type(user, "");
  act(() => { user.blur(); });
  type(host.querySelector<HTMLInputElement>('[data-slot="input-number-group"] input')!, "");
  submit(host);
  expect(submitValues).not.toHaveBeenCalled();
  expect(item.current?.hasAttribute("data-dirty")).toBe(true);
  expect(item.current?.hasAttribute("data-touched")).toBe(true);
  expect(host.querySelectorAll('[data-slot="form-error"]')).toHaveLength(2);

  await act(async () => {
    button.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(button.isConnected).toBe(true);
  expect(item.current).toBe(host.querySelector('[data-slot="form-item"]'));
  expect(host.querySelector('[aria-invalid="true"], [data-invalid], [data-dirty], [data-touched]')).toBeNull();
  expect(host.querySelector('[data-slot="form-error"]')).toBeNull();
  submit(host);
  expect(submitValues.mock.calls[0][0]).toEqual({ user: "Ada", age: 25 });
});

it("retains validation on canceled reset and leaves external errors to the caller", async () => {
  const preventReset = vi.fn().mockImplementationOnce((event) => event.preventDefault());
  const host = mountHost(
    <Form onReset={preventReset}>
      <FormItem name="user" required errorMessage="Enter a name"><Input /></FormItem>
      <FormItem name="external" error="Try again"><Input /></FormItem>
      <FormItem><button type="button">Help</button></FormItem>
    </Form>,
  );
  const form = host.querySelector("form")!;
  const user = host.querySelector<HTMLInputElement>('[name="user"]')!;
  const external = host.querySelector<HTMLInputElement>('[name="external"]')!;
  const help = host.querySelector("button")!;
  submit(host);
  await act(async () => {
    form.dispatchEvent(new Event("reset", { bubbles: true, cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(user.isConnected).toBe(true);
  expect(user.value).toBe("");
  expect(user.getAttribute("aria-invalid")).toBe("true");
  expect(host.textContent).toContain("Enter a name");
  await act(async () => {
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(preventReset).toHaveBeenCalledTimes(2);
  expect(host.textContent).not.toContain("Enter a name");
  expect(host.textContent).toContain("Try again");
  expect(external.isConnected).toBe(true);
  expect(external.getAttribute("aria-invalid")).toBe("true");
  expect(help.isConnected).toBe(true);
});

it("presents controlled errors and submits updated values after correction", () => {
  const submitted = vi.fn();
  function Example() {
    const [value, setValue] = useState("taken");
    return (
      <Form<{ user: string }> onFormSubmit={({ user }) => submitted(user)}>
        <FormItem name="user" label="User" error={value === "taken" && "Already in use"}>
          <Input value={value} onValueChange={setValue} />
        </FormItem>
      </Form>
    );
  }
  const host = mountHost(<Example />);
  const user = host.querySelector("input")!;
  expect(user.getAttribute("aria-invalid")).toBe("true");
  expect(document.getElementById(user.getAttribute("aria-describedby")!)?.textContent).toBe("Already in use");
  submit(host);
  expect(submitted).not.toHaveBeenCalled();
  type(user, "available");
  expect(user.getAttribute("aria-invalid")).not.toBe("true");
  submit(host);
  expect(submitted).toHaveBeenCalledWith("available");
});

it("preserves all edits when reset is canceled and restores defaults and counts on the next click", async () => {
  const host = mountHost(
    <Form>
      <Input name="user" defaultValue="A" showCount maxLength={12} />
      <InputNumber name="age" defaultValue={20} />
      <Mentions name="member" options={["Ada", "Mia"]} defaultValue="@Ada" />
      <button type="reset">Reset</button>
    </Form>,
  );
  const form = host.querySelector("form")!;
  const count = host.querySelector('[data-slot="input-count"]')!;
  type(host.querySelector<HTMLInputElement>('[data-slot="input"] input')!, "Alice");
  type(host.querySelector<HTMLInputElement>('[data-slot="input-number-group"] input')!, "25");
  type(host.querySelector<HTMLInputElement>('[data-slot="mentions"] input')!, "@Mia");

  // Happy DOM resets inputs before dispatch. Simulate a browser listener canceling after a microtask.
  form.addEventListener("reset", (event) => queueMicrotask(() => event.preventDefault()), { once: true });
  await act(async () => {
    form.dispatchEvent(new Event("reset", { bubbles: true, cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(Object.fromEntries(new FormData(form))).toEqual({ user: "Alice", age: "25", member: "@Mia" });
  expect(count.textContent).toBe("5/12");

  await act(async () => {
    form.querySelector<HTMLButtonElement>('button[type="reset"]')!.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(Object.fromEntries(new FormData(form))).toEqual({ user: "A", age: "20", member: "@Ada" });
  expect(count.textContent).toBe("1/12");
});

it("preserves custom validation, server errors and disabled-field exclusion", () => {
  const onSubmit = vi.fn();
  const host = mountHost(
    <Form onFormSubmit={onSubmit} errors={{ user: "Try another name" }}>
      <FormItem name="user" label="Username" validate={(value) => value === "admin" ? "Reserved" : null}>
        <Input defaultValue="Alice" />
      </FormItem>
      <FormItem name="disabled" label="Other" disabled required><Input /></FormItem>
    </Form>,
  );
  const [user, disabled] = host.querySelectorAll("input");
  expect(disabled.disabled).toBe(true);
  expect(host.textContent).toContain("Try another name");
  submit(host);
  expect(onSubmit).not.toHaveBeenCalled();
  type(user, "admin");
  submit(host);
  expect(host.textContent).toContain("Reserved");
  expect(onSubmit).not.toHaveBeenCalled();
  type(user, "Ada");
  submit(host);
  expect(onSubmit.mock.calls[0][0]).toEqual({ user: "Ada" });
});
