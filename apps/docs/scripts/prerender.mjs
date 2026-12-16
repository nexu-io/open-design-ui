import { Window } from 'happy-dom';
import assert from 'node:assert/strict';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';
import { componentHref, componentIndex, componentsPage } from '../public/component-library.js';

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
    const { render, renderCatalogExample, PRERENDER_ROUTES } = await import(serverEntryUrl);

    assert.ok(Array.isArray(PRERENDER_ROUTES) && PRERENDER_ROUTES.length > 0, 'PRERENDER_ROUTES must be non-empty');

    const shell = await readFile(path.join(docsRoot, 'src/catalog-shell.html'), 'utf8');
    const links = shell.match(/<link rel="stylesheet"[^>]+>/g).join('\n');
    const body = shell.match(/<body[^>]*>([\s\S]*?)<\/body>/)[1];
    const routes = new Map(PRERENDER_ROUTES.map(route => [route.path, route]));
    for (const item of componentIndex) {
      const path = componentHref(item.id);
      routes.set(path, { path, title: item.label + ' · OpenDesign 组件库', description: item.desc });
    }

    for (const route of routes.values()) {
      const legacy = ['/guide', '/components/icon-button'].includes(route.path);
      const isCatalog = route.path === '/' || route.path.startsWith('/components');
      let preview = isCatalog && !legacy ? componentsPage(new URL(route.path, 'https://localhost')) : '';
      // Do not ship stale HTML examples or placeholders while the client bundle loads.
      if (preview.includes('class="sample-card"')) {
        const slug = route.path.split('/').at(-1);
        const window = new Window({ settings: {
          disableJavaScriptEvaluation: true, disableJavaScriptFileLoading: true, disableCSSFileLoading: true,
        } });
        try {
          const root = window.document.createElement('div');
          root.innerHTML = preview;
          let changed = false;
          for (const sample of root.querySelectorAll('.sample[id]')) {
            const example = renderCatalogExample(slug, sample.id);
            if (!example) continue;
            const stage = sample.querySelector('.sample-stage');
            const code = sample.querySelector('.sample-code code');
            const host = window.document.createElement('div');
            host.className = 'catalog-live';
            const original = stage.querySelector('[id^="preview-"]');
            if (original) host.id = original.id;
            host.innerHTML = example.preview;
            stage.replaceChildren(host);
            code.removeAttribute('data-catalog-source-code');
            code.textContent = example.code;
            changed = true;
          }
          if (changed) preview = root.innerHTML;
        } finally {
          await window.happyDOM.close();
        }
      }
      const rendered = legacy ? render(route.path) : {
        ...route,
        html: body.replace('<div id="component-library"></div>', () => '<div id="component-library">' + preview + '</div>'),
      };
      assert.ok(rendered.html && rendered.html.includes('<main'), `Empty SSR render for route ${route.path}`);
      const pageTemplate = legacy ? template : template
        .replace('</head>', () => links + '</head>')
        .replace('<body>', '<body class="component-site">')
        .replace(' data-od-ui', '');
      const pageHtml = injectPage(pageTemplate, route.path, rendered);
      const outPath =
        route.path === '/'
          ? path.join(distDir, 'index.html')
          : path.join(distDir, route.path.slice(1), 'index.html');
      await mkdir(path.dirname(outPath), { recursive: true });
      await writeFile(outPath, pageHtml, 'utf8');
    }

    const siteUrl = process.env.SITE_URL || 'https://ui.open-design.ai';
    await writeFile(path.join(distDir, 'sitemap.xml'), buildSitemap([...routes.values()], siteUrl), 'utf8');

    // Only GitHub Pages uses 404.html fallback (write empty shell template so client routes cleanly without mismatch);
    // Cloudflare Pages serves static route HTML natively with 200 and falls back to index.html when 404.html is absent.
    if (process.env.GITHUB_PAGES === 'true') {
      await writeFile(path.join(distDir, '404.html'), template, 'utf8');
    }

    console.log(`Prerendered ${routes.size} static routes + sitemap.xml in apps/docs/dist`);
  } finally {
    await rm(ssrTmpDir, { recursive: true, force: true });
  }
}

await main();
