import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { copyFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const docsRoot = fileURLToPath(new URL('.', import.meta.url));
const pkgRoot = path.resolve(docsRoot, '../../packages/open-design-ui');
const basePath = process.env.VITE_BASE_PATH || '/';

export default defineConfig({
  base: basePath,
  root: docsRoot,
  plugins: [
    react(),
    tailwindcss(),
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
