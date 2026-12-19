import tokens from '../../../packages/open-design-ui/tokens/tokens.json';

export type ResolvedTheme = 'light' | 'dark';
export type ThemeMode = 'system' | 'light' | 'dark';

export interface TokenPrimitiveSource {
  $schemaVersion?: string;
  surfaceRoles?: readonly string[];
  borderRoles?: readonly string[];
  primitives: {
    shared: Record<string, string>;
    themes: Record<ResolvedTheme, Record<string, string>>;
  };
  themes?: Record<ResolvedTheme, Record<string, string>>;
}

export interface ColorEntry {
  name: string;
  label: string;
  group: 'surface' | 'border' | 'neutral' | 'functional' | 'brand';
  subGroup?: 'status' | 'tags';
  cssValue: string;
  /** Normalized `#RRGGBB` hex for sRGB colors, or `null` for non-sRGB formats (e.g. `oklch()`). */
  hex: string | null;
  alpha: number;
}

export interface NumericEntry {
  name: string;
  cssVar: string;
  value: number;
  usage?: string;
}

const ROLE_LABELS: Record<string, string> = {
  shell: '导航背景',
  bg: '页面背景',
  card: '卡片背景',
  raised: '浮层背景',
  'border-faint': '极弱边框',
  'border-subtle': '弱边框',
  border: '默认边框',
  'border-strong': '强边框',
};

function colorRoles(source: TokenPrimitiveSource) {
  return [
    ...(source.surfaceRoles ?? []).map((role) => ({
      role, name: `od-${role}`, group: 'surface' as const,
    })),
    ...(source.borderRoles ?? []).map((role) => ({
      role, name: `od-${role}`, group: 'border' as const,
    })),
  ];
}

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

const HEX6_RE = /^#[\da-f]{6}$/i;
const isRadiusKey = (key: string) => /^r\d+$/.test(key) || key === 'full';
const isTextKey = (key: string) => /^T\d+$/.test(key);
const isSpacingKey = (key: string) => key === 'Spacing' || /^Spacing-\d+$/.test(key);
const isNeutralKey = (key: string) => /^N\d+$/.test(key);
const isTagKey = (key: string) => /^Tags?\d+$/i.test(key);
const isBrandScaleKey = (key: string) => /^B\d+$/.test(key);

function trailingNumber(key: string): number {
  const match = key.match(/(\d+)$/);
  return match ? Number.parseInt(match[1], 10) : Number.POSITIVE_INFINITY;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function parseAlpha(raw: string | undefined): number {
  if (raw === undefined) return 1;
  const trimmed = raw.trim();
  const parsed = trimmed.endsWith('%')
    ? Number.parseFloat(trimmed) / 100
    : Number.parseFloat(trimmed);
  return Number.isFinite(parsed) ? clamp(parsed, 0, 1) : 1;
}

function toHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((channel) => clamp(Math.round(channel), 0, 255).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function hslToHex(hDeg: number, sPct: number, lPct: number): string {
  const h = (((hDeg % 360) + 360) % 360) / 360;
  const s = clamp(sPct / 100, 0, 1);
  const l = clamp(lPct / 100, 0, 1);
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t: number) => {
    const n = ((t % 1) + 1) % 1;
    if (n < 1 / 6) return p + (q - p) * 6 * n;
    if (n < 1 / 2) return q;
    if (n < 2 / 3) return p + (q - p) * (2 / 3 - n) * 6;
    return p;
  };
  return toHex(hue2rgb(h + 1 / 3) * 255, hue2rgb(h) * 255, hue2rgb(h - 1 / 3) * 255);
}

export function isColorValue(cssValue: string): boolean {
  const trimmed = cssValue.trim();
  return /^(?:#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$|(?:rgba?|hsla?|oklch)\([^)]+\)$)/i.test(
    trimmed,
  );
}

function formatColorLabel(name: string): string {
  if (COLOR_LABELS[name]) return COLOR_LABELS[name];
  const tagMatch = name.match(/^Tags?(\d+)$/i);
  if (tagMatch) return `标签 ${tagMatch[1]}`;
  return name;
}

export function parseColor(cssValue: string): { hex: string | null; alpha: number } {
  const trimmed = cssValue.trim();

  if (/^#[\da-f]{3}$/i.test(trimmed)) {
    const [r, g, b] = trimmed.slice(1).split('');
    return { hex: `#${r}${r}${g}${g}${b}${b}`.toUpperCase(), alpha: 1 };
  }
  if (/^#[\da-f]{4}$/i.test(trimmed)) {
    const [r, g, b, a] = trimmed.slice(1).split('');
    return {
      hex: `#${r}${r}${g}${g}${b}${b}`.toUpperCase(),
      alpha: Number.parseInt(`${a}${a}`, 16) / 255,
    };
  }
  if (HEX6_RE.test(trimmed)) {
    return { hex: trimmed.toUpperCase(), alpha: 1 };
  }
  if (/^#[\da-f]{8}$/i.test(trimmed)) {
    const hex = trimmed.slice(0, 7).toUpperCase();
    const alpha = Number.parseInt(trimmed.slice(7, 9), 16) / 255;
    return { hex, alpha };
  }

  const rgbMatch = trimmed.match(
    /^rgba?\(\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)\s*(?:[/,]\s*([\d.]+%?)\s*)?\)$/i,
  );
  if (rgbMatch) {
    const parseChannel = (raw: string) =>
      raw.endsWith('%') ? (Number.parseFloat(raw) / 100) * 255 : Number.parseFloat(raw);
    const r = parseChannel(rgbMatch[1]);
    const g = parseChannel(rgbMatch[2]);
    const b = parseChannel(rgbMatch[3]);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return { hex: toHex(r, g, b), alpha: parseAlpha(rgbMatch[4]) };
    }
  }

  const hslMatch = trimmed.match(
    /^hsla?\(\s*(-?[\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%\s*(?:[/,]\s*([\d.]+%?)\s*)?\)$/i,
  );
  if (hslMatch) {
    const h = Number.parseFloat(hslMatch[1]);
    const s = Number.parseFloat(hslMatch[2]);
    const l = Number.parseFloat(hslMatch[3]);
    if (Number.isFinite(h) && Number.isFinite(s) && Number.isFinite(l)) {
      return { hex: hslToHex(h, s, l), alpha: parseAlpha(hslMatch[4]) };
    }
  }

  const oklchMatch = trimmed.match(/^oklch\([^/)]*(?:\/\s*([\d.]+%?)\s*)?\)$/i);
  if (oklchMatch) {
    return { hex: null, alpha: parseAlpha(oklchMatch[1]) };
  }

  return { hex: null, alpha: 1 };
}

