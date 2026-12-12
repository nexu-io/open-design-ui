import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const getPackageRoot = () => fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);

const compareCodeUnits = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

const ALLOWED_TAGS = new Set([
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
]);

const ALLOWED_ATTRS = new Map([
  ['d', 'd'],
  ['cx', 'cx'],
  ['cy', 'cy'],
  ['r', 'r'],
  ['rx', 'rx'],
  ['ry', 'ry'],
  ['x', 'x'],
  ['y', 'y'],
  ['x1', 'x1'],
  ['y1', 'y1'],
  ['x2', 'x2'],
  ['y2', 'y2'],
  ['width', 'width'],
  ['height', 'height'],
  ['points', 'points'],
  ['fill', 'fill'],
  ['stroke', 'stroke'],
  ['fill-rule', 'fillRule'],
  ['clip-rule', 'clipRule'],
  ['opacity', 'opacity'],
  ['fill-opacity', 'fillOpacity'],
  ['stroke-opacity', 'strokeOpacity'],
  ['stroke-width', 'strokeWidth'],
  ['stroke-linecap', 'strokeLinecap'],
  ['stroke-linejoin', 'strokeLinejoin'],
  ['stroke-miterlimit', 'strokeMiterlimit'],
  ['transform', 'transform'],
]);

const ALLOWED_ROOT_META_ATTRS = new Set(['viewBox', 'xmlns', 'width', 'height']);
const INHERITABLE_ROOT_ATTRS = new Set([
  'fill',
  'stroke',
  'fill-rule',
  'clip-rule',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
]);

const ALLOWED_COLOR_VALUES = new Set(['none', 'currentColor']);
const RAW_COLOR_PATTERN = /#[\da-f]{3,8}\b|\brgba?\(|\bhsla?\(/i;

function toPascalCase(kebab) {
  return kebab
    .split('-')
    .map((segment) => (segment ? segment[0].toUpperCase() + segment.slice(1) : ''))
    .join('');
}

function inferStyle(name) {
  if (name.endsWith('-line')) return 'line';
  if (name.endsWith('-fill')) return 'fill';
  return 'solid';
}

