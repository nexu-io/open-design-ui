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

function resolveColorHex(value, shared, theme, depth = 0) {
  if (depth > 8) return null;
  if (/^#[\da-f]{6}$/i.test(value)) return value;
  const match = value.match(/^var\(--motion-([\w-]+)\)$/);
  if (!match) return null;
  const next = theme[match[1]] ?? shared[match[1]];
  return next ? resolveColorHex(next, shared, theme, depth + 1) : null;
}

const allowedDeps = /^(?:react|react-dom|@base-ui\/react|cn)(?:\/|$)/;

async function main() {
  // 1. Token and icon freshness
  const tokens = await generateTokens(true);
  const iconManifest = await generateIcons({ checkOnly: true, ensureGenerated: true });

  // 2. Theme parity (light and dark must declare the exact same semantic keys)
  const lightKeys = Object.keys(tokens.themes.light).sort();
  const darkKeys = Object.keys(tokens.themes.dark).sort();
  assert.deepEqual(lightKeys, darkKeys, 'Light and dark themes must declare the exact same semantic keys');

  // 3. Zero dangling var(--*) references across tokens.json
  const definedVars = new Set([
    ...Object.keys(tokens.shared).map(k => `--motion-${k}`),
    ...lightKeys.map(k => `--motion-${k}`),
    ...Object.keys(tokens.theme).map(k => `--${k}`),
  ]);
  for (const [section, entries] of [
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

  // 4. WCAG AA contrast check on core text and button pairs in both themes
  const contrastPairs = [
    ['text', 'bg', 4.5],
    ['strong', 'bg', 4.5],
    ['text', 'panel', 4.5],
    ['on-action', 'action', 4.5],
    ['on-danger', 'danger', 4.5],
    ['on-brand', 'brand', 4.5],
  ];
  for (const mode of ['light', 'dark']) {
    const palette = tokens.themes[mode];
    for (const [fgKey, bgKey, minimum] of contrastPairs) {
      const fgRaw = palette[fgKey] ?? tokens.shared[fgKey];
      const bgRaw = palette[bgKey] ?? tokens.shared[bgKey];
      const fg = fgRaw && resolveColorHex(fgRaw, tokens.shared, palette);
      const bg = bgRaw && resolveColorHex(bgRaw, tokens.shared, palette);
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
      } else if (!allowedDeps.test(specifier)) {
        violations.push(`src/${rel}: disallowed external dependency: ${specifier}`);
      }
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

  assert.ok(manifest.exports['./icons'], 'Missing package.json export for ./icons');
  assert.equal(manifest.exports['./icons/manifest.json'], './icons-manifest.json');

  console.log(
    `Checks passed: ${Object.keys(tokens.shared).length} shared tokens, ${lightKeys.length} light/dark pairs, ${registry.items.length} registered components, ${iconManifest.count} icons (remixicon@${iconManifest.version}).`,
  );
}

await main();