export function buildTokenCatalog(source: TokenPrimitiveSource) {
  const shared = source.primitives.shared;
  const primThemes = source.primitives.themes;
  const semanticThemes = source.themes;
  const roles = colorRoles(source);
  const sharedKeys = Object.keys(shared);

  const isNumericShared = (key: string) => {
    const raw = shared[key];
    return typeof raw === 'string' && !isColorValue(raw) && Number.isFinite(Number.parseFloat(raw));
  };

  const radiusKeys = sharedKeys
    .filter((k) => isRadiusKey(k) && isNumericShared(k))
    .sort((a, b) => {
      if (a === 'full') return 1;
      if (b === 'full') return -1;
      return trailingNumber(a) - trailingNumber(b);
    });

  const textKeys = sharedKeys
    .filter((k) => isTextKey(k) && isNumericShared(k))
    .sort((a, b) => trailingNumber(a) - trailingNumber(b));

  const spacingKeys = sharedKeys
    .filter((k) => isSpacingKey(k) && isNumericShared(k))
    .sort((a, b) => {
      const rank = (k: string) => (k === 'Spacing' ? 1 : trailingNumber(k));
      return rank(a) - rank(b);
    });

  const numericKeySet = new Set([...radiusKeys, ...textKeys, ...spacingKeys]);

  const brandScaleKeys = sharedKeys
    .filter((k) => !numericKeySet.has(k) && isBrandScaleKey(k))
    .sort((a, b) => trailingNumber(a) - trailingNumber(b));

  const extraSharedColorKeys = sharedKeys.filter(
    (k) => !numericKeySet.has(k) && !isBrandScaleKey(k) && isColorValue(shared[k]),
  );

  const brandKeys = [...brandScaleKeys, ...extraSharedColorKeys];

  const getColorEntries = (theme: ResolvedTheme): ColorEntry[] => {
    const palette = primThemes[theme];
    const paletteKeys = Object.keys(palette);
    const neutralKeys = paletteKeys
      .filter(isNeutralKey)
      .sort((a, b) => trailingNumber(a) - trailingNumber(b));
    const tagKeys = paletteKeys
      .filter(isTagKey)
      .sort((a, b) => trailingNumber(a) - trailingNumber(b));
    const statusKeys = paletteKeys.filter((k) => !isNeutralKey(k) && !isTagKey(k));

    const make = (
      name: string,
      group: ColorEntry['group'],
      cssValue: string,
      subGroup?: ColorEntry['subGroup'],
      labelOverride?: string,
    ): ColorEntry => {
      const { hex, alpha } = parseColor(cssValue);
      return {
        name,
        label: labelOverride ?? formatColorLabel(name),
        group,
        subGroup,
        cssValue,
        hex,
        alpha,
      };
    };

    const roleEntries: ColorEntry[] = [];
    for (const { role, name, group } of roles) {
      const value = semanticThemes?.[theme]?.[role];
      if (!value) continue;
      const resolved = value.replace(
        /^var\(--([\w-]+)\)$/,
        (full, key: string) => palette[key] ?? shared[key] ?? full,
      );
      roleEntries.push(make(name, group, resolved, undefined, ROLE_LABELS[role] ?? role));
    }

    return [
      ...roleEntries,
      ...neutralKeys.map((k) => make(k, 'neutral', palette[k])),
      ...statusKeys.map((k) => make(k, 'functional', palette[k], 'status')),
      ...tagKeys.map((k) => make(k, 'functional', palette[k], 'tags')),
      ...brandKeys.map((k) => make(k, 'brand', shared[k])),
    ];
  };

  const radiusEntries: NumericEntry[] = radiusKeys.map((name) => ({
    name,
    cssVar: `--${name}`,
    value: Number.parseFloat(shared[name]),
    usage: RADIUS_USAGE[name],
  }));

  const textEntries: NumericEntry[] = textKeys.map((name) => ({
    name,
    cssVar: `--${name}`,
    value: Number.parseFloat(shared[name]),
  }));

  const spacingEntries: NumericEntry[] = spacingKeys.map((name) => ({
    name: name.replace('-', ' '),
    cssVar: `--${name}`,
    value: Number.parseFloat(shared[name]),
  }));

  const colorCount = getColorEntries('light').length;
  const totalTokenCount = sharedKeys.length + Object.keys(primThemes.light).length + roles.length;

  return {
    getColorEntries,
    radiusEntries,
    textEntries,
    spacingEntries,
    colorCount,
    totalTokenCount,
  };
}

