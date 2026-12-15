// @vitest-environment node
import { expect, it } from "vitest";
import { buildExportCss, buildExportJson, getColorEntries } from "../../../apps/docs/src/token-data";
import { renderDesignTokens } from "../tokens/generate.mjs";
import tokens from "../tokens/tokens.json";

it.each(["light", "dark"] as const)("keeps %s surface swatches and exports aligned with the package", (theme) => {
  const entries = getColorEntries(theme).filter((entry) => entry.group === "surface");
  const json = JSON.parse(buildExportJson());
  const css = buildExportCss().split('[data-theme="dark"]')[theme === "dark" ? 1 : 0];
  const palette = tokens.primitives.themes[theme];
  const expected = theme === "dark"
    ? [palette.N0, palette.N0, tokens.themes.dark.card, palette.N1]
    : [palette.N2, palette.N0, palette.N1, palette.N0];
  expect(entries.map((entry) => entry.hex)).toEqual(expected);
  expect(entries.map((entry) => entry.name)).toEqual(tokens.surfaceRoles.map((role) => `od-${role}`));
  const generated = renderDesignTokens(tokens)["src/tokens.css"];
  const generatedThemeBlock = generated.split(':where([data-theme="dark"]')[theme === "dark" ? 1 : 0];
  for (const role of ["shell", "bg", "card", "raised"] as const) {
    const value = tokens.themes[theme][role];
    expect(json.themes[theme][role]).toBe(value);
    expect(css).toContain(`--od-${role}: ${value};`);
    expect(generatedThemeBlock).toContain(`--od-${role}: ${value};`);
    expect(generatedThemeBlock).toContain(`--motion-${role}: var(--od-${role});`);
    expect(generatedThemeBlock).toContain(`--design-${role}: var(--od-${role});`);
  }
});
