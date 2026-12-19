import assert from 'node:assert/strict';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const docsRoot = fileURLToPath(new URL('..', import.meta.url));
const distDir = path.join(docsRoot, 'dist');
const ssrTmpDir = path.join(docsRoot, '.ssr-tmp');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function injectPage(template, routePath, { html, title, description }) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safePath = escapeHtml(routePath);
  const rootMarker = '<div id="catalog-root"></div>';
  assert.ok(template.includes(rootMarker), 'Missing #catalog-root mount point in dist/index.html');

  // Use function replacers so `$` sequences inside code snippets or metadata are never interpreted.
  return template
    .replace(/<title>[^<]*<\/title>/, () => `<title>${safeTitle}</title>`)
    .replace(
      /<meta name="description" content="[^"]*">/,
      () => `<meta name="description" content="${safeDesc}">`,
    )
    .replace(
      /<meta property="og:title" content="[^"]*">/,
      () => `<meta property="og:title" content="${safeTitle}">`,
    )
    .replace(
      /<meta property="og:description" content="[^"]*">/,
      () => `<meta property="og:description" content="${safeDesc}">`,
    )
    .replace(rootMarker, () => `<div id="catalog-root" data-ssr-path="${safePath}">${html}</div>`);
}

function buildSitemap(routes, siteUrl) {
  const base = siteUrl.replace(/\/$/, '');
  const urls = routes
    .map((route) => {
      const loc = route.path === '/' ? `${base}/` : `${base}${route.path}`;
      return `  <url><loc>${escapeHtml(loc)}</loc></url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

async function main() {
  try {
    await build({
      configFile: path.join(docsRoot, 'vite.config.ts'),
      logLevel: 'silent',
      build: {
        ssr: path.join(docsRoot, 'src/entry-server.tsx'),
        outDir: ssrTmpDir,
        emptyOutDir: true,
        rollupOptions: {
          output: {
            entryFileNames: 'entry-server.mjs',
          },
        },
      },
    });

    const template = await readFile(path.join(distDir, 'index.html'), 'utf8');
    const serverEntryUrl = pathToFileURL(path.join(ssrTmpDir, 'entry-server.mjs')).href;
    const { render, PRERENDER_ROUTES } = await import(serverEntryUrl);

    assert.ok(Array.isArray(PRERENDER_ROUTES) && PRERENDER_ROUTES.length > 0, 'PRERENDER_ROUTES must be non-empty');

    for (const route of PRERENDER_ROUTES) {
      const rendered = render(route.path);
      assert.ok(rendered.html && rendered.html.includes('<main'), `Empty SSR render for route ${route.path}`);
      const pageHtml = injectPage(template, route.path, rendered);
      const outPath =
        route.path === '/'
          ? path.join(distDir, 'index.html')
          : path.join(distDir, route.path.slice(1), 'index.html');
      await mkdir(path.dirname(outPath), { recursive: true });
      await writeFile(outPath, pageHtml, 'utf8');
    }

    const basePath = process.env.VITE_BASE_PATH || '/';
    const normalizedBase = basePath.endsWith('/') ? basePath : `${basePath}/`;
    const baseSuffix = normalizedBase.slice(0, -1);
    const rawSite = (process.env.SITE_URL || 'https://ui.open-design.ai').replace(/\/$/, '');
    const siteUrl = baseSuffix && !rawSite.endsWith(baseSuffix) ? `${rawSite}${baseSuffix}` : rawSite;
    await writeFile(path.join(distDir, 'sitemap.xml'), buildSitemap(PRERENDER_ROUTES, siteUrl), 'utf8');

    // Only GitHub Pages uses 404.html fallback (write empty shell template so client routes cleanly without mismatch);
    // Cloudflare Pages serves static route HTML natively with 200 and falls back to index.html when 404.html is absent.
    if (process.env.GITHUB_PAGES === 'true') {
      await writeFile(path.join(distDir, '404.html'), template, 'utf8');
    }

    console.log(`Prerendered ${PRERENDER_ROUTES.length} static routes + sitemap.xml in apps/docs/dist`);
  } finally {
    await rm(ssrTmpDir, { recursive: true, force: true });
  }
}

await main();
