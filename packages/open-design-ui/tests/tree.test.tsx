import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act } from "react";
import { compile } from "tailwindcss";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tree, type TreeNode } from "../src/tree.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(cleanupMounted);

const items: readonly TreeNode[] = [
  {
    value: "root",
    label: "parent 1",
    children: [
      {
        value: "branch",
        label: "parent 1-0",
        children: [
          { value: "first", label: "leaf" },
          { value: "second", label: "leaf" },
        ],
      },
      { value: "last", label: "parent 1-1" },
    ],
  },
];

function item(value: string) {
  return document.querySelector<HTMLElement>(`[role="treeitem"][data-value="${value}"]`)!;
}

function click(value: string, slot: "tree-toggle" | "tree-label") {
  act(() => item(value).querySelector<HTMLElement>(`[data-slot="${slot}"]`)!.click());
}

function press(key: string, expectedFocus: string) {
  act(() => {
    document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  });
  expect(document.activeElement, key).toBe(item(expectedFocus));
  const stops = document.querySelectorAll('[role="treeitem"][tabindex="0"]');
  expect(stops, key).toHaveLength(1);
  expect(stops[0], key).toBe(item(expectedFocus));
}

describe("Tree", () => {
  it("exposes a named hierarchy with a single selection and expansion only on parents", () => {
    const host = mountHost(
      <Tree
        aria-label="Folders"
        items={items}
        defaultExpandedValues={["root", "branch"]}
        defaultValue="branch"
        showLine
      />,
    );
    const tree = host.querySelector('[role="tree"]')!;
    expect(tree.getAttribute("aria-label")).toBe("Folders");
    expect(tree.getAttribute("data-slot")).toBe("tree");
    expect(tree.getAttribute("data-odui-component")).toBe("tree");
    expect(tree.classList.contains("text-step-13")).toBe(true);
    expect(tree.querySelectorAll('[role="treeitem"]')).toHaveLength(5);
    expect(tree.querySelectorAll('[role="group"]')).toHaveLength(2);
    expect(item("branch").closest('[role="group"]')!.closest('[role="treeitem"]')).toBe(item("root"));
    expect(item("root").getAttribute("aria-expanded")).toBe("true");
    expect(item("branch").getAttribute("aria-expanded")).toBe("true");
    expect(item("first").hasAttribute("aria-expanded")).toBe(false);
    const branchLabel = document.getElementById(item("branch").getAttribute("aria-labelledby")!);
    expect(branchLabel?.textContent).toBe("parent 1-0");
    expect(branchLabel?.classList.contains("bg-(--od-tree-selected-bg)")).toBe(true);
    expect(branchLabel?.classList.contains("font-medium")).toBe(true);
    expect(tree.querySelectorAll('[aria-selected="true"]')).toHaveLength(1);
    expect(item("branch").getAttribute("aria-selected")).toBe("true");
    expect([...tree.querySelectorAll('[role="treeitem"][tabindex="0"]')]).toEqual([item("branch")]);
  });

  it("keeps pointer expansion independent of label selection, even for repeated labels", () => {
    const select = vi.fn();
    const expand = vi.fn();
    mountHost(
      <Tree aria-label="Folders" items={items} onValueChange={select} onExpandedValuesChange={expand} />,
    );
    expect(item("root").getAttribute("aria-expanded")).toBe("false");
    click("root", "tree-toggle");
    expect(expand).toHaveBeenCalledWith(["root"]);
    click("branch", "tree-toggle");
    act(() => item("branch").querySelector<HTMLElement>('[data-slot="tree-row"]')!.click());
    expect(select).not.toHaveBeenCalled();
    expect(item("branch").getAttribute("aria-expanded")).toBe("true");
    click("second", "tree-label");
    expect(select).toHaveBeenCalledExactlyOnceWith("second");
    expect(item("second").getAttribute("aria-selected")).toBe("true");
    expect(item("first").getAttribute("aria-selected")).toBe("false");
    const leafLabel = item("second").querySelector('[data-slot="tree-label"]')!;
    expect(leafLabel.classList.contains("font-medium")).toBe(true);
    expect(leafLabel.classList.contains("bg-(--od-tree-selected-bg)")).toBe(true);
    act(() => item("first").querySelector<HTMLElement>('[data-slot="tree-line"]')!.click());
    expect(select).toHaveBeenCalledTimes(1);
    click("branch", "tree-label");
    expect(item("second").getAttribute("aria-selected")).toBe("false");
    expect(leafLabel.classList.contains("font-medium")).toBe(false);
    expect(leafLabel.classList.contains("bg-(--od-tree-selected-bg)")).toBe(false);
    expect(item("branch").getAttribute("aria-selected")).toBe("true");
    expect(expand).toHaveBeenCalledTimes(2);
    click("branch", "tree-toggle");
    expect(item("branch").getAttribute("aria-expanded")).toBe("false");
    expect(item("branch").getAttribute("aria-selected")).toBe("true");
    expect(expand).toHaveBeenLastCalledWith(["root"]);
  });

  it("reports controlled changes without modifying the supplied selection or expansion", () => {
    const select = vi.fn();
    const expand = vi.fn();
    mountHost(
      <Tree
        aria-label="Folders"
        items={items}
        value="root"
        expandedValues={["root"]}
        onValueChange={select}
        onExpandedValuesChange={expand}
      />,
    );
    click("last", "tree-label");
    click("branch", "tree-toggle");
    expect(select).toHaveBeenCalledExactlyOnceWith("last");
    expect(expand).toHaveBeenCalledExactlyOnceWith(["root", "branch"]);
    expect(item("root").getAttribute("aria-selected")).toBe("true");
    expect(item("last").getAttribute("aria-selected")).toBe("false");
    expect(item("branch").getAttribute("aria-expanded")).toBe("false");
  });

  it("moves one tab stop among visible nodes and selects only with Enter or Space", () => {
    const select = vi.fn();
    mountHost(<Tree aria-label="Folders" items={items} onValueChange={select} />);
    act(() => item("root").focus());
    press("ArrowRight", "root");
    press("ArrowRight", "branch");
    press("ArrowRight", "branch");
    press("ArrowDown", "first");
    press("ArrowDown", "second");
    press("ArrowUp", "first");
    expect(select).not.toHaveBeenCalled();
    press("Enter", "first");
    expect(select).toHaveBeenCalledExactlyOnceWith("first");
    press("ArrowLeft", "branch");
    press("ArrowLeft", "branch");
    expect(item("branch").getAttribute("aria-expanded")).toBe("false");
    press("ArrowDown", "last");
    press(" ", "last");
    expect(item("last").getAttribute("aria-selected")).toBe("true");
    press("Home", "root");
    press("End", "last");
    expect(select.mock.calls).toEqual([["first"], ["last"]]);
  });

  it("matches hover, active and keyboard focus styles with node previews", () => {
    const states = ["hover", "active", "focus"] as const;
    mountHost(
      <Tree
        aria-label="Preview"
        items={states.map((state) => ({
          value: state, label: state, "data-preview-state": state,
          children: [{ value: `${state}-child`, label: "leaf" }],
        }))}
      />,
    );
    for (const state of states) {
      const node = item(state);
      expect(node.dataset.previewState).toBe(state);
      expect(node.querySelector('[data-slot="tree-toggle"]')?.getAttribute("data-preview-state")).toBe(state);
      const real = new RegExp(`(?:^|:|group-)${state === "focus" ? "focus-visible" : state}(?:/[^:]+)?:`);
      const classes = [node, ...node.querySelectorAll("*")].flatMap((el) => [...el.classList]);
      const utilities = (list: string[]) => list.map((cls) => cls.slice(cls.lastIndexOf(":") + 1)).sort();
      const preview = classes.filter((cls) => cls.includes(`preview-state=${state}`));
      expect(preview.length, state).toBeGreaterThan(0);
      expect(utilities(preview), state).toEqual(utilities(classes.filter((cls) => real.test(cls))));
    }
  });

  it("resolves the emitted utilities against the standalone library stylesheet", async () => {
    const host = mountHost(
      <>
        <Tree aria-label="No lines" items={items} defaultExpandedValues={["root"]} showLine={false} />
        <Tree aria-label="Expanded" items={items} defaultExpandedValues={["root", "branch"]} defaultValue="branch" showLine />
      </>,
    );
    const [plain, lined] = host.querySelectorAll('[role="tree"]');
    expect(plain.querySelector('[data-slot="tree-line"]')).toBeNull();
    expect(lined.querySelector('[data-slot="tree-line"]')).not.toBeNull();
    const source = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src");
    const tailwind = path.dirname(createRequire(import.meta.url).resolve("tailwindcss/package.json"));
    const compiler = await compile(readFileSync(path.join(source, "styles.css"), "utf8"), {
      base: source,
      async loadStylesheet(id, base) {
        const file = id.startsWith("tailwindcss/")
          ? path.join(tailwind, id.slice("tailwindcss/".length))
          : path.resolve(base, id);
        return { path: file, base: path.dirname(file), content: readFileSync(file, "utf8") };
      },
    });
    const classes = [...new Set([...host.querySelectorAll("*")].flatMap((el) => [...el.classList]))];
    expect(classes.length).toBeGreaterThan(0);
    const css = compiler.build(classes);
    expect(classes.filter((cls) => !css.includes(CSS.escape(cls)))).toEqual([]);
  });
});
