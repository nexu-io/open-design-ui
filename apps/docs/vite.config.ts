import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { agentAsset } from './agent-assets';
import { endpoints } from './src/agent-data';
import { collectIcons } from '../../packages/open-design-ui/icons/generate.mjs';

const docsRoot = fileURLToPath(new URL('.', import.meta.url));
const pkgRoot = path.resolve(docsRoot, '../../packages/open-design-ui');
const basePath = process.env.VITE_BASE_PATH || '/';
const normalizedBase = basePath.endsWith('/') ? basePath : `${basePath}/`;
const VIRTUAL_ICON_CATALOG = 'virtual:odui-icon-catalog';
const RESOLVED_ICON_CATALOG = `\0${VIRTUAL_ICON_CATALOG}`;

const baseSuffix = normalizedBase.slice(0, -1);
const rawSite = (process.env.SITE_URL || 'https://ui.open-design.ai').replace(/\/$/, '');
const site = baseSuffix && !rawSite.endsWith(baseSuffix) ? `${rawSite}${baseSuffix}` : rawSite;
const assets = Object.entries(endpoints).map(([fileName, title]) => ({
  fileName, title, type: fileName.endsWith('.json') ? 'application/json' : 'text/plain',
}));

export default defineConfig(({ isSsrBuild }) => ({
  base: normalizedBase,
  root: docsRoot,
  optimizeDeps: { include: ['framer-motion', 'lucide-react'] },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'odui-agent-assets',
      transformIndexHtml() {
        return assets.map(({ fileName, type, title }) => ({
          tag: 'link',
          attrs: { rel: 'alternate', type, href: normalizedBase + fileName, title },
          injectTo: 'head' as const,
        }));
      },
      configureServer(server) {
        for (const { fileName, type } of assets) {
          server.middlewares.use(normalizedBase + fileName, (_req, res) => {
            res.setHeader('Content-Type', type + '; charset=utf-8');
            res.end(agentAsset(fileName, pkgRoot, site));
          });
        }
      },
      generateBundle() {
        if (isSsrBuild) return;
        for (const { fileName } of assets) {
          this.emitFile({ type: 'asset', fileName, source: agentAsset(fileName, pkgRoot, site) });
        }
      },
    },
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
  ],
  resolve: {
    alias: [
      { find: '@', replacement: path.join(docsRoot, 'src') },
      { find: /^open-design-ui\/registry\.json(\?.*)?$/, replacement: `${path.join(pkgRoot, 'registry.json')}$1` },
      { find: /^open-design-ui\/tokens\.json(\?.*)?$/, replacement: `${path.join(pkgRoot, 'tokens/tokens.json')}$1` },
      { find: /^open-design-ui\/icons\/manifest\.json(\?.*)?$/, replacement: `${path.join(pkgRoot, 'icons-manifest.json')}$1` },
      { find: /^open-design-ui\/(.+)$/, replacement: path.join(pkgRoot, 'src/$1') },
      { find: 'open-design-ui', replacement: path.join(pkgRoot, 'src/index.ts') },
    ],
  },
  build: {
    outDir: path.join(docsRoot, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      output: isSsrBuild
        ? undefined
        : {
            manualChunks: { 'syntax-highlighting': ['@lezer/javascript', '@lezer/highlight'] },
          },
    },
  },
}));
