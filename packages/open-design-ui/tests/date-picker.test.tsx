import { act } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { DatePicker } from "../src/date-picker.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(cleanupMounted);

function button(label: string) {
  return document.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
}

async function click(label: string) {
  await act(async () => button(label).click());
}

async function key(target: Element, key: string) {
  await act(async () => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  });
}

function sheet() {
  return document.querySelector<HTMLElement>('[data-slot="date-picker-sheet"]')!;
}

it("renders only weeks that contain a day of the displayed month", async () => {
  mountHost(<DatePicker defaultValue="2026-12-07" defaultOpen />);
  const days = () => sheet().querySelectorAll("[data-day]");
  expect(days()).toHaveLength(35);
  expect(days()[34].getAttribute("aria-label")).toBe("2027-01-03");

  await click("上个月");
  expect(days()).toHaveLength(42);
  expect(days()[35].getAttribute("aria-label")).toBe("2026-11-30");
});

it("shows four full weeks for a 28-day February starting on Monday", () => {
  mountHost(<DatePicker range defaultValue={["2027-02-01", null]} defaultOpen />);
  expect(sheet().querySelectorAll("[data-day]")).toHaveLength(28);
  expect(sheet().querySelector('[data-other="true"]')).toBeNull();
});

it("ports the calendar outside a clipping wrapper and preserves its scoped theme", async () => {
  const change = vi.fn();
  const host = mountHost(
    <div className="dark" style={{ overflow: "hidden" }}>
      <DatePicker defaultValue="2024-02-29" defaultOpen onValueChange={change} />
    </div>
  );
  const popup = sheet();
  expect(popup.getAttribute("role")).toBe("dialog");
  expect(popup.getAttribute("aria-label")).toBe("选择日期");
  expect(host.contains(popup)).toBe(false);
  expect(popup.closest<HTMLElement>('[data-slot="date-picker-positioner"]')?.dataset.theme).toBe(
    "dark"
  );
  const title = popup.querySelector("strong")!;
  await click("下一年");
  expect(title.textContent).toBe("2025 年 2 月");
  expect(button("2025-02-28").tabIndex).toBe(0);
  await click("上一年");
  await click("下个月");
  expect(title.textContent).toBe("2024 年 3 月");
  await click("上个月");
  expect(title.textContent).toBe("2024 年 2 月");
  expect(change).not.toHaveBeenCalled();
  await click("2024-02-18");
  expect(change).toHaveBeenLastCalledWith("2024-02-18", null);
  expect(button("选择日期，2024-02-18").getAttribute("aria-expanded")).toBe("false");
  await click("清空日期");
  expect(change).toHaveBeenLastCalledWith(null, null);
  expect(button("选择日期").getAttribute("aria-expanded")).toBe("true");
});

it("orders reverse range selections and marks the two edges when reopened", async () => {
  const change = vi.fn();
  const host = mountHost(
    <DatePicker range defaultOpen defaultValue={["2025-06-11", null]} onValueChange={change} />
  );
  await click("2025-06-02");
  expect(change).toHaveBeenLastCalledWith("2025-06-02", "2025-06-11");
  expect(host.querySelector("output")?.textContent).toBe("已选 10 天");
  await click("选择日期范围，2025-06-02 至 2025-06-11");
  expect(sheet().querySelectorAll('[data-between="true"]')).toHaveLength(8);
  expect(button("2025-06-02").parentElement?.dataset.rangeEdge).toBe("start");
  expect(button("2025-06-11").parentElement?.dataset.rangeEdge).toBe("end");
  await click("2025-06-05");
  expect(change).toHaveBeenLastCalledWith("2025-06-05", null);
  expect(host.querySelector("output")?.textContent).toBe("请选择结束日期");
});

it("keeps a controlled value until the caller accepts a change", async () => {
  const change = vi.fn();
  mountHost(<DatePicker value="2025-05-10" defaultOpen onValueChange={change} />);
  await click("2025-05-11");
  expect(change).toHaveBeenLastCalledWith("2025-05-11", null);
  expect(button("选择日期，2025-05-10").textContent).toBe("2025-05-10");
  await click("清空日期");
  expect(change).toHaveBeenLastCalledWith(null, null);
  expect(button("选择日期，2025-05-10").textContent).toBe("2025-05-10");
});

it("supports roving keyboard focus across months and Escape without committing", async () => {
  const change = vi.fn();
  mountHost(<DatePicker defaultValue="2024-02-29" onValueChange={change} />);
  const trigger = button("选择日期，2024-02-29");
  trigger.focus();
  await key(trigger, "ArrowDown");
  expect(sheet().querySelectorAll('[data-day][tabindex="0"]')).toHaveLength(1);
  expect(document.activeElement).toBe(button("2024-02-29"));
  await key(button("2024-02-29"), "ArrowRight");
  expect(document.activeElement).toBe(button("2024-03-01"));
  await key(button("2024-03-01"), "End");
  expect(document.activeElement).toBe(button("2024-03-03"));
  await key(button("2024-03-03"), "PageDown");
  expect(document.activeElement).toBe(button("2024-04-03"));
  await key(button("2024-04-03"), "Escape");
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(trigger);
  expect(change).not.toHaveBeenCalled();
});

it.each(["hover", "active", "focus"] as const)(
  "forwards the %s preview state to field and trigger",
  (state) => {
    const host = mountHost(<DatePicker className="custom" data-preview-state={state} />);
    expect(host.querySelector(".custom")?.getAttribute("data-slot")).toBe("date-picker");
    expect(host.querySelector(".odui-date-field")?.getAttribute("data-preview-state")).toBe(state);
    expect(button("选择日期").dataset.previewState).toBe(state);
  }
);

it("disables selection and clearing, even with defaultOpen", async () => {
  mountHost(<DatePicker value="2025-06-10" defaultOpen disabled />);
  expect(button("选择日期，2025-06-10").disabled).toBe(true);
  expect(button("清空日期")).toBeNull();
  await click("选择日期，2025-06-10");
  expect(sheet()).toBeNull();
});

it("reports range boundaries without mutating a controlled tuple", async () => {
  const change = vi.fn();
  mountHost(<DatePicker range value={["2024-03-10", null]} defaultOpen onValueChange={change} />);
  await click("2024-03-08");
  expect(change).toHaveBeenCalledWith("2024-03-08", "2024-03-10");
  expect(button("选择日期范围，2024-03-10 至 结束日期").textContent).toBe("2024-03-10 至 结束日期");
});

it("ignores invalid dates instead of rolling them over into another month", () => {
  mountHost(<DatePicker defaultValue="2025-02-29" />);
  expect(button("选择日期").textContent).toBe("选择日期");
  expect(button("清空日期")).toBeNull();
});

it("supports English locale labels, weekday headers, and status output", () => {
  const host = mountHost(<DatePicker locale="en" defaultValue="2027-06-21" defaultOpen />);
  expect(button("Select date, 2027-06-21").textContent).toBe("2027-06-21");
  expect(button("Clear date")).not.toBeNull();
  expect(host.querySelector("output")?.textContent).toBe("Selected 2027-06-21 · Mon");
  expect(sheet()?.textContent).toContain("Jun 2027");
  expect(sheet()?.textContent).toContain("Today");
});
