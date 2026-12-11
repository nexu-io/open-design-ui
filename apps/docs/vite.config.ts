import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { copyFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { collectIcons } from '../../packages/open-design-ui/icons/generate.mjs';

const docsRoot = fileURLToPath(new URL('.', import.meta.url));
const pkgRoot = path.resolve(docsRoot, '../../packages/open-design-ui');
const basePath = process.env.VITE_BASE_PATH || '/';
const VIRTUAL_ICON_CATALOG = 'virtual:odui-icon-catalog';
const RESOLVED_ICON_CATALOG = `\0${VIRTUAL_ICON_CATALOG}`;

export default defineConfig({
  base: basePath,
  root: docsRoot,
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'odui-icon-catalog',
      resolveId(id) {
        if (id === VIRTUAL_ICON_CATALOG) return RESOLVED_ICON_CATALOG;
      },
      async load(id) {
        if (id !== RESOLVED_ICON_CATALOG) return;
        const { manifest, records } = await collectIcons(pkgRoot);
        const glyphs = Object.fromEntries(
          records.map((r) => [r.export, r.viewBox === '0 0 24 24' ? r.content : { viewBox: r.viewBox, content: r.content }]),
        );
        return `export const manifest = ${JSON.stringify(manifest)};\nexport const glyphs = ${JSON.stringify(glyphs)};\n`;
      },
    },
    {
      name: 'docs-spa-fallback',
      closeBundle() {
        const distDir = path.join(docsRoot, 'dist');
        const indexHtml = path.join(distDir, 'index.html');
        if (existsSync(indexHtml)) {
          copyFileSync(indexHtml, path.join(distDir, '404.html'));
        }
      },
    },
  ],
  resolve: {
    alias: [
      { find: /^open-design-ui\/registry\.json(\?.*)?$/, replacement: `${path.join(pkgRoot, 'registry.json')}$1` },
      { find: /^open-design-ui\/icons\/manifest\.json(\?.*)?$/, replacement: `${path.join(pkgRoot, 'icons-manifest.json')}$1` },
      { find: /^open-design-ui\/(.+)$/, replacement: path.join(pkgRoot, 'src/$1') },
      { find: 'open-design-ui', replacement: path.join(pkgRoot, 'src/index.ts') },
    ],
  },
  build: {
    outDir: path.join(docsRoot, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: { 'syntax-highlighting': ['@lezer/javascript', '@lezer/highlight'] },
        assetFileNames: (asset) =>
          asset.names.includes('registry.json')
            ? 'registry.json'
            : 'assets/[name]-[hash][extname]',
      },
    },
  },
});
