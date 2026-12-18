import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { build as esbuild } from 'esbuild';
import tailwindcss from '@tailwindcss/vite';
import { build as viteBuild } from 'vite';
import { generateTokens } from '../tokens/generate.mjs';
import { collectIcons, generateIcons } from '../icons/generate.mjs';

const pkgRoot = fileURLToPath(new URL('../', import.meta.url));
const repoRoot = path.resolve(pkgRoot, '../..');
const srcDir = path.join(pkgRoot, 'src');
const distDir = path.join(pkgRoot, 'dist');

await generateTokens(true);
await generateIcons({ checkOnly: true, ensureGenerated: true });

const manifest = JSON.parse(await readFile(path.join(pkgRoot, 'package.json'), 'utf8'));
const registry = JSON.parse(await readFile(path.join(pkgRoot, 'registry.json'), 'utf8'));

assert.equal(registry.name, manifest.name, 'registry.json name must match package.json name');
assert.ok(registry.items.length > 0, 'Register at least one component before building');

const entryPoints = {
  index: path.join(srcDir, 'index.ts'),
  // Compatibility re-export only. PromptInput owns the registry and inspector entry.
  input: path.join(srcDir, 'input.tsx'),
  cn: path.join(srcDir, 'cn.ts'),
  inspector: path.join(srcDir, 'inspector.tsx'),
};
const expectedExports = {
  '.': { types: './dist/index.d.ts', import: './dist/index.js' },
  './input': { types: './dist/input.d.ts', import: './dist/input.js' },
};

for (const item of registry.items) {
  assert.match(item.name, /^[a-z][a-z0-9-]*$/);
  assert.ok(!Object.hasOwn(entryPoints, item.name), `Duplicate component entry: ${item.name}`);
  assert.equal(item.import, `${manifest.name}/${item.name}`);
  const absEntry = path.resolve(pkgRoot, item.source);
  const relToSrc = path.relative(srcDir, absEntry).split(path.sep).join('/');
  assert.ok(
    !path.isAbsolute(relToSrc) && !relToSrc.startsWith('../') && /\.tsx?$/.test(relToSrc),
    `Component source must live inside src/: ${item.source}`,
  );
  entryPoints[item.name] = absEntry;
  expectedExports[`./${item.name}`] = {
    types: `./dist/${relToSrc.replace(/\.tsx?$/, '.d.ts')}`,
    import: `./dist/${item.name}.js`,
  };
}

expectedExports['./cn'] = { types: './dist/cn.d.ts', import: './dist/cn.js' };
expectedExports['./inspector'] = { types: './dist/inspector.d.ts', import: './dist/inspector.js' };
expectedExports['./icons'] = { types: './dist/icons.d.ts', import: './dist/icons.js' };
expectedExports['./icons/manifest.json'] = './icons-manifest.json';
expectedExports['./icons/*'] = { types: './dist/icons/icon-entry.d.ts', import: './dist/icons/*.js' };
expectedExports['./styles.css'] = './dist/styles.css';
expectedExports['./tokens.css'] = './dist/tokens.css';
expectedExports['./tokens.json'] = './tokens/tokens.json';
expectedExports['./theme.css'] = './dist/theme.css';
expectedExports['./fonts.css'] = './dist/fonts.css';
expectedExports['./registry.json'] = './registry.json';

assert.deepEqual(manifest.exports, expectedExports, 'package.json exports must stay in sync with registry.json');

await rm(distDir, { recursive: true, force: true });
await mkdir(distDir, { recursive: true });

const { metafile } = await esbuild({
  absWorkingDir: pkgRoot,
  entryPoints,
  bundle: true,
  splitting: true,
  format: 'esm',
  jsx: 'automatic',
  platform: 'browser',
  outdir: distDir,
  chunkNames: 'chunks/[name]-[hash]',
  external: ['react', 'react-dom', 'react/jsx-runtime', '@base-ui/react', '@base-ui/react/*', 'cn'],
  metafile: true,
});

const bundledExports = new Map(
  Object.entries(metafile.outputs).map(([file, data]) => [path.resolve(pkgRoot, file), data.exports]),
);
for (const item of registry.items) {
  const entryFile = path.resolve(pkgRoot, expectedExports[`./${item.name}`].import);
  assert.ok(
    bundledExports.get(entryFile)?.includes(item.export),
    `Missing named export ${item.export} from ${item.import}`,
  );
}
const inspectorEntryFile = path.resolve(pkgRoot, expectedExports['./inspector'].import);
for (const requiredExport of ['default', 'ComponentInspector', 'DEFAULT_INSPECTOR_LABELS']) {
  assert.ok(
    bundledExports.get(inspectorEntryFile)?.includes(requiredExport),
    `Missing export ${requiredExport} from ${manifest.name}/inspector`,
  );
}

// Build icon-base once, then emit one lightweight ESM module per icon (`dist/icons/<name>.js`)
// re-exported from `dist/icons.js`. Keeping each icon in its own module lets Rollup/Vite skip
// parsing unused glyphs and prevents the full 2 MB icon catalog from leaking into consumer `.js.map`.
const distIconsDir = path.join(distDir, 'icons');
await mkdir(distIconsDir, { recursive: true });
const { metafile: iconBaseMeta } = await esbuild({
  absWorkingDir: pkgRoot,
  entryPoints: [path.join(srcDir, 'icons/icon-base.tsx')],
  bundle: true,
  format: 'esm',
  jsx: 'automatic',
  platform: 'browser',
  outfile: path.join(distIconsDir, 'icon-base.js'),
  external: ['react', 'react-dom', 'react/jsx-runtime', 'cn', '../cn.js'],
  metafile: true,
});

