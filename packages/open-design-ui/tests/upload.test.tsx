import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { act, createRef } from "react";
import { renderToString } from "react-dom/server";
import { compile } from "tailwindcss";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Upload, type UploadFile } from "../src/upload.js";
import { cleanupMounted, mountHost } from "./mountHost.js";

afterEach(() => {
  vi.useRealTimers();
  cleanupMounted();
});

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

function assertPreviewParity(el: Element, label: string) {
  const classes = [...el.classList];
  for (const state of ["hover", "active", "focus"] as const) {
    const real = state === "focus" ? "focus-visible" : state;
    const utilities = (prefix: string) =>
      classes
        .filter((cls) => cls.startsWith(prefix) || cls.startsWith(`enabled:${prefix}`))
        .map((cls) => cls.slice(cls.lastIndexOf(":") + 1))
        .sort();
    const preview = utilities(`data-[preview-state=${state}]:`);
    expect(preview.length, `${label} ${state}`).toBeGreaterThan(0);
    expect(preview, `${label} ${state}`).toEqual(utilities(`${real}:`));
  }
}

function selectFiles(input: HTMLInputElement, files: File[]) {
  Object.defineProperty(input, "files", { configurable: true, value: files });
  act(() => {
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

const SAMPLE_FILES: UploadFile[] = [
  { uid: "1", name: "brand-guide.pdf", percent: 92, status: "uploading" },
  { uid: "2", name: "poster.png", percent: 100, status: "done" },
  { uid: "3", name: "oversize.zip", percent: 0, status: "error", error: "文件超过 10 MB 限制" },
];

describe("Upload classes and preview-state parity", () => {
  it("emits only classes defined by the library stylesheet across all variants and file statuses", () => {
    const emitted = new Set<string>();
    const host = mountHost(
      <>
        <Upload variant="dragger" defaultFileList={SAMPLE_FILES} data-preview-state="hover" />
        <Upload variant="button" data-preview-state="focus">Click to Upload</Upload>
        <Upload variant="plus" plusShape="circle" data-preview-state="active" />
        <Upload variant="plus" plusShape="card" data-preview-state="hover">上传</Upload>
        <Upload variant="dragger" disabled />
      </>,
    );
    for (const el of host.querySelectorAll("*")) {
      for (const cls of el.classList) emitted.add(cls);
    }
    expect(emitted.size).toBeGreaterThan(20);
    expect(unresolved([...emitted])).toEqual([]);
  });

  it("pairs preview styles with real interactive states on dragger, plus card, and remove buttons", () => {
    const host = mountHost(
      <>
        <Upload variant="dragger" defaultFileList={[SAMPLE_FILES[0]]} data-preview-state="hover" />
        <Upload variant="plus" plusShape="card" data-preview-state="focus" />
      </>,
    );
    const dragger = host.querySelector('[data-slot="upload-dragger"]')!;
    const removeBtn = host.querySelector('[data-slot="upload-item-remove"]')!;
    const plusCard = host.querySelectorAll('[data-slot="upload-trigger"]')[0]!;

    assertPreviewParity(dragger, "upload-dragger");
    assertPreviewParity(removeBtn, "upload-item-remove");
    assertPreviewParity(plusCard, "upload-plus-card");
  });
});

describe("Upload behaviour and accessibility", () => {
  it("opens the hidden file input from dragger, button, and plus triggers and simulates upload progress", () => {
    vi.useFakeTimers();
    const onSelectFiles = vi.fn();
    const onFileListChange = vi.fn();
    const ref = createRef<HTMLDivElement>();

    const host = mountHost(
      <Upload
        ref={ref}
        variant="plus"
        plusShape="circle"
        multiple
        onSelectFiles={onSelectFiles}
        onFileListChange={onFileListChange}
      />,
    );

    const root = host.querySelector('[data-slot="upload"]')!;
    expect(ref.current).toBe(root);
    expect(root.getAttribute("data-odui-component")).toBe("upload");

    const input = host.querySelector<HTMLInputElement>('[data-slot="upload-input"]')!;
    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="upload-trigger"]')!;
    const clickSpy = vi.spyOn(input, "click");
    act(() => trigger.click());
    expect(clickSpy).toHaveBeenCalledTimes(1);

    const file = new File(["hello"], "cover.png", { type: "image/png" });
    selectFiles(input, [file]);

    expect(onSelectFiles).toHaveBeenCalledWith([file]);
    expect(host.querySelector('[data-slot="upload-item"]')?.textContent).toContain("cover.png");
    expect(host.querySelector('[data-slot="upload-item"]')?.getAttribute("data-status")).toBe("uploading");

    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(host.querySelector('[data-slot="upload-item"]')?.getAttribute("data-status")).toBe("done");
    expect(host.querySelector('[data-slot="upload-percent"]')?.textContent).toBe("100%");
    expect(onFileListChange).toHaveBeenCalled();
  });

  it("handles drag-and-drop, maxSize validation, customRequest, removal, disabled state, and SSR", () => {
    const onRemove = vi.fn();
    const customRequest = vi.fn(({ onProgress, onSuccess }) => {
      onProgress(65);
      onSuccess();
    });

    const host = mountHost(
      <Upload
        variant="dragger"
        multiple
        maxSize={10}
        customRequest={customRequest}
        onRemove={onRemove}
      />,
    );

    const dragger = host.querySelector<HTMLButtonElement>('[data-slot="upload-dragger"]')!;
    const smallFile = new File(["ok"], "notes.txt", { type: "text/plain" });
    const bigFile = new File(["0123456789abcdef"], "huge.bin", { type: "application/octet-stream" });

    act(() => {
      dragger.dispatchEvent(new Event("dragover", { bubbles: true, cancelable: true }));
    });
    expect(dragger.getAttribute("data-dragging")).toBe("true");

    const dropEvent = new Event("drop", { bubbles: true, cancelable: true });
    Object.defineProperty(dropEvent, "dataTransfer", {
      value: { files: [smallFile, bigFile] },
    });
    act(() => {
      dragger.dispatchEvent(dropEvent);
    });

    expect(dragger.getAttribute("data-dragging")).toBeNull();
    expect(customRequest).toHaveBeenCalledTimes(1);

    const items = host.querySelectorAll('[data-slot="upload-item"]');
    expect(items).toHaveLength(2);
    expect(items[0].getAttribute("data-status")).toBe("done");
    expect(items[1].getAttribute("data-status")).toBe("error");
    expect(items[1].textContent).toContain("10 B");

    const removeButtons = host.querySelectorAll<HTMLButtonElement>('[data-slot="upload-item-remove"]');
    act(() => removeButtons[0].click());
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(host.querySelectorAll('[data-slot="upload-item"]')).toHaveLength(1);

    const disabledHost = mountHost(<Upload variant="button" disabled />);
    const disabledInput = disabledHost.querySelector<HTMLInputElement>('[data-slot="upload-input"]')!;
    const disabledSpy = vi.spyOn(disabledInput, "click");
    act(() => disabledHost.querySelector<HTMLButtonElement>('[data-slot="upload-trigger"]')!.click());
    expect(disabledSpy).not.toHaveBeenCalled();

    const html = renderToString(
      <Upload variant="dragger" defaultFileList={[SAMPLE_FILES[0]]} />,
    );
    expect(html).toContain('data-odui-component="upload"');
    expect(html).toContain("Drop files to upload");
    expect(html).toContain("brand-guide.pdf");
    expect(html).toContain("92%");
  });
});
