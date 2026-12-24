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

  it("keeps Open Design system primitives consistent with light/dark parity and neutral inversion", () => {
    const tokens = JSON.parse(readFileSync(path.join(pkgRoot, "tokens/tokens.json"), "utf8"));
    const sharedKeys = Object.keys(tokens.primitives.shared);
    const lightKeys = Object.keys(tokens.primitives.themes.light);
    const darkKeys = Object.keys(tokens.primitives.themes.dark);
    const sharedSet = new Set(sharedKeys);

    expect(sharedKeys.length).toBeGreaterThan(0);
    expect(lightKeys.length).toBeGreaterThan(0);
    expect([...lightKeys].sort()).toEqual([...darkKeys].sort());
    expect(lightKeys.filter((k) => sharedSet.has(k))).toEqual([]);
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

  it("emits newly added primitives dynamically in rendered tokens.css without code changes", () => {
    const baseTokens = JSON.parse(readFileSync(path.join(pkgRoot, "tokens/tokens.json"), "utf8"));
    const extended = structuredClone(baseTokens);
    extended.primitives.shared.B999 = "#072108";
    extended.primitives.themes.light.Tags999 = "#FF4D94";
    extended.primitives.themes.dark.Tags999 = "rgb(255 77 148 / 0.65)";

    const rendered = renderDesignTokens(extended);
    expect(rendered["src/tokens.css"]).toContain("--B999: #072108;");
    expect(rendered["src/tokens.css"]).toContain("--Tags999: #FF4D94;");
    expect(rendered["src/tokens.css"]).toContain("--Tags999: rgb(255 77 148 / 0.65);");
  });

  it("emits canonical --od-* tokens with transitional --motion-* and --design-* aliases across theme boundaries", () => {
    const tokens = JSON.parse(readFileSync(path.join(pkgRoot, "tokens/tokens.json"), "utf8"));
    const rendered = renderDesignTokens(tokens);
    const tokensCss = rendered["src/tokens.css"];
    const themeCss = rendered["src/theme.css"];

    // Root selector supports od-platform `[data-od-ui]` alongside `:root`, `[data-odui]`, and `[data-motion-ui]`,
    // and avoids clobbering an explicit ancestor theme on nested `[data-od-ui]` containers.
    expect(tokensCss).toContain(":where(:root, [data-od-ui], [data-odui], [data-motion-ui])");
    expect(tokensCss).toContain("[data-od-ui]:not([data-theme] *, .dark *, .light *)");
    expect(tokensCss).toContain("[data-od-ui]:not([data-theme]):not(.light):not(.dark):not([data-theme] *, .dark *, .light *)");

    // Extract each CSS block strictly up to its closing brace so assertions are scoped per boundary.
    const extractBlock = (anchor: string) => {
      const start = tokensCss.indexOf(anchor);
      expect(start, `Missing block ${anchor}`).toBeGreaterThanOrEqual(0);
      const end = tokensCss.indexOf("\n}", start);
      expect(end, `Unclosed block ${anchor}`).toBeGreaterThan(start);
      return tokensCss.slice(start, end + 2);
    };

    const darkBlock = extractBlock(':where([data-theme="dark"],');
    const lightOverrideBlock = extractBlock(':where([data-theme="light"], [data-theme="paper"])');
    const mediaDarkIdx = tokensCss.indexOf("@media (prefers-color-scheme: dark)");
    const mediaReducedIdx = tokensCss.indexOf("@media (prefers-reduced-transparency: reduce)");
    expect(mediaDarkIdx).toBeGreaterThan(0);
    expect(mediaReducedIdx).toBeGreaterThan(mediaDarkIdx);
    const mediaDarkBlock = tokensCss.slice(mediaDarkIdx, mediaReducedIdx);
    const mediaReducedBlock = tokensCss.slice(mediaReducedIdx);

    // Every shared token emits canonical `--od-*` and transitional `--motion-*` aliases.
    for (const key of Object.keys(tokens.shared)) {
      expect(tokensCss).toContain(`--od-${key}: ${tokens.shared[key]};`);
      expect(tokensCss).toContain(`--motion-${key}: var(--od-${key});`);
    }

    // Themed tokens AND theme-dependent shared tokens (`tooltip-*`, `control-disabled`, `floating-surface`, `dialog-scrim`)
    // are emitted inside light, dark, and prefers-color-scheme:dark boundaries so nested theme subtrees recompute cleanly.
    const themeDependentShared = ["tooltip-bg", "tooltip-fg", "control-disabled", "floating-surface", "dialog-scrim"];
    for (const [block, palette] of [
      [darkBlock, tokens.themes.dark],
      [lightOverrideBlock, tokens.themes.light],
      [mediaDarkBlock, tokens.themes.dark],
    ] as const) {
      for (const key of Object.keys(palette)) {
        expect(block).toContain(`--od-${key}: ${palette[key]};`);
        expect(block).toContain(`--motion-${key}: var(--od-${key});`);
      }
      for (const sharedKey of themeDependentShared) {
        expect(block).toContain(`--od-${sharedKey}: ${tokens.shared[sharedKey]};`);
        expect(block).toContain(`--motion-${sharedKey}: var(--od-${sharedKey});`);
      }
      for (const role of tokens.surfaceRoles) {
        expect(block).toContain(`--design-${role}: var(--od-${role});`);
      }
    }

    // Reduced transparency overrides both canonical and legacy dialog scrim tokens on root and theme boundaries.
    expect(mediaReducedBlock).toContain('[data-theme="dark"]');
    expect(mediaReducedBlock).toContain('[data-theme="light"]');
    expect(mediaReducedBlock).toContain("--od-dialog-scrim: var(--od-scrim-solid);");
    expect(mediaReducedBlock).toContain("--motion-dialog-scrim: var(--od-dialog-scrim);");

    // `@theme` and semantic helper overrides reference canonical `--od-*` exclusively.
    expect(themeCss).not.toContain("var(--motion-");
    expect(themeCss).not.toContain("var(--design-");
    expect(themeCss).toContain("--color-accent: var(--od-action);");
    expect(themeCss).toContain("--color-accent: var(--od-focus);");
  });

  it("exposes a card surface between the dark page and floating layers", () => {
    const tokens = JSON.parse(readFileSync(path.join(pkgRoot, "tokens/tokens.json"), "utf8"));
    const { light, dark } = tokens.themes;
    expect(light.card).toBe("var(--N1)");
    expect(dark.bg).toBe("var(--N0)");
    expect(dark.card).toBe("#242424");
    expect(dark.raised).toBe("var(--N1)");
    expect(tokens.shared["floating-surface"]).toBe("var(--od-raised)");
    expect(tokens.theme["color-card"]).toBe("var(--od-card)");
  });

  it("adds a decorative border below subtle without changing the existing border scale", () => {
    const tokens = JSON.parse(readFileSync(path.join(pkgRoot, "tokens/tokens.json"), "utf8"));
    const { light, dark } = tokens.themes;
    expect(tokens.borderRoles.map((role: string) => light[role])).toEqual([
      "var(--N2)", "var(--N3)", "var(--N4)", "var(--N5)",
    ]);
    expect(tokens.borderRoles.map((role: string) => dark[role])).toEqual([
      "#282828", "var(--N1)", "var(--N2)", "var(--N4)",
    ]);
    expect(tokens.theme["color-border-faint"]).toBe("var(--od-border-faint)");
  });

  it("uses the divider colors for neutral control outlines in both themes", () => {
    const tokens = JSON.parse(readFileSync(path.join(pkgRoot, "tokens/tokens.json"), "utf8"));
    expect(tokens.themes.light["outline-border"]).toBe("var(--N3)");
    expect(tokens.themes.dark["outline-border"]).toBe("var(--N2)");
    expect(tokens.theme["color-outline-border"]).toBe("var(--od-outline-border)");
  });

  it("keeps dark semantic focus/status roles opaque and separate from translucent Figma primitives", () => {
    const tokens = JSON.parse(readFileSync(path.join(pkgRoot, "tokens/tokens.json"), "utf8"));
    for (const key of ["focus", "link", "info", "danger", "danger-ink", "error", "warning", "success"]) {
      expect(tokens.themes.dark[key]).not.toMatch(/var\(--(?:Error|Link|Warning|Success)\)/);
      expect(tokens.themes.dark[key]).not.toContain("/");
    }
    expect(tokens.theme["color-danger-ink"]).toBe("var(--od-danger-ink)");
  });

  it("keeps --od-font-display sans-serif and isolates the v33 editorial serif under --od-font-serif", () => {
    const tokens = JSON.parse(readFileSync(path.join(pkgRoot, "tokens/tokens.json"), "utf8"));
    const rendered = renderDesignTokens(tokens);
    const tokensCss = rendered["src/tokens.css"];
    const themeCss = rendered["src/theme.css"];

    expect(tokens.shared["font-display"]).toBe(tokens.shared["font-sans"]);
    expect(tokens.shared["font-display"]).toContain("Albert Sans");
    expect(tokens.shared["font-display"]).toContain("sans-serif");
    expect(tokens.shared["font-display"]).not.toContain("DM Serif");
    expect(tokens.shared["font-display"]).not.toContain("Songti");

    expect(tokens.shared["font-serif"]).toBe('"DM Serif Text", Georgia, "Songti SC", serif');
    expect(tokens.theme["font-display"]).toBe("var(--od-font-display)");
    expect(tokens.theme["font-serif"]).toBe("var(--od-font-serif)");

    expect(tokensCss).toContain(`--od-font-display: ${tokens.shared["font-display"]};`);
    expect(tokensCss).toContain("--motion-font-display: var(--od-font-display);");
    expect(tokensCss).toContain(`--od-font-serif: ${tokens.shared["font-serif"]};`);
    expect(themeCss).toContain("--font-display: var(--od-font-display);");
    expect(themeCss).toContain("--font-serif: var(--od-font-serif);");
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
