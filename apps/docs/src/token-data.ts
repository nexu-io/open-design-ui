import tokens from '../../../packages/open-design-ui/tokens/tokens.json';

export type ResolvedTheme = 'light' | 'dark';
export type ThemeMode = 'system' | 'light' | 'dark';

export interface ColorEntry {
  name: string;
  label: string;
  group: 'surface' | 'neutral' | 'functional' | 'brand';
  subGroup?: 'status' | 'tags';
  cssValue: string;
  hex: string;
  alpha: number;
}

export interface NumericEntry {
  name: string;
  cssVar: string;
  value: number;
  usage?: string;
}

const SURFACES = [
  ['shell', '导航背景'],
  ['bg', '页面背景'],
  ['card', '卡片背景'],
  ['raised', '浮层背景'],
] as const;

const COLOR_LABELS: Record<string, string> = {
  Error: '错误',
  Link: '链接',
  Warning: '警告',
  Success: '成功',
  Tags1: '标签一',
  Tags2: '标签二',
  Tags3: '标签三',
  Tags4: '标签四',
};

const RADIUS_USAGE: Record<string, string> = {
  r3: '外层卡片及其内卡片',
  r4: '最外层卡片圆角',
};

const NEUTRAL_KEYS = ['N0', 'N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8', 'N9', 'N10', 'N11'] as const;
const STATUS_KEYS = ['Error', 'Link', 'Warning', 'Success'] as const;
const TAG_KEYS = ['Tags1', 'Tags2', 'Tags3', 'Tags4'] as const;
const BRAND_KEYS = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10'] as const;
const RADIUS_KEYS = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8', 'r9', 'full'] as const;
const TEXT_KEYS = ['T0', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10'] as const;
const SPACING_KEYS = [
  'Spacing',
  'Spacing-2',
  'Spacing-3',
  'Spacing-4',
  'Spacing-5',
  'Spacing-6',
  'Spacing-7',
  'Spacing-8',
  'Spacing-9',
  'Spacing-10',
  'Spacing-11',
] as const;

const primShared = tokens.primitives.shared as Record<string, string>;
const primThemes = tokens.primitives.themes as Record<ResolvedTheme, Record<string, string>>;

function parseColor(cssValue: string): { hex: string; alpha: number } {
  if (/^#[\da-f]{6}$/i.test(cssValue)) {
    return { hex: cssValue.toUpperCase(), alpha: 1 };
  }
  const match = cssValue.match(/^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\/\s*([\d.]+)\s*\)$/i);
  if (match) {
    const hex =
      '#' +
      [Number(match[1]), Number(match[2]), Number(match[3])]
        .map((n) => n.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase();
    return { hex, alpha: Number(match[4]) };
  }
  return { hex: '#000000', alpha: 1 };
}

export function getColorEntries(theme: ResolvedTheme): ColorEntry[] {
  const palette = primThemes[theme];
  const make = (
    name: string,
    group: ColorEntry['group'],
    cssValue: string,
    subGroup?: ColorEntry['subGroup'],
  ): ColorEntry => {
    const { hex, alpha } = parseColor(cssValue);
    return {
      name,
      label: COLOR_LABELS[name] ?? name,
      group,
      subGroup,
      cssValue,
      hex,
      alpha,
    };
  };

  return [
    ...SURFACES.map(([role, label]) => {
      const value = tokens.themes[theme][role];
      const color = value.replace(/^var\(--(N\d+)\)$/, (_, key: string) => palette[key]);
      return { ...make(`design-${role}`, 'surface', color), label };
    }),
    ...NEUTRAL_KEYS.map((k) => make(k, 'neutral', palette[k])),
    ...STATUS_KEYS.map((k) => make(k, 'functional', palette[k], 'status')),
    ...TAG_KEYS.map((k) => make(k, 'functional', palette[k], 'tags')),
    ...BRAND_KEYS.map((k) => make(k, 'brand', primShared[k])),
  ];
}

export const radiusEntries: NumericEntry[] = RADIUS_KEYS.map((name) => ({
  name,
  cssVar: `--${name}`,
  value: Number.parseInt(primShared[name], 10),
  usage: RADIUS_USAGE[name],
}));

export const textEntries: NumericEntry[] = TEXT_KEYS.map((name) => ({
  name,
  cssVar: `--${name}`,
  value: Number.parseInt(primShared[name], 10),
}));

export const spacingEntries: NumericEntry[] = SPACING_KEYS.map((name) => ({
  name: name.replace('-', ' '),
  cssVar: `--${name}`,
  value: Number.parseInt(primShared[name], 10),
}));

export const TOTAL_TOKEN_COUNT =
  Object.keys(primShared).length + Object.keys(primThemes.light).length + SURFACES.length;

function surfaceTokens(theme: ResolvedTheme, prefix = '') {
  return Object.fromEntries(SURFACES.map(([role]) => [prefix + role, tokens.themes[theme][role]]));
}

export function compositeColor(hex: string, alpha: number, bgHex: string): string {
  const base = bgHex.slice(1).match(/../g)!.map((x) => Number.parseInt(x, 16));
  const src = hex.slice(1).match(/../g)!.map((x) => Number.parseInt(x, 16));
  return (
    '#' +
    src
      .map((c, i) => Math.round(c * alpha + base[i] * (1 - alpha)).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function luminance(hex: string): number {
  const channels = hex
    .slice(1)
    .match(/../g)!
    .map((pair) => {
      const v = Number.parseInt(pair, 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = luminance(hexA);
  const l2 = luminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function getPageBackgroundHex(theme: ResolvedTheme): string {
  return primThemes[theme].N0;
}

export function formatColorDisplay(entry: ColorEntry): string {
  const pct = Math.round(entry.alpha * 100);
  return pct < 100 ? `${entry.hex} · ${pct}%` : entry.hex;
}

export function buildExportCss(): string {
  const block = (map: Record<string, string>) =>
    Object.entries(map)
      .map(([k, v]) => `  --${k}: ${v};`)
      .join('\n');

  const lightAll = { ...primShared, ...primThemes.light, ...surfaceTokens('light', 'design-') };
  const darkAll = { ...primShared, ...primThemes.dark, ...surfaceTokens('dark', 'design-') };

  return [
    `/* 开放设计 · ${TOTAL_TOKEN_COUNT} 个设计变量（与 open-design-ui/tokens.css 保持单一信源） */`,
    ':root {',
    block(lightAll),
    '}',
    '',
    '[data-theme="dark"] {',
    block(darkAll),
    '}',
    '',
  ].join('\n');
}

export function buildExportJson(): string {
  return JSON.stringify(
    {
      name: 'Open Design UI',
      schemaVersion: tokens.$schemaVersion,
      primitives: tokens.primitives,
      surfaceRoles: tokens.surfaceRoles,
      themes: { light: surfaceTokens('light'), dark: surfaceTokens('dark') },
    },
    null,
    2,
  );
}
