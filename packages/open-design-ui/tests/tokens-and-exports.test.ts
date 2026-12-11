// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { renderDesignTokens } from "../tokens/generate.mjs";
import { cn } from "../src/cn.js";

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("design tokens and registry contract", () => {
  it("generates synced tokens.css and theme.css from tokens.json", () => {
    const tokens = JSON.parse(readFileSync(path.join(pkgRoot, "tokens/tokens.json"), "utf8"));
    const rendered = renderDesignTokens(tokens);
    expect(readFileSync(path.join(pkgRoot, "src/tokens.css"), "utf8")).toBe(rendered["src/tokens.css"]);
    expect(readFileSync(path.join(pkgRoot, "src/theme.css"), "utf8")).toBe(rendered["src/theme.css"]);
  });

  it("merges custom text-step and ctl height scales cleanly via cn", () => {
    expect(cn("h-ctl text-step-12", "h-ctl-sm text-step-11")).toBe("h-ctl-sm text-step-11");
    expect(cn("size-ctl", "size-ctl-lg")).toBe("size-ctl-lg");
  });

  it("keeps registry.json aligned with package.json exports", () => {
    const manifest = JSON.parse(readFileSync(path.join(pkgRoot, "package.json"), "utf8"));
    const registry = JSON.parse(readFileSync(path.join(pkgRoot, "registry.json"), "utf8"));
    for (const item of registry.items) {
      expect(manifest.exports[`./${item.name}`]).toBeDefined();
      expect(item.import).toBe(`open-design-ui/${item.name}`);
    }
    expect(manifest.exports["./registry.json"]).toBe("./registry.json");
    expect(manifest.exports["./icons"]).toEqual({
      types: "./dist/icons.d.ts",
      import: "./dist/icons.js",
    });
    expect(manifest.exports["./icons/manifest.json"]).toBe("./icons-manifest.json");
    expect(manifest.exports["./styles.css"]).toBe("./dist/styles.css");
    expect(manifest.exports["./tokens.css"]).toBe("./dist/tokens.css");
    expect(manifest.exports["./theme.css"]).toBe("./dist/theme.css");
  });
});
