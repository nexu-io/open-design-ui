// @vitest-environment node
import { readFileSync } from "node:fs";
import { posix } from "node:path";
import ts from "typescript";
import { expect, it } from "vitest";
import registry from "../registry.json";

it.each([
  "color-picker",
  "prompt-input",
  "input",
  "input-number",
  "form",
  "mentions",
  "dropdown",
  "context-menu",
  "pagination",
  "rail-recent-menu",
  "radio",
  "rate",
  "select",
  "switch",
  "time-picker",
  "upload",
  "card",
  "image",
  "slider",
])(
  "includes every local import in the standalone %s copy",
  (name) => {
    const item = registry.items.find((entry) => entry.name === name)!;
    const files = item.files.map(({ path }) => path);
    expect(files).toContain(item.source);

    // Source imports use ESM .js specifiers for both .ts and .tsx files.
    const modules = files.map((file) => file.replace(/\.tsx?$/, ".js"));
    for (const file of files) {
      if (!/\.tsx?$/.test(file)) continue;
      const source = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
      for (const { fileName } of ts.preProcessFile(source).importedFiles) {
        if (!fileName.startsWith(".")) continue;
        expect(modules, `${file} imports ${fileName}`).toContain(posix.join(posix.dirname(file), fileName));
      }
    }
  },
);
