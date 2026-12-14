import { describe, expect, it } from 'vitest';
import tokens from '../../../packages/open-design-ui/tokens/tokens.json';
import {
  buildExportCss,
  buildExportJson,
  buildTokenCatalog,
  COLOR_COUNT,
  compositeColor,
  formatColorDisplay,
  formatNumericRange,
  getColorEntries,
  isColorValue,
  luminance,
  parseColor,
  radiusEntries,
  spacingEntries,
  textEntries,
  TOTAL_TOKEN_COUNT,
  type TokenPrimitiveSource,
} from '../src/token-data';

describe('docs dynamic token catalog', () => {
  it('derives all entries and invariants dynamically from packages/open-design-ui/tokens/tokens.json', () => {
    const lightColors = getColorEntries('light');
    const darkColors = getColorEntries('dark');
    const themeLightKeys = Object.keys(tokens.primitives.themes.light);

    expect(lightColors.length).toBe(COLOR_COUNT);
    expect(lightColors.map((c) => c.name)).toEqual(darkColors.map((c) => c.name));
    // Every themed primitive, surface and border role appears in the color catalog.
    const colorNameSet = new Set(lightColors.map((c) => c.name));
    for (const key of themeLightKeys) {
      expect(colorNameSet.has(key)).toBe(true);
    }
    for (const role of tokens.surfaceRoles) {
      expect(colorNameSet.has(`design-${role}`)).toBe(true);
    }
    for (const role of tokens.borderRoles) {
      expect(colorNameSet.has(`motion-${role}`)).toBe(true);
    }

    // Numeric scales stay strictly ordered, with `full` always last in radius.
    const numericRadius = radiusEntries.filter((r) => r.name !== 'full').map((r) => r.value);
    expect([...numericRadius].sort((a, b) => a - b)).toEqual(numericRadius);
    expect(radiusEntries[radiusEntries.length - 1]?.name).toBe('full');
    expect(formatNumericRange(radiusEntries, true)).toBe(
      `${Math.min(...numericRadius)}–${Math.max(...numericRadius)} 像素`,
    );

    const textVals = textEntries.map((t) => t.value);
    expect([...textVals].sort((a, b) => a - b)).toEqual(textVals);
    expect(formatNumericRange(textEntries)).toBe(
      `${Math.min(...textVals)}–${Math.max(...textVals)} 像素`,
    );

    const spacingVals = spacingEntries.map((s) => s.value);
    expect([...spacingVals].sort((a, b) => a - b)).toEqual(spacingVals);
    expect(formatNumericRange(spacingEntries)).toBe(
      `${Math.min(...spacingVals)}–${Math.max(...spacingVals)} 像素`,
    );

    expect(TOTAL_TOKEN_COUNT).toBe(
      Object.keys(tokens.primitives.shared).length +
        themeLightKeys.length +
        tokens.surfaceRoles.length +
        tokens.borderRoles.length,
    );
  });

  it('shows borders from faint to strong and exports the themed values', () => {
    const borders = (theme: 'light' | 'dark') =>
      getColorEntries(theme).filter((entry) => entry.group === 'border');
    expect(borders('dark').map((entry) => entry.name)).toEqual(tokens.borderRoles.map((role) => `motion-${role}`));
    expect(borders('dark').map((entry) => entry.hex)).toEqual(['#282828', '#353535', '#494949', '#848484']);
    expect(borders('light')[0].hex).toBe(tokens.primitives.themes.light.N2);
    const css = buildExportCss();
    expect(css).toContain('--motion-border-faint: var(--N2);');
    expect(css).toContain('--motion-border-faint: #282828;');
    const exported = JSON.parse(buildExportJson());
    expect(exported.borderRoles).toEqual(tokens.borderRoles);
    expect(buildTokenCatalog(exported).getColorEntries('dark')).toEqual(getColorEntries('dark'));
  });

  it('automatically classifies newly added colors (including uppercase R-scale), surfaces, and scales without collisions', () => {
    const extended = structuredClone(tokens) as unknown as TokenPrimitiveSource;
    extended.surfaceRoles = [...(extended.surfaceRoles ?? []), 'canvas-alt'];
    extended.themes!.light['canvas-alt'] = 'var(--N2)';
    extended.themes!.dark['canvas-alt'] = '#1C1C1C';
    extended.primitives.shared.r999 = '48px';
    extended.primitives.shared.T999 = '64px';
    extended.primitives.shared['Spacing-999'] = '48px';
    extended.primitives.shared.B999 = '#072108';
    extended.primitives.shared.R1 = '#FFF1F0';
    extended.primitives.shared.GoldAccent = '#EAB308';
    extended.primitives.themes.light.N999 = '#050505';
    extended.primitives.themes.dark.N999 = '#F2F2F2';
    extended.primitives.themes.light.CustomInfo = 'hsl(199, 89%, 48%)';
    extended.primitives.themes.dark.CustomInfo = 'rgba(14, 165, 233, 0.75)';
    extended.primitives.themes.light.Tags999 = '#FF4D94';
    extended.primitives.themes.dark.Tags999 = '#FF4D94A6';
    extended.primitives.themes.light.OklchSwatch = 'oklch(72% 0.16 250 / 0.5)';
    extended.primitives.themes.dark.OklchSwatch = 'oklch(72% 0.16 250 / 0.5)';

    const next = buildTokenCatalog(extended);
    expect(next.totalTokenCount).toBe(TOTAL_TOKEN_COUNT + 11);
    expect(next.radiusEntries.map((r) => r.name).slice(-2)).toEqual(['r999', 'full']);
    // Uppercase `R1` color scale must NOT be misclassified as a radius token.
    expect(next.radiusEntries.some((r) => r.name === 'R1')).toBe(false);
    expect(next.textEntries[next.textEntries.length - 1]).toEqual({
      name: 'T999',
      cssVar: '--T999',
      value: 64,
    });
    expect(next.spacingEntries[next.spacingEntries.length - 1]).toEqual({
      name: 'Spacing 999',
      cssVar: '--Spacing-999',
      value: 48,
    });

    const darkColors = next.getColorEntries('dark');
    expect(darkColors.find((c) => c.name === 'design-canvas-alt')).toMatchObject({
      group: 'surface',
      hex: '#1C1C1C',
    });
    expect(darkColors.filter((c) => c.group === 'neutral').at(-1)?.name).toBe('N999');
    expect(darkColors.find((c) => c.name === 'CustomInfo')).toMatchObject({
      group: 'functional',
      subGroup: 'status',
      hex: '#0EA5E9',
      alpha: 0.75,
    });
    expect(darkColors.find((c) => c.name === 'Tags999')).toMatchObject({
      group: 'functional',
      subGroup: 'tags',
      label: '标签 999',
      hex: '#FF4D94',
    });
    expect(darkColors.find((c) => c.name === 'B999')?.group).toBe('brand');
    expect(darkColors.find((c) => c.name === 'R1')?.group).toBe('brand');
    expect(darkColors.find((c) => c.name === 'GoldAccent')?.group).toBe('brand');

    const oklchEntry = darkColors.find((c) => c.name === 'OklchSwatch')!;
    expect(oklchEntry.hex).toBeNull();
    expect(oklchEntry.alpha).toBe(0.5);
    expect(formatColorDisplay(oklchEntry)).toBe('oklch(72% 0.16 250 / 0.5)');
  });

  it('parses hex, rgb/rgba, hsl/hsla, oklch, and guards invalid/clamped values safely', () => {
    expect(isColorValue('#abc')).toBe(true);
    expect(isColorValue('#abcd')).toBe(true);
    expect(isColorValue('#12345')).toBe(false);
    expect(isColorValue('#abcxyz')).toBe(false);

    expect(parseColor('#abc')).toEqual({ hex: '#AABBCC', alpha: 1 });
    expect(parseColor('#f008').hex).toBe('#FF0000');
    expect(parseColor('#f008').alpha).toBeCloseTo(136 / 255, 4);
    expect(parseColor('#1f68fe')).toEqual({ hex: '#1F68FE', alpha: 1 });
    expect(parseColor('#1F68FE80').hex).toBe('#1F68FE');
    expect(parseColor('#1F68FE80').alpha).toBeCloseTo(128 / 255, 4);
    expect(parseColor('rgb(222 46 3 / 0.65)')).toEqual({ hex: '#DE2E03', alpha: 0.65 });
    expect(parseColor('rgba(31, 104, 254, 150%)')).toEqual({ hex: '#1F68FE', alpha: 1 });
    expect(parseColor('hsl(120 100% 50% / 50%)')).toEqual({ hex: '#00FF00', alpha: 0.5 });
    expect(parseColor('oklch(70% 0.15 240 / 0.8)')).toEqual({ hex: null, alpha: 0.8 });

    // Non-6-digit hex inputs degrade safely without throwing or returning NaN.
    expect(compositeColor('#000000', 1.5, '#FFFFFF')).toBe('#000000');
    expect(Number.isFinite(luminance('#invalid'))).toBe(true);
  });
});
