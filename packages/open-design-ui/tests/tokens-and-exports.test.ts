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

  it("includes all 62 Open Design system primitives with light/dark neutral inversion", () => {
    const tokens = JSON.parse(readFileSync(path.join(pkgRoot, "tokens/tokens.json"), "utf8"));
    const sharedKeys = Object.keys(tokens.primitives.shared);
    const lightKeys = Object.keys(tokens.primitives.themes.light);
    const darkKeys = Object.keys(tokens.primitives.themes.dark);

    expect(sharedKeys.length + lightKeys.length).toBe(62);
    expect(lightKeys).toEqual(darkKeys);
    expect(tokens.primitives.themes.light.N0).toBe("#FFFFFF");
    expect(tokens.primitives.themes.light.N11).toBe("#121212");
    expect(tokens.primitives.themes.dark.N0).toBe("#121212");
    expect(tokens.primitives.themes.dark.N11).toBe("#FFFFFF");
    expect(tokens.primitives.themes.light.Link).toBe("#1F68FE");
    expect(tokens.primitives.themes.light.Error).toBe("#DE2E03");
    expect(tokens.primitives.themes.dark.Error).toBe("rgb(222 46 3 / 0.65)");
    expect(tokens.primitives.shared.B5).toBe("#00FF08");
    expect(tokens.primitives.shared.full).toBe("9999px");
  });

  it("exposes a card surface between the dark page and floating layers", () => {
    const tokens = JSON.parse(readFileSync(path.join(pkgRoot, "tokens/tokens.json"), "utf8"));
    const { light, dark } = tokens.themes;
    expect(light.card).toBe("var(--N1)");
    expect(dark.bg).toBe("var(--N0)");
    expect(dark.card).toBe("#242424");
    expect(dark.raised).toBe("var(--N1)");
    expect(tokens.shared["floating-surface"]).toBe("var(--motion-raised)");
    expect(tokens.theme["color-card"]).toBe("var(--motion-card)");
  });

  it("keeps dark semantic focus/status roles opaque and separate from translucent Figma primitives", () => {
    const tokens = JSON.parse(readFileSync(path.join(pkgRoot, "tokens/tokens.json"), "utf8"));
    for (const key of ["focus", "link", "info", "danger", "danger-ink", "error", "warning", "success"]) {
      expect(tokens.themes.dark[key]).not.toMatch(/var\(--(?:Error|Link|Warning|Success)\)/);
      expect(tokens.themes.dark[key]).not.toContain("/");
    }
    expect(tokens.theme["color-danger-ink"]).toBe("var(--motion-danger-ink)");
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
    expect(manifest.exports["./inspector"]).toEqual({
      types: "./dist/inspector.d.ts",
      import: "./dist/inspector.js",
    });
    expect(manifest.exports["./icons"]).toEqual({
      types: "./dist/icons.d.ts",
      import: "./dist/icons.js",
    });
    expect(manifest.exports["./icons/manifest.json"]).toBe("./icons-manifest.json");
    expect(manifest.exports["./icons/*"]).toEqual({
      types: "./dist/icons/icon-entry.d.ts",
      import: "./dist/icons/*.js",
    });
    expect(manifest.exports["./styles.css"]).toBe("./dist/styles.css");
    expect(manifest.exports["./tokens.css"]).toBe("./dist/tokens.css");
    expect(manifest.exports["./tokens.json"]).toBe("./tokens/tokens.json");
    expect(manifest.exports["./theme.css"]).toBe("./dist/theme.css");
  });
});