function parseAttributes(attrText, fileLabel, contextLabel) {
  const result = [];
  const attrRe = /\s*([a-zA-Z_:][a-zA-Z0-9:._-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/y;
  let pos = 0;
  while (pos < attrText.length) {
    const rest = attrText.slice(pos);
    if (/^\s*$/.test(rest)) break;
    attrRe.lastIndex = pos;
    const match = attrRe.exec(attrText);
    assert.ok(
      match,
      `${fileLabel}: malformed or unquoted attribute in ${contextLabel} near "${rest.trim().slice(0, 40)}"`,
    );
    const [, name, doubleQuoted, singleQuoted] = match;
    result.push([name, doubleQuoted ?? singleQuoted]);
    pos = attrRe.lastIndex;
  }
  return result;
}

export function parseIconSvg(rawSvg, fileLabel) {
  const cleaned = rawSvg
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();

  assert.ok(!RAW_COLOR_PATTERN.test(cleaned), `${fileLabel}: raw color literals are forbidden; use currentColor or none`);
  assert.ok(!/\bon[a-z]+\s*=/i.test(cleaned), `${fileLabel}: event handler attributes are forbidden`);

  const rootMatch = cleaned.match(/^<svg\b([^>]*)>([\s\S]*)<\/svg\s*>$/i);
  assert.ok(rootMatch, `${fileLabel}: expected a single root <svg> element`);

  const [, rootAttrText, innerRaw] = rootMatch;
  let viewBox = '';
  const inheritedAttrs = {};

  for (const [attrName, attrValue] of parseAttributes(rootAttrText, fileLabel, '<svg>')) {
    if (attrName === 'viewBox') {
      viewBox = attrValue.trim();
      continue;
    }
    if (ALLOWED_ROOT_META_ATTRS.has(attrName)) continue;
    if (INHERITABLE_ROOT_ATTRS.has(attrName)) {
      if (attrName === 'fill' || attrName === 'stroke') {
        assert.ok(
          ALLOWED_COLOR_VALUES.has(attrValue),
          `${fileLabel}: <svg> "${attrName}" must be "currentColor" or "none", got "${attrValue}"`,
        );
      }
      // IconBase defaults `<svg fill="currentColor">`, so only propagate root presentation overrides
      // that differ from that default (e.g. Figma/stroke icons with `fill="none" stroke="currentColor"`).
      if (!(attrName === 'fill' && attrValue === 'currentColor')) {
        inheritedAttrs[ALLOWED_ATTRS.get(attrName)] = attrValue;
      }
      continue;
    }
    assert.fail(`${fileLabel}: unsupported attribute "${attrName}" on <svg>`);
  }

  assert.ok(viewBox, `${fileLabel}: <svg> must declare a viewBox`);

  const inner = innerRaw.trim();
  assert.ok(inner.length > 0, `${fileLabel}: <svg> contains no vector elements`);
  assert.ok(!/<(?:script|style|foreignObject|image|use|defs|filter)\b/i.test(inner), `${fileLabel}: unsupported SVG element`);

  const nodes = [];
  const openTagRe = /\s*<([a-zA-Z][a-zA-Z0-9-]*)([^>]*?)\s*(\/?)>/y;
  let pos = 0;

  while (pos < inner.length) {
    if (/^\s*$/.test(inner.slice(pos))) break;
    openTagRe.lastIndex = pos;
    const match = openTagRe.exec(inner);
    assert.ok(
      match,
      `${fileLabel}: unexpected markup or stray text near "${inner.slice(pos).trim().slice(0, 40)}"`,
    );

    const [, rawTag, attrText, selfClosing] = match;
    const tag = rawTag.toLowerCase();
    assert.ok(ALLOWED_TAGS.has(tag), `${fileLabel}: unsupported element <${tag}>`);
    pos = openTagRe.lastIndex;

    if (!selfClosing) {
      const closeRe = new RegExp(`\\s*</${tag}\\s*>`, 'iy');
      closeRe.lastIndex = pos;
      const closeMatch = closeRe.exec(inner);
      assert.ok(
        closeMatch,
        `${fileLabel}: expected empty closing tag </${tag}> (nested elements or text are not supported)`,
      );
      pos = closeRe.lastIndex;
    }

    const attrs = { ...inheritedAttrs };
    for (const [attrName, attrValue] of parseAttributes(attrText, fileLabel, `<${tag}>`)) {
      const mapped = ALLOWED_ATTRS.get(attrName);
      assert.ok(mapped, `${fileLabel}: unsupported attribute "${attrName}" on <${tag}>`);
      if (attrName === 'fill' || attrName === 'stroke') {
        assert.ok(
          ALLOWED_COLOR_VALUES.has(attrValue),
          `${fileLabel}: "${attrName}" must be "currentColor" or "none", got "${attrValue}"`,
        );
      }
      attrs[mapped] = attrValue;
    }

    nodes.push([tag, attrs]);
  }

  assert.ok(nodes.length > 0, `${fileLabel}: no vector primitives parsed`);

  // Fast path: single `<path d="...">` with no extra attributes (all 3,229 Remix Icons).
  if (
    nodes.length === 1 &&
    nodes[0][0] === 'path' &&
    Object.keys(nodes[0][1]).length === 1 &&
    typeof nodes[0][1].d === 'string'
  ) {
    return { viewBox, content: nodes[0][1].d };
  }

  return { viewBox, content: nodes };
}

function renderManifestJson(manifest) {
  const lines = [
    '{',
    `  "source": ${JSON.stringify(manifest.source)},`,
    `  "version": ${JSON.stringify(manifest.version)},`,
    `  "license": ${JSON.stringify(manifest.license)},`,
    `  "count": ${manifest.count},`,
    `  "categories": ${JSON.stringify(manifest.categories)},`,
    '  "icons": [',
  ];
  manifest.icons.forEach((entry, index) => {
    const comma = index < manifest.icons.length - 1 ? ',' : '';
    lines.push(`    ${JSON.stringify(entry)}${comma}`);
  });
  lines.push('  ]');
  lines.push('}');
  return `${lines.join('\n')}\n`;
}

function renderGeneratedTs(records, version) {
  const lines = [
    `/*! Remix Icon ${version} | Copyright (c) 2017-2026 Remix Design | Remix Icon License v1.0 (see remix-icon-LICENSE.txt) */`,
    '/* Generated by `npm run icons:generate`. Do not edit by hand. */',
    'import { createIcon, type IconComponent } from "./icon-base.js";',
    '',
  ];
  for (const record of records) {
    const contentArg = JSON.stringify(record.content);
    const args =
      record.viewBox === '0 0 24 24'
        ? `${JSON.stringify(record.export)}, ${JSON.stringify(record.name)}, ${contentArg}`
        : `${JSON.stringify(record.export)}, ${JSON.stringify(record.name)}, ${contentArg}, ${JSON.stringify(record.viewBox)}`;
    lines.push(`export const ${record.export}: IconComponent = /* @__PURE__ */ createIcon(${args});`);
  }
  return `${lines.join('\n')}\n`;
}

export async function collectIcons(packageRoot = getPackageRoot()) {
  const remixPkgPath = require.resolve('remixicon/package.json');
  const remixRoot = path.dirname(remixPkgPath);
  const remixPkg = JSON.parse(await readFile(remixPkgPath, 'utf8'));
  const remixIconsRoot = path.join(remixRoot, 'icons');

  const records = [];
  const seenExports = new Map();
  const seenNames = new Map();
  const categorySet = new Set();

  const remixCategories = (await readdir(remixIconsRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort(compareCodeUnits);

  for (const category of remixCategories) {
    categorySet.add(category);
    const categoryDir = path.join(remixIconsRoot, category);
    const files = (await readdir(categoryDir))
      .filter((file) => file.endsWith('.svg'))
      .sort(compareCodeUnits);

    for (const file of files) {
      const name = file.slice(0, -4);
      const exportName = `Ri${toPascalCase(name)}`;
      assert.match(name, /^[a-z0-9-]+$/, `Invalid Remix Icon name: ${name}`);
      assert.ok(!seenExports.has(exportName), `Duplicate icon export ${exportName}`);
      assert.ok(!seenNames.has(name), `Duplicate icon name ${name}`);

      const rawSvg = await readFile(path.join(categoryDir, file), 'utf8');
      const { viewBox, content } = parseIconSvg(rawSvg, `remixicon/${category}/${file}`);

      seenExports.set(exportName, name);
      seenNames.set(name, exportName);
      records.push({
        export: exportName,
        name,
        category,
        style: inferStyle(name),
        source: 'remix',
        viewBox,
        content,
      });
    }
  }

  // Optional custom Open Design SVG icons under packages/open-design-ui/icons/custom/*.svg
  const customDir = path.join(packageRoot, 'icons/custom');
  const customEntries = await readdir(customDir).catch(() => []);
  const customFiles = customEntries
    .filter((file) => file.endsWith('.svg'))
    .sort(compareCodeUnits);

  if (customFiles.length > 0) {
    const RESERVED_ICON_NAMES = new Set(['icon-base', 'icon-entry', 'generated']);
    categorySet.add('Custom');
    for (const file of customFiles) {
      const name = file.slice(0, -4);
      assert.match(name, /^[a-z][a-z0-9-]*$/, `Custom icon filename must be lowercase kebab-case: ${file}`);
      assert.ok(!RESERVED_ICON_NAMES.has(name), `Custom icon filename "${file}" collides with reserved module name`);
      const exportName = `Od${toPascalCase(name)}`;
      assert.ok(!seenExports.has(exportName), `Duplicate icon export ${exportName}`);
      assert.ok(!seenNames.has(name), `Duplicate icon name ${name}`);

      const rawSvg = await readFile(path.join(customDir, file), 'utf8');
      const { viewBox, content } = parseIconSvg(rawSvg, `icons/custom/${file}`);

      seenExports.set(exportName, name);
      seenNames.set(name, exportName);
      records.push({
        export: exportName,
        name,
        category: 'Custom',
        style: inferStyle(name),
        source: 'custom',
        viewBox,
        content,
      });
    }
  }

  records.sort((a, b) => compareCodeUnits(a.export, b.export));

  const manifest = {
    source: 'remixicon',
    version: remixPkg.version,
    license: 'Remix Icon License v1.0',
    count: records.length,
    categories: [...categorySet].sort(compareCodeUnits),
    icons: records.map(({ export: exportName, name, category, style, source }) => ({
      export: exportName,
      name,
      category,
      style,
      source,
    })),
  };

  return { manifest, records };
}

export async function generateIcons(options = false) {
  const { checkOnly = false, generatedOnly = false, ensureGenerated = false } =
    typeof options === 'boolean' ? { checkOnly: options } : options;

  const packageRoot = getPackageRoot();
  const { manifest, records } = await collectIcons(packageRoot);

  const generatedPath = path.join(packageRoot, 'src/icons/generated.ts');
  const manifestPath = path.join(packageRoot, 'icons-manifest.json');
  const generatedCode = renderGeneratedTs(records, manifest.version);
  const manifestJson = renderManifestJson(manifest);

  if (checkOnly) {
    const currentManifest = await readFile(manifestPath, 'utf8').catch(() => '');
    if (currentManifest !== manifestJson) {
      throw new Error('icons-manifest.json is stale. Run npm run icons:generate.');
    }
    const currentGenerated = await readFile(generatedPath, 'utf8').catch(() => '');
    if (currentGenerated !== generatedCode) {
      if (ensureGenerated) {
        await mkdir(path.dirname(generatedPath), { recursive: true });
        await writeFile(generatedPath, generatedCode);
      } else {
        throw new Error('src/icons/generated.ts is missing or stale. Run npm run icons:generate.');
      }
    }
    return manifest;
  }

  const currentGenerated = await readFile(generatedPath, 'utf8').catch(() => '');
  if (currentGenerated !== generatedCode) {
    await mkdir(path.dirname(generatedPath), { recursive: true });
    await writeFile(generatedPath, generatedCode);
  }

  if (!generatedOnly) {
    const currentManifest = await readFile(manifestPath, 'utf8').catch(() => '');
    if (currentManifest !== manifestJson) {
      await writeFile(manifestPath, manifestJson);
    }
  }

  return manifest;
}

if (
  typeof process !== 'undefined' &&
  process.argv?.[1] &&
  import.meta.url.startsWith('file:') &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const checkOnly = process.argv.includes('--check');
  const generatedOnly = process.argv.includes('--generated-only');
  const ensureGenerated = process.argv.includes('--ensure-generated');
  const manifest = await generateIcons({ checkOnly, generatedOnly, ensureGenerated });
  if (checkOnly) {
    console.log(`Icons are in sync (${manifest.count} icons, remixicon@${manifest.version}).`);
  } else if (generatedOnly) {
    console.log(`Ensured src/icons/generated.ts (${manifest.count} icons, remixicon@${manifest.version}).`);
  } else {
    console.log(`Generated src/icons/generated.ts and icons-manifest.json (${manifest.count} icons, remixicon@${manifest.version}).`);
  }
}