const iconBaseExports = Object.values(iconBaseMeta.outputs)[0]?.exports ?? [];
for (const requiredExport of ['createIcon', 'iconSizes']) {
  assert.ok(iconBaseExports.includes(requiredExport), `Missing named export ${requiredExport} from dist/icons/icon-base.js`);
}

const { manifest: iconManifest, records: iconRecords } = await collectIcons(pkgRoot);
const barrelLines = [
  `/*! Remix Icon ${iconManifest.version} | Copyright (c) 2017-2026 Remix Design | Remix Icon License v1.0 (see remix-icon-LICENSE.txt) */`,
  'export { createIcon, iconSizes } from "./icons/icon-base.js";',
];

const WRITE_BATCH_SIZE = 64;
for (let i = 0; i < iconRecords.length; i += WRITE_BATCH_SIZE) {
  const batch = iconRecords.slice(i, i + WRITE_BATCH_SIZE);
  await Promise.all(
    batch.map((record) => {
      const contentArg = JSON.stringify(record.content);
      const args =
        record.viewBox === '0 0 24 24'
          ? `${JSON.stringify(record.export)}, ${JSON.stringify(record.name)}, ${contentArg}`
          : `${JSON.stringify(record.export)}, ${JSON.stringify(record.name)}, ${contentArg}, ${JSON.stringify(record.viewBox)}`;
      const moduleCode = `import { createIcon } from "./icon-base.js";\nexport const ${record.export} = /* @__PURE__ */ createIcon(${args});\nexport default ${record.export};\n`;
      return writeFile(path.join(distIconsDir, `${record.name}.js`), moduleCode);
    }),
  );
}
for (const record of iconRecords) {
  barrelLines.push(`export { ${record.export} } from "./icons/${record.name}.js";`);
}
await writeFile(path.join(distDir, 'icons.js'), `${barrelLines.join('\n')}\n`);

await writeFile(
  path.join(distIconsDir, 'icon-entry.d.ts'),
  'import type { IconComponent } from "./icon-base.js";\ndeclare const Icon: IconComponent;\nexport default Icon;\n',
);

const recordExportNames = new Set(iconRecords.map((r) => r.export));
for (const requiredExport of ['RiSearchLine', 'RiAddLine']) {
  assert.ok(recordExportNames.has(requiredExport), `Missing named export ${requiredExport} from ${manifest.name}/icons`);
}

// Core control entries must never pull generated icon definitions or optional inspector code into their bundles.
for (const [outFile, data] of Object.entries(metafile.outputs)) {
  const relOut = outFile.split(path.sep).join('/');
  const inputs = Object.keys(data.inputs ?? {});
  assert.ok(
    !inputs.some((input) => input.endsWith('src/icons/generated.ts') || input.endsWith('src/icons/icon-base.tsx')),
    `Core bundle ${relOut} must stay icon-dependency free, found icon inputs`,
  );
  if (relOut !== 'dist/inspector.js') {
    assert.ok(
      !inputs.some((input) => input.endsWith('src/inspector.tsx') || input.includes('src/inspector/')),
      `Bundle ${relOut} must not pull optional inspector code`,
    );
  }
}

const tsc = path.join(repoRoot, 'node_modules/typescript/bin/tsc');
const { stdout, stderr } = await promisify(execFile)(
  process.execPath,
  [
    tsc,
    '--declaration',
    '--emitDeclarationOnly',
    '--jsx', 'react-jsx',
    '--module', 'ESNext',
    '--moduleResolution', 'Bundler',
    '--target', 'ES2022',
    '--strict',
    '--skipLibCheck',
    '--rootDir', srcDir,
    '--outDir', distDir,
    ...Object.values(entryPoints),
    path.join(srcDir, 'icons.ts'),
    path.join(pkgRoot, 'scripts/registry-json.d.ts'),
  ],
  { cwd: pkgRoot },
);
if (stdout.trim()) process.stdout.write(stdout);
if (stderr.trim()) process.stderr.write(stderr);

await viteBuild({
  root: srcDir,
  configFile: false,
  publicDir: false,
  logLevel: 'silent',
  plugins: [tailwindcss()],
  build: {
    outDir: distDir,
    emptyOutDir: false,
    rollupOptions: {
      input: path.join(srcDir, 'styles.css'),
      output: { assetFileNames: '[name][extname]' },
    },
  },
});

// theme.css imports both picker sheets for Tailwind hosts.
for (const css of ['tokens.css', 'theme.css', 'color-picker.css', 'date-picker.css', 'fonts.css']) {
  await copyFile(path.join(srcDir, css), path.join(distDir, css));
}
await cp(path.join(pkgRoot, 'fonts'), path.join(distDir, 'fonts'), { recursive: true });

for (const entry of Object.values(expectedExports)) {
  for (const file of typeof entry === 'string' ? [entry] : Object.values(entry)) {
    if (file.includes('*')) continue;
    await readFile(path.resolve(pkgRoot, file));
  }
}

console.log(`Built ${manifest.name}@${manifest.version} in packages/open-design-ui/dist`);
