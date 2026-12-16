import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { generateTokens } from '../tokens/generate.mjs';
import { generateIcons } from '../icons/generate.mjs';

const pkgRoot = fileURLToPath(new URL('../', import.meta.url));
const repoRoot = path.resolve(pkgRoot, '../..');

function luminance(hex) {
  const channels = hex.slice(1).match(/../g).map(pair => {
    const v = Number.parseInt(pair, 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrastRatio(fgHex, bgHex) {
  const l1 = luminance(fgHex);
  const l2 = luminance(bgHex);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function compositeOver(fgRgb, alpha, bgHex) {
  const bg = bgHex.slice(1).match(/../g).map(pair => Number.parseInt(pair, 16));
  return `#${fgRgb
    .map((channel, index) => Math.round(channel * alpha + bg[index] * (1 - alpha)).toString(16).padStart(2, '0'))
    .join('')}`;
}

function resolveColorHex(value, lookup, fallbackBgHex = null, depth = 0) {
  if (depth > 10 || !value) return null;
  if (/^#[\da-f]{6}$/i.test(value)) return value;
  const rgbAlpha = value.match(/^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\/\s*([\d.]+)\s*\)$/i);
  if (rgbAlpha && fallbackBgHex) {
    const channels = [Number(rgbAlpha[1]), Number(rgbAlpha[2]), Number(rgbAlpha[3])];
    return compositeOver(channels, Number(rgbAlpha[4]), fallbackBgHex);
  }
  const match = value.match(/^var\((--[\w-]+)\)$/);
  if (!match) return null;
  const next = lookup.get(match[1]);
  return next ? resolveColorHex(next, lookup, fallbackBgHex, depth + 1) : null;
}

const allowedDeps = /^(?:react|react-dom|@base-ui\/react|cn)(?:\/|$)/;

async function main() {
  // 1. Token and icon freshness
  const tokens = await generateTokens(true);
  const iconManifest = await generateIcons({ checkOnly: true, ensureGenerated: true });

  // 2. Theme parity (light and dark must declare the exact same primitive & semantic keys)
  const primShared = tokens.primitives?.shared ?? {};
  const primLight = tokens.primitives?.themes?.light ?? {};
  const primDark = tokens.primitives?.themes?.dark ?? {};
  assert.deepEqual(
    Object.keys(primLight).sort(),
    Object.keys(primDark).sort(),
    'Light and dark primitive themes must declare the exact same keys',
  );
  const lightKeys = Object.keys(tokens.themes.light).sort();
  const darkKeys = Object.keys(tokens.themes.dark).sort();
  assert.deepEqual(lightKeys, darkKeys, 'Light and dark themes must declare the exact same semantic keys');

  for (const role of tokens.surfaceRoles) {
    assert.ok(lightKeys.includes(role), `Unknown design surface ${role}`);
  }

  // 3. Zero dangling var(--*) references across tokens.json (enforce canonical --od-* inside tokens.json)
  const definedVars = new Set([
    ...Object.keys(primShared).map(k => `--${k}`),
    ...Object.keys(primLight).map(k => `--${k}`),
    ...Object.keys(tokens.shared).map(k => `--od-${k}`),
    ...lightKeys.map(k => `--od-${k}`),
    ...Object.keys(tokens.theme).map(k => `--${k}`),
  ]);
  for (const [section, entries] of [
    ['primitives.shared', primShared],
    ['primitives.themes.light', primLight],
    ['primitives.themes.dark', primDark],
    ['shared', tokens.shared],
    ['themes.light', tokens.themes.light],
    ['themes.dark', tokens.themes.dark],
    ['theme', tokens.theme],
  ]) {
    for (const [name, value] of Object.entries(entries)) {
      for (const match of String(value).matchAll(/var\(\s*(--[\w-]+)/g)) {
        assert.ok(definedVars.has(match[1]), `${section}.${name} references undefined variable ${match[1]}`);
      }
    }
  }

  // 4. WCAG AA contrast check on core text, focus, status, and button pairs in both themes
  const contrastPairs = [
    ['text', 'bg', 4.5],
    ['text', 'raised', 4.5],
    ['strong', 'bg', 4.5],
    ['text', 'panel', 4.5],
    ['text', 'card', 4.5],
    ['on-action', 'action', 4.5],
    ['on-danger', 'danger', 4.5],
    ['on-brand', 'brand', 4.5],
    ['link', 'bg', 4.5],
    ['link', 'panel', 4.5],
    ['link', 'card', 4.5],
    ['focus', 'bg', 3.0],
    ['focus', 'panel', 3.0],
    ['focus', 'card', 3.0],
    ['danger-ink', 'bg', 4.5],
    ['danger-ink', 'panel', 4.5],
    ['danger-ink', 'card', 4.5],
    ['danger-ink', 'danger-soft', 4.5],
    ['warning', 'bg', 4.5],
    ['warning', 'panel', 4.5],
    ['warning', 'card', 4.5],
    ['warning', 'warning-soft', 4.5],
    ['success', 'bg', 4.5],
    ['success', 'panel', 4.5],
    ['success', 'card', 4.5],
  ];
  for (const mode of ['light', 'dark']) {
    const palette = tokens.themes[mode];
    const primPalette = mode === 'light' ? primLight : primDark;
    const lookup = new Map([
      ...Object.entries(primShared).map(([k, v]) => [`--${k}`, v]),
      ...Object.entries(primPalette).map(([k, v]) => [`--${k}`, v]),
      ...Object.entries(tokens.shared).map(([k, v]) => [`--od-${k}`, v]),
      ...Object.entries(palette).map(([k, v]) => [`--od-${k}`, v]),
    ]);
    const pageBgHex = resolveColorHex(palette.bg, lookup);
    assert.ok(pageBgHex, `Cannot resolve ${mode} page bg hex`);
    // Ensure filled danger button surface stays opaque in both themes
    assert.ok(
      resolveColorHex(palette.danger, lookup, null),
      `${mode} danger fill must resolve to an opaque hex color (got ${palette.danger})`,
    );
    for (const [fgKey, bgKey, minimum] of contrastPairs) {
      const fgRaw = palette[fgKey] ?? tokens.shared[fgKey];
      const bgRaw = palette[bgKey] ?? tokens.shared[bgKey];
      const bg = bgRaw && resolveColorHex(bgRaw, lookup, pageBgHex);
      const fg = fgRaw && resolveColorHex(fgRaw, lookup, bg ?? pageBgHex);
      assert.ok(fg && bg, `Cannot resolve hex colors for ${mode} contrast pair ${fgKey}/${bgKey}`);
      const ratio = contrastRatio(fg, bg);
      assert.ok(ratio >= minimum, `${mode} contrast ${fgKey} (${fg}) on ${bgKey} (${bg}) is ${ratio.toFixed(2)} (< ${minimum})`);
    }
  }

  // 5. Source import boundaries inside packages/open-design-ui/src
  const srcDir = path.join(pkgRoot, 'src');
  const srcFiles = (await readdir(srcDir, { recursive: true }))
    .filter(name => /\.(?:ts|tsx)$/.test(name))
    .map(name => name.split(path.sep).join('/'));
  const violations = [];
  for (const rel of srcFiles) {
    const abs = path.join(srcDir, rel);
    const content = await readFile(abs, 'utf8');
    // Disallow raw hex/rgb/hsl literals in component TS/TSX source
    if (/#[\da-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(content)) {
      violations.push(`src/${rel}: UI colors must come from semantic tokens, not raw color literals.`);
    }
    const isIconModule = rel === 'icons.ts' || rel.startsWith('icons/');
    const isInspectorModule = rel === 'inspector.tsx' || rel.startsWith('inspector/');
    for (const { fileName: specifier } of ts.preProcessFile(content, true, true).importedFiles) {
      if (specifier.startsWith('.')) {
        const resolved = path.resolve(path.dirname(abs), specifier.replace(/\.js$/, ''));
        if (!resolved.startsWith(srcDir + path.sep)) {
          violations.push(`src/${rel}: relative import escapes src/: ${specifier}`);
        } else if (
          !isIconModule &&
          (resolved === path.join(srcDir, 'icons') || resolved.startsWith(path.join(srcDir, 'icons') + path.sep))
        ) {
          violations.push(`src/${rel}: core controls and index must not import icon modules (${specifier}).`);
        }
      } else if (
        !allowedDeps.test(specifier) &&
        !(isInspectorModule && specifier === 'open-design-ui/registry.json')
      ) {
        violations.push(`src/${rel}: disallowed external dependency: ${specifier}`);
      }
    }
  }
  const cssFiles = (await readdir(srcDir, { recursive: true }))
    .filter(name => /\.css$/.test(name) && !/^(?:tokens|theme)\.css$/.test(name))
    .map(name => name.split(path.sep).join('/'));
  for (const rel of cssFiles) {
    const content = await readFile(path.join(srcDir, rel), 'utf8');
    if (/#[\da-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(content)) {
      violations.push(`src/${rel}: component CSS must use semantic tokens, not raw color literals.`);
    }
  }
  assert.deepEqual(violations, [], 'Library source boundary violations');

  // 6. Registry <-> package.json exports <-> docs catalog parity
  const manifest = JSON.parse(await readFile(path.join(pkgRoot, 'package.json'), 'utf8'));
  const registry = JSON.parse(await readFile(path.join(pkgRoot, 'registry.json'), 'utf8'));
  assert.equal(registry.name, manifest.name);
  const docsExamples = await readFile(path.join(repoRoot, 'apps/docs/src/examples.tsx'), 'utf8');

  for (const item of registry.items) {
    assert.match(item.name, /^[a-z][a-z0-9-]*$/, `Invalid component name: ${item.name}`);
    assert.equal(item.import, `${manifest.name}/${item.name}`);
    assert.ok(manifest.exports[`./${item.name}`], `Missing package.json export for ./${item.name}`);
    await readFile(path.resolve(pkgRoot, item.source), 'utf8');
    for (const fileEntry of item.files ?? []) {
      await readFile(path.resolve(pkgRoot, fileEntry.path), 'utf8');
    }
    assert.ok(
      item.adoption?.mode === 'enforced' || (item.adoption?.mode === 'opt-in' && item.adoption.review?.trim()),
      `registry.json: ${item.name} must declare adoption.mode ("enforced" or "opt-in" with a review note)`,
    );
    const keyPattern = new RegExp(`(?:['"]${item.name}['"]|\\b${item.name})\\s*:`);
    assert.ok(keyPattern.test(docsExamples), `apps/docs/src/examples.tsx is missing documentation for "${item.name}"`);
  }

  assert.deepEqual(manifest.exports['./inspector'], {
    types: './dist/inspector.d.ts',
    import: './dist/inspector.js',
  });
  assert.ok(manifest.exports['./icons'], 'Missing package.json export for ./icons');
  assert.equal(manifest.exports['./icons/manifest.json'], './icons-manifest.json');
  assert.deepEqual(manifest.exports['./icons/*'], {
    types: './dist/icons/icon-entry.d.ts',
    import: './dist/icons/*.js',
  });
  assert.equal(manifest.exports['./tokens.json'], './tokens/tokens.json');

  console.log(
    `Checks passed: ${Object.keys(tokens.shared).length} shared tokens, ${lightKeys.length} light/dark pairs, ${registry.items.length} registered components, ${iconManifest.count} icons (remixicon@${iconManifest.version}).`,
  );
}

await main();
