import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, copyFile, mkdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { build as esbuild } from 'esbuild';
import tailwindcss from '@tailwindcss/vite';
import { build as viteBuild } from 'vite';
import { generateTokens } from '../tokens/generate.mjs';
import { generateIcons } from '../icons/generate.mjs';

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
  cn: path.join(srcDir, 'cn.ts'),
  icons: path.join(srcDir, 'icons.ts'),
};
const expectedExports = {
  '.': { types: './dist/index.d.ts', import: './dist/index.js' },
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
expectedExports['./icons'] = { types: './dist/icons.d.ts', import: './dist/icons.js' };
expectedExports['./icons/manifest.json'] = './icons-manifest.json';
expectedExports['./styles.css'] = './dist/styles.css';
expectedExports['./tokens.css'] = './dist/tokens.css';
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

const iconsEntryFile = path.resolve(pkgRoot, expectedExports['./icons'].import);
const iconExports = bundledExports.get(iconsEntryFile) ?? [];
for (const requiredExport of ['createIcon', 'iconSizes', 'RiSearchLine', 'RiAddLine']) {
  assert.ok(iconExports.includes(requiredExport), `Missing named export ${requiredExport} from ${manifest.name}/icons`);
}

// Core control entries must never pull generated icon definitions into their bundles.
for (const [outFile, data] of Object.entries(metafile.outputs)) {
  const relOut = outFile.split(path.sep).join('/');
  if (relOut === 'dist/icons.js') continue;
  const inputs = Object.keys(data.inputs ?? {});
  assert.ok(
    !inputs.some((input) => input.endsWith('src/icons/generated.ts') || input.endsWith('src/icons/icon-base.tsx')),
    `Core bundle ${relOut} must stay icon-dependency free, found icon inputs`,
  );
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

await copyFile(path.join(srcDir, 'tokens.css'), path.join(distDir, 'tokens.css'));
await copyFile(path.join(srcDir, 'theme.css'), path.join(distDir, 'theme.css'));
await copyFile(path.join(srcDir, 'fonts.css'), path.join(distDir, 'fonts.css'));
await cp(path.join(pkgRoot, 'fonts'), path.join(distDir, 'fonts'), { recursive: true });

for (const entry of Object.values(expectedExports)) {
  for (const file of typeof entry === 'string' ? [entry] : Object.values(entry)) {
    await readFile(path.resolve(pkgRoot, file));
  }
}

console.log(`Built ${manifest.name}@${manifest.version} in packages/open-design-ui/dist`);
