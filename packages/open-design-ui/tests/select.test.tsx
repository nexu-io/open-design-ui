import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, createRef } from "react";
import { renderToString } from "react-dom/server";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Select, selectHeights, type SelectOption, type SelectSize } from "../src/select.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(cleanupMounted);

const SRC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src");
const require = createRequire(import.meta.url);
const TAILWIND_DIR = path.dirname(require.resolve("tailwindcss/package.json"));

async function loadStylesheet(id: string, base: string) {
  let file: string;
  if (id === "tailwindcss") file = path.join(TAILWIND_DIR, "index.css");
  else if (id.startsWith("tailwindcss/")) {
    file = path.join(TAILWIND_DIR, id.slice("tailwindcss/".length));
  } else {
    file = path.resolve(base, id);
  }
  return { path: file, base: path.dirname(file), content: readFileSync(file, "utf8") };
}

let compileLibraryCss: (candidates: string[]) => string;

beforeAll(async () => {
  const compiled = await compile(readFileSync(path.join(SRC_DIR, "styles.css"), "utf8"), {
    base: SRC_DIR,
    loadStylesheet,
  });
  const themeCss = readFileSync(path.join(SRC_DIR, "theme.css"), "utf8");
  compileLibraryCss = (candidates) => compiled.build(candidates) + themeCss;
});

function unresolved(candidates: string[]): string[] {
  const css = compileLibraryCss(candidates);
  return candidates.filter((candidate) => !css.includes(CSS.escape(candidate)));
}

const MOOD_OPTIONS: SelectOption[] = [
  { value: "happy", label: "Happy", emoji: "😄", desc: "Happy (Feeling Good)" },
  { value: "sad", label: "Sad", emoji: "😢", desc: "Sad (Feeling Blue)" },
  { value: "angry", label: "Angry", emoji: "😡", desc: "Angry (Furious)" },
  { value: "cool", label: "Cool", emoji: "😎", desc: "Cool (Chilling)" },
  { value: "sleepy", label: "Sleepy", emoji: "😴", desc: "Sleepy (Need Sleep)" },
];

describe("Select classes and preview-state parity", () => {
  it("emits only classes defined by the library stylesheet across open, multi-tag, and disabled states", () => {
    const emitted = new Set<string>();
    const host = mountHost(
      <>
        <Select
          mode="multiple"
          defaultOpen
          allowClear
          defaultValue={["happy", "angry"]}
          options={MOOD_OPTIONS}
          data-preview-state="focus"
        />
        <Select mode="single" loading options={MOOD_OPTIONS} defaultValue="happy" />
        <Select mode="single" disabled options={MOOD_OPTIONS} defaultValue="happy" />
        {(Object.keys(selectHeights) as SelectSize[]).map((size) => (
          <Select
            key={size}
            mode="multiple"
            size={size}
            defaultValue={["happy"]}
            options={MOOD_OPTIONS}
          />
        ))}
      </>,
    );
    for (const el of host.querySelectorAll("*")) {
      for (const cls of el.classList) emitted.add(cls);
    }
    expect(emitted.size).toBeGreaterThan(20);
    expect(unresolved([...emitted])).toEqual([]);
  });

  it("pairs preview styles with real interactive states on control and tag remove buttons", () => {
    const host = mountHost(
      <Select
        mode="multiple"
        defaultValue={["happy"]}
        options={MOOD_OPTIONS}
        data-preview-state="focus"
      />,
    );
    const root = host.querySelector('[data-slot="select"]')!;
    const control = host.querySelector('[data-slot="select-control"]')!;
    const removeBtn = host.querySelector<HTMLButtonElement>('[data-slot="select-tag-remove"]')!;

    expect(root.getAttribute("data-odui-component")).toBe("select");
    expect(root.getAttribute("data-size")).toBe("large");
    expect(control.classList.contains("min-h-[38px]")).toBe(true);
    expect(control.classList.contains("py-1.5")).toBe(true);
    expect(control.classList.contains("pl-1.5")).toBe(true);
    expect(control.classList.contains("rounded-(--r4)")).toBe(true);
    expect(control.classList.contains("border-outline-border")).toBe(true);
    expect(control.classList.contains("ring-outline-border")).toBe(true);
    expect(control.classList.contains("focus-within:ring-1")).toBe(true);
    expect(control.classList.contains("data-[preview-state=focus]:ring-1")).toBe(true);

    const classes = [...removeBtn.classList];
    for (const state of ["hover", "active", "focus"] as const) {
      const real = state === "focus" ? "focus-visible" : state;
      const utilities = (prefix: string) =>
        classes
          .filter((cls) => cls.startsWith(prefix) || cls.startsWith(`enabled:${prefix}`))
          .map((cls) => cls.slice(cls.lastIndexOf(":") + 1))
          .sort();
      const preview = utilities(`data-[preview-state=${state}]:`);
      expect(preview.length).toBeGreaterThan(0);
      expect(preview).toEqual(utilities(`${real}:`));
    }
  });
});

