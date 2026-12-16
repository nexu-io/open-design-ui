import { act } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { DatePicker } from "../src/date-picker.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(cleanupMounted);

async function flushAnimations() {
  await act(async () => {
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => setTimeout(resolve, 0));
    });
  });
}

function click(scope: ParentNode, label: string) {
  const button = scope.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
  expect(button, `Expected button with aria-label="${label}"`).not.toBeNull();
  act(() => button.click());
}

it("moves the calendar by year and month in a floating popover without committing a selection", async () => {
  const change = vi.fn();
  const host = mountHost(<DatePicker defaultOpen onValueChange={change} />);
  const sheet = document.querySelector('[data-slot="date-picker-sheet"]')!;
  expect(sheet).not.toBeNull();
  const title = sheet.querySelector("strong")!;
  const initial = title.textContent;
  click(sheet, "下一年");
  expect(title.textContent).not.toBe(initial);
  click(sheet, "上一年");
  expect(title.textContent).toBe(initial);
  click(sheet, "下个月");
  expect(title.textContent).not.toBe(initial);
  click(sheet, "上个月");
  expect(title.textContent).toBe(initial);
  expect(change).not.toHaveBeenCalled();

  const today = sheet.querySelector('[aria-current="date"]')!.getAttribute("aria-label")!;
  click(sheet, today);
  expect(change).toHaveBeenLastCalledWith(today, null);
  const trigger = host.querySelector<HTMLButtonElement>('[data-slot="date-picker-trigger"]')!;
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  await flushAnimations();
  expect(document.querySelector('[data-slot="date-picker-sheet"]')).toBeNull();

  click(host, "清空日期");
  expect(change).toHaveBeenLastCalledWith(null, null);
});

it("orders reverse range selections and marks the two edges", () => {
  const change = vi.fn();
  mountHost(<DatePicker range defaultOpen onValueChange={change} />);
  const sheet = document.querySelector('[data-slot="date-picker-sheet"]')!;
  const days = [...sheet.querySelectorAll('[data-other="false"]')].map(
    (day) => day.getAttribute("aria-label")!
  );
  click(sheet, days[10]!);
  click(sheet, days[1]!);
  expect(change).toHaveBeenLastCalledWith(days[1], days[10]);

  // Reopen to verify marked range edges and between cells.
  const trigger = document.querySelector<HTMLButtonElement>('[data-slot="date-picker-trigger"]')!;
  act(() => trigger.click());
  const reopened = document.querySelector('[data-slot="date-picker-sheet"]')!;
  expect(reopened.querySelectorAll('[data-between="true"]')).toHaveLength(8);
  for (const [edge, index] of [
    ["start", 1],
    ["end", 10],
  ] as const) {
    expect(
      reopened.querySelector(`[data-range-edge="${edge}"] button`)?.getAttribute("aria-label")
    ).toBe(days[index]);
  }
});

it("supports controlled value, disabled state, and data-preview-state parity", () => {
  const host = mountHost(
    <DatePicker value="2026-12-16" disabled data-preview-state="hover" showStatus />
  );
  const root = host.querySelector('[data-odui-component="date-picker"]')!;
  expect(root.getAttribute("data-slot")).toBe("date-picker");
  expect(root.getAttribute("data-preview-state")).toBe("hover");
  expect(host.querySelector('[data-slot="date-picker-field"]')?.getAttribute("data-preview-state")).toBe(
    "hover"
  );
  expect(host.querySelector('[data-slot="date-picker-trigger"]')?.textContent).toContain("2026-12-16");
  expect(host.querySelector("output")?.textContent).toContain("2026-12-16");
  // Disabled picker does not render clear button or open popover.
  expect(host.querySelector('button[aria-label="清空日期"]')).toBeNull();
  act(() => host.querySelector<HTMLButtonElement>('[data-slot="date-picker-trigger"]')!.click());
  expect(document.querySelector('[data-slot="date-picker-sheet"]')).toBeNull();
});

it("normalizes midnight custom preset Dates so range edges and roving tabIndex match grid cells", () => {
  const change = vi.fn();
  const host = mountHost(
    <DatePicker
      range
      defaultOpen
      onValueChange={change}
      presets={[
        {
          label: "自定义区间",
          start: new Date(2026, 5, 10),
          end: new Date(2026, 5, 5),
        },
      ]}
    />
  );
  const sheet = document.querySelector('[data-slot="date-picker-sheet"]')!;
  const presetBtn = [...sheet.querySelectorAll("button")].find((b) => b.textContent === "自定义区间")!;
  act(() => presetBtn.click());
  expect(change).toHaveBeenLastCalledWith("2026-06-05", "2026-06-10");

  // Reopen and verify range edge markers & roving tabIndex work with normalized noon Dates.
  act(() => host.querySelector<HTMLButtonElement>('[data-slot="date-picker-trigger"]')!.click());
  const reopened = document.querySelector('[data-slot="date-picker-sheet"]')!;
  expect(reopened.querySelector('[data-range-edge="start"] button')?.getAttribute("aria-label")).toBe(
    "2026-06-05"
  );
  expect(reopened.querySelector('[data-range-edge="end"] button')?.getAttribute("aria-label")).toBe(
    "2026-06-10"
  );
  expect(reopened.querySelectorAll('[data-day][tabindex="0"]')).toHaveLength(1);
});
