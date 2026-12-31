import { act } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { TimePicker, timePickerHeights } from "../src/time-picker.js";
import { cleanupMounted, mountHost as render } from "./mountHost.js";

afterEach(cleanupMounted);

async function click(el: Element | null) {
  expect(el).not.toBeNull();
  await act(async () => {
    (el as HTMLElement).click();
  });
}

async function keyDown(el: Element | null, key: string) {
  expect(el).not.toBeNull();
  await act(async () => {
    el!.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key }));
  });
}

describe("TimePicker", () => {
  it("renders input with 3 scrollable time columns, highlights selected cells, and commits on 确定", async () => {
    const changes: Array<string | null> = [];
    const host = render(
      <TimePicker defaultValue="16:05:17" defaultOpen onValueChange={(v) => changes.push(v)} />,
    );

    const root = host.querySelector('[data-odui-component="time-picker"]');
    expect(root?.getAttribute("data-slot")).toBe("time-picker");
    expect(root?.getAttribute("data-size")).toBe("large");
    expect(timePickerHeights).toEqual({ small: 28, default: 32, large: 38 });

    const input = host.querySelector<HTMLInputElement>('[data-slot="time-picker-input"]')!;
    expect(input.value).toBe("16:05:17");
    expect(input.getAttribute("aria-expanded")).toBe("true");

    const sheet = document.querySelector('[data-slot="time-picker-sheet"]')!;
    expect(sheet).not.toBeNull();

    const hourCol = sheet.querySelector('[data-time-unit="hour"]')!;
    const minuteCol = sheet.querySelector('[data-time-unit="minute"]')!;
    const secondCol = sheet.querySelector('[data-time-unit="second"]')!;
    expect(hourCol.querySelectorAll('[role="option"]')).toHaveLength(24);
    expect(minuteCol.querySelectorAll('[role="option"]')).toHaveLength(60);
    expect(secondCol.querySelectorAll('[role="option"]')).toHaveLength(60);

    expect(hourCol.querySelector('[aria-selected="true"]')?.textContent).toBe("16");
    expect(minuteCol.querySelector('[aria-selected="true"]')?.textContent).toBe("05");
    expect(secondCol.querySelector('[aria-selected="true"]')?.textContent).toBe("17");

    await click(hourCol.querySelectorAll('[role="option"]')[18]);
    await click(minuteCol.querySelectorAll('[role="option"]')[8]);
    await click(secondCol.querySelectorAll('[role="option"]')[20]);
    expect(input.value).toBe("18:08:20");
    expect(changes).toEqual([]);

    await click(sheet.querySelector('[data-slot="time-picker-confirm"]'));
    expect(changes).toEqual(["18:08:20"]);
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector('[data-slot="time-picker-sheet"]')).toBeNull();
  });

  it("sets current time immediately on 此刻 and supports clearing", async () => {
    const changes: Array<string | null> = [];
    const host = render(
      <TimePicker defaultOpen onValueChange={(v) => changes.push(v)} />,
    );

    const input = host.querySelector<HTMLInputElement>('[data-slot="time-picker-input"]')!;
    const nowBtn = document.querySelector('[data-slot="time-picker-now"]');
    expect(nowBtn?.textContent).toBe("此刻");
    await click(nowBtn);

    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatch(/^\d{2}:\d{2}:\d{2}$/);
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector('[data-slot="time-picker-sheet"]')).toBeNull();

    const clearBtn = host.querySelector('[data-slot="time-picker-clear"]');
    await click(clearBtn);
    expect(changes[1]).toBeNull();
    expect(input.value).toBe("");
  });

  it("reverts unconfirmed draft on Escape and commits typed time on Enter", async () => {
    const changes: Array<string | null> = [];
    const host = render(
      <TimePicker defaultValue="09:30:00" defaultOpen onValueChange={(v) => changes.push(v)} />,
    );

    const input = host.querySelector<HTMLInputElement>('[data-slot="time-picker-input"]')!;
    const hourCol = document.querySelector('[data-time-unit="hour"]')!;
    await click(hourCol.querySelectorAll('[role="option"]')[12]);
    expect(input.value).toBe("12:30:00");

    await keyDown(input, "Escape");
    expect(input.value).toBe("09:30:00");
    expect(changes).toEqual([]);
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector('[data-slot="time-picker-sheet"]')).toBeNull();

    // Open again via ArrowDown, type directly, commit with Enter
    await keyDown(input, "ArrowDown");
    expect(document.querySelector('[data-slot="time-picker-sheet"]')).not.toBeNull();
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    await act(async () => {
      setter?.call(input, "14:45:30");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await keyDown(input, "Enter");
    expect(changes).toEqual(["14:45:30"]);
    expect(input.value).toBe("14:45:30");
    expect(input.getAttribute("aria-expanded")).toBe("false");
  });

  it("supports showSeconds=false, step intervals, disabled state, and SSR", () => {
    const host = render(
      <TimePicker defaultValue="10:15" showSeconds={false} hourStep={2} minuteStep={15} defaultOpen />,
    );
    const sheet = document.querySelector('[data-slot="time-picker-sheet"]')!;
    expect(sheet.querySelector('[data-time-unit="second"]')).toBeNull();
    expect(sheet.querySelectorAll('[data-time-unit="hour"] [role="option"]')).toHaveLength(12);
    expect(sheet.querySelectorAll('[data-time-unit="minute"] [role="option"]')).toHaveLength(4);
    expect(host.querySelector<HTMLInputElement>('[data-slot="time-picker-input"]')?.value).toBe("10:15");

    const disabledHost = render(<TimePicker defaultValue="08:00:00" disabled defaultOpen />);
    expect(disabledHost.querySelector('[data-odui-component="time-picker"]')?.hasAttribute("data-disabled")).toBe(true);
    expect(disabledHost.querySelector<HTMLInputElement>('[data-slot="time-picker-input"]')?.disabled).toBe(true);

    const html = renderToString(<TimePicker defaultValue="16:05:17" />);
    expect(html).toContain('data-odui-component="time-picker"');
    expect(html).toContain('value="16:05:17"');
  });
});