const catalog = buildTokenCatalog(tokens as unknown as TokenPrimitiveSource);

export const getColorEntries = catalog.getColorEntries;
export const radiusEntries = catalog.radiusEntries;
export const textEntries = catalog.textEntries;
export const spacingEntries = catalog.spacingEntries;
export const COLOR_COUNT = catalog.colorCount;
export const TOTAL_TOKEN_COUNT = catalog.totalTokenCount;

export function formatNumericRange(
  entries: readonly NumericEntry[],
  excludeFull = false,
  unit = '像素',
): string {
  const values = entries
    .filter((entry) => (!excludeFull || entry.name !== 'full') && Number.isFinite(entry.value))
    .map((entry) => entry.value);
  if (!values.length) return '';
  return `${Math.min(...values)}–${Math.max(...values)} ${unit}`;
}

const primShared = tokens.primitives.shared as Record<string, string>;
const primThemes = tokens.primitives.themes as Record<ResolvedTheme, Record<string, string>>;
const semanticThemes = tokens.themes as Record<ResolvedTheme, Record<string, string>>;

function colorTokens(theme: ResolvedTheme, format: 'css' | 'json'): Record<string, string> {
  return Object.fromEntries(
    colorRoles(tokens).map(({ role, name }) => [
      format === 'css' ? name : role, semanticThemes[theme][role],
    ]),
  );
}

function hexToRgbChannels(hex: string): [number, number, number] | null {
  if (!HEX6_RE.test(hex)) return null;
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

export function compositeColor(hex: string, alpha: number, bgHex: string): string {
  const src = hexToRgbChannels(hex);
  const base = hexToRgbChannels(bgHex);
  if (!src || !base) return hex;
  const a = clamp(alpha, 0, 1);
  return toHex(
    src[0] * a + base[0] * (1 - a),
    src[1] * a + base[1] * (1 - a),
    src[2] * a + base[2] * (1 - a),
  );
}

export function luminance(hex: string): number {
  const rgb = hexToRgbChannels(hex);
  if (!rgb) return 0;
  const channels = rgb.map((value) => {
    const v = value / 255;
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
  const fallback = theme === 'dark' ? '#121212' : '#FFFFFF';
  const raw = primThemes[theme]?.N0;
  if (!raw) return fallback;
  return parseColor(raw).hex ?? fallback;
}

export function formatColorDisplay(entry: ColorEntry): string {
  if (!entry.hex) return entry.cssValue;
  const pct = Math.round(entry.alpha * 100);
  return pct < 100 ? `${entry.hex} · ${pct}%` : entry.hex;
}

export function buildExportCss(locale: 'zh-CN' | 'en' = 'zh-CN'): string {
  const block = (map: Record<string, string>) =>
    Object.entries(map)
      .map(([k, v]) => `  --${k}: ${v};`)
      .join('\n');

  const lightAll = { ...primShared, ...primThemes.light, ...colorTokens('light', 'css') };
  const darkAll = { ...primShared, ...primThemes.dark, ...colorTokens('dark', 'css') };
  const header =
    locale === 'en'
      ? `/* Open Design · ${TOTAL_TOKEN_COUNT} design tokens (single source of truth with open-design-ui/tokens.css) */`
      : `/* 开放设计 · ${TOTAL_TOKEN_COUNT} 个设计变量（与 open-design-ui/tokens.css 保持单一信源） */`;

  return [
    header,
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
      borderRoles: tokens.borderRoles,
      themes: { light: colorTokens('light', 'json'), dark: colorTokens('dark', 'json') },
    },
    null,
    2,
  );
}