describe("Select behaviour and accessibility", () => {
  it("supports multiple selection with tags, custom optionRender, removal, search filtering, and Backspace", () => {
    const onChange = vi.fn();
    const host = mountHost(
      <Select
        mode="multiple"
        defaultOpen
        defaultValue={["happy", "angry"]}
        options={MOOD_OPTIONS}
        onChange={onChange}
        optionRender={(opt) => `${opt.emoji} ${opt.desc}`}
      />,
    );

    const tags = () => [...host.querySelectorAll('[data-slot="select-tag"]')].map((el) => el.textContent);
    expect(tags()).toEqual(["Happy", "Angry"]);

    const options = [...host.querySelectorAll('[data-slot="select-option"]')];
    expect(options).toHaveLength(5);
    expect(options[0].textContent).toBe("😄 Happy (Feeling Good)");
    expect(options[0].getAttribute("aria-selected")).toBe("true");
    expect(options[0].querySelector('[data-slot="select-check"]')).not.toBeNull();
    expect(options[1].getAttribute("aria-selected")).toBe("false");
    expect(options[2].getAttribute("aria-selected")).toBe("true");

    // Select Cool
    act(() => {
      options[3].dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(onChange).toHaveBeenLastCalledWith(["happy", "angry", "cool"]);
    expect(tags()).toEqual(["Happy", "Angry", "Cool"]);

    // Remove Happy via its tag close button
    const removeButtons = host.querySelectorAll<HTMLButtonElement>('[data-slot="select-tag-remove"]');
    act(() => removeButtons[0].click());
    expect(onChange).toHaveBeenLastCalledWith(["angry", "cool"]);
    expect(tags()).toEqual(["Angry", "Cool"]);

    // Remove last tag via Backspace when search is empty
    const input = host.querySelector<HTMLInputElement>('input[role="combobox"]')!;
    act(() => {
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true }));
    });
    expect(onChange).toHaveBeenLastCalledWith(["angry"]);
    expect(tags()).toEqual(["Angry"]);

    // Filter options by desc text
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    act(() => {
      setter.call(input, "sleep");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    const filtered = [...host.querySelectorAll('[data-slot="select-option"]')];
    expect(filtered).toHaveLength(1);
    expect(filtered[0].textContent).toContain("Sleepy (Need Sleep)");
  });

  it("supports single mode, keyboard selection, Escape close, disabled state, ref forwarding, and SSR", () => {
    const ref = createRef<HTMLDivElement>();
    const onChange = vi.fn();
    const host = mountHost(
      <Select ref={ref} mode="single" options={MOOD_OPTIONS} onChange={onChange} />,
    );
    const root = host.querySelector<HTMLDivElement>('[data-slot="select"]')!;
    const input = host.querySelector<HTMLInputElement>('input[role="combobox"]')!;
    expect(ref.current).toBe(root);
    expect(input.getAttribute("aria-expanded")).toBe("false");

    act(() => {
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    });
    expect(input.getAttribute("aria-expanded")).toBe("true");

    act(() => {
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    });
    expect(onChange).toHaveBeenLastCalledWith("happy");
    expect(input.value).toBe("Happy");
    expect(input.getAttribute("aria-expanded")).toBe("false");

    // Loading spinner and allowClear in single mode
    const clearChange = vi.fn();
    const stateHost = mountHost(
      <>
        <Select loading defaultValue="happy" options={MOOD_OPTIONS} />
        <Select allowClear defaultValue="happy" defaultOpen options={[...MOOD_OPTIONS, { value: "off", label: "Disabled", disabled: true }]} onChange={clearChange} />
      </>,
    );
    expect(stateHost.querySelector('[data-slot="select-spinner"]')).not.toBeNull();
    expect(stateHost.querySelector('[data-slot="select-check"]')).toBeNull();
    const disabledOption = [...stateHost.querySelectorAll('[data-slot="select-option"]')].at(-1)!;
    act(() => {
      disabledOption.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(clearChange).not.toHaveBeenCalled();

    const clearBtn = stateHost.querySelector<HTMLButtonElement>('[data-slot="select-clear"]')!;
    expect(clearBtn.classList.contains("size-full")).toBe(true);
    expect(clearBtn.parentElement?.classList.contains("right-0.5")).toBe(true);
    expect(clearBtn.parentElement?.classList.contains("size-8")).toBe(true);
    act(() => clearBtn.click());
    expect(clearChange).toHaveBeenLastCalledWith("");

    const html = renderToString(
      <Select
        mode="multiple"
        defaultOpen
        defaultValue={["happy", "angry"]}
        options={MOOD_OPTIONS}
      />,
    );
    expect(html).toContain('data-odui-component="select"');
    expect(html).toContain('role="combobox"');
    expect(html).toContain('role="listbox"');
    expect(html).toContain("Happy");
    expect(html).toContain("Angry");
  });
});
