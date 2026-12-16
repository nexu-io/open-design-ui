import { act } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { DatePicker } from "../src/date-picker.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(cleanupMounted);

function click(host: HTMLElement, label: string) {
  const button = host.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"]`
  )!;
  act(() => button.click());
}

it("moves the calendar by year and month without committing a selection", () => {
  const change = vi.fn();
  const host = mountHost(<DatePicker defaultOpen onValueChange={change} />);
  const title = host.querySelector("strong")!;
  const initial = title.textContent;
  click(host, "下一年");
  expect(title.textContent).not.toBe(initial);
  click(host, "上一年");
  expect(title.textContent).toBe(initial);
  click(host, "下个月");
  expect(title.textContent).not.toBe(initial);
  click(host, "上个月");
  expect(title.textContent).toBe(initial);
  expect(change).not.toHaveBeenCalled();
  const today = host
    .querySelector('[aria-current="date"]')!
    .getAttribute("aria-label")!;
  click(host, today);
  expect(change).toHaveBeenLastCalledWith(today, null);
  expect(host.querySelector("section")!.hidden).toBe(true);
  click(host, "清空日期");
  expect(change).toHaveBeenLastCalledWith(null, null);
});

it("orders reverse range selections and marks the two edges", () => {
  const change = vi.fn();
  const host = mountHost(
    <DatePicker range defaultOpen onValueChange={change} />
  );
  const days = [...host.querySelectorAll('[data-other="false"]')].map(
    (day) => day.getAttribute("aria-label")!
  );
  click(host, days[10]);
  click(host, days[1]);
  expect(change).toHaveBeenLastCalledWith(days[1], days[10]);
  expect(host.querySelectorAll('[data-between="true"]')).toHaveLength(8);
  for (const [edge, index] of [
    ["start", 1],
    ["end", 10],
  ] as const) {
    expect(
      host
        .querySelector(`[data-range-edge="${edge}"] button`)
        ?.getAttribute("aria-label")
    ).toBe(days[index]);
  }
});
