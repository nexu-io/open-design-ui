import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import registry from 'open-design-ui/registry.json';
import { App } from '../src/app';
import { catalogEntries, references } from '../src/catalog';
import { componentDocs } from '../src/examples';
import { normalizePath } from '../src/navigation';
import { getRouteMeta } from '../src/routes';

const modules = import.meta.glob<Record<string, unknown>>('../src/demos/*.tsx', { eager: true });
const sources = import.meta.glob<string>('../src/demos/*.tsx', {
  eager: true,
  query: '?raw',
  import: 'default',
});
const sourceByDemo = new Map<unknown, string>();
for (const [file, exports] of Object.entries(modules)) {
  for (const demo of Object.values(exports)) sourceByDemo.set(demo, sources[file].trim());
}

describe('component catalogue', () => {
  it.each(registry.items)('uses the rendered demo source for every $name example', ({ name }) => {
    const { Preview, code, examples } = componentDocs[name];
    expect(examples.length).toBeGreaterThan(0);
    expect(sourceByDemo.get(Preview)).toBe(code);
    for (const example of examples) {
      expect(sourceByDemo.get(example.Demo), example.title).toBe(example.code);
    }
  });

  it('keeps each sidebar destination routable and references out of the package', () => {
    const ids = catalogEntries.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      const path = '/components/' + id;
      expect(normalizePath(path)).toBe(path);
      expect(getRouteMeta(path).path).toBe(path);
    }
    const registered = new Set(registry.items.map((item) => item.name));
    for (const { id } of references) expect(registered.has(id)).toBe(false);
    expect(ids[ids.indexOf('input') + 1]).toBe('form');
  });

  it('renders unimplemented components as Coming Soon without external Ant Design links', () => {
    for (const entry of references) {
      const meta = getRouteMeta('/components/' + entry.id);
      expect(meta.description).toContain('Coming Soon');
      expect(meta.description.toLowerCase()).not.toContain('ant design');
      expect(meta.description.toLowerCase()).not.toContain('ant.design');
    }

    const detailHtml = renderToStaticMarkup(createElement(App, { initialPath: '/components/form' }));
    expect(detailHtml).toContain('Coming Soon');
    expect(detailHtml).toContain('Form');
    expect(detailHtml.toLowerCase()).not.toContain('ant.design');
    expect(detailHtml.toLowerCase()).not.toContain('ant design');

    const overviewHtml = renderToStaticMarkup(createElement(App, { initialPath: '/components' }));
    expect(overviewHtml).toContain('Coming Soon');
    expect(overviewHtml.toLowerCase()).not.toContain('ant.design');
  });

  it('aligns top navigation active state, sidebar scope, and avoids Tailwind outline class collisions', () => {
    const extractHeaderNav = (html: string) =>
      html.match(/<nav class="library-sections"[\s\S]*?<\/nav>/)?.[0] ?? '';
    const extractLeftRail = (html: string) =>
      html.match(/<div class="catalog-rail"[\s\S]*?<\/nav><\/div>/)?.[0] ?? '';

    const homeHtml = renderToStaticMarkup(createElement(App, { initialPath: '/' }));
    const homeNav = extractHeaderNav(homeHtml);
    expect(homeNav).not.toContain('aria-current="page"');
    expect(homeHtml).not.toContain('od-btn outline');

    const colorsHtml = renderToStaticMarkup(createElement(App, { initialPath: '/colors' }));
    const colorsNav = extractHeaderNav(colorsHtml);
    expect(colorsNav).toMatch(/aria-current="page"[^>]*href="\/colors"|href="\/colors"[^>]*aria-current="page"/);
    const colorsRail = extractLeftRail(colorsHtml);
    expect(colorsRail).toContain('颜色');
    expect(colorsRail).toContain('导出变量');
    expect(colorsRail).not.toContain('>概览<');
    expect(colorsRail).not.toContain('>使用指南<');
    expect(colorsHtml).not.toContain('od-btn outline');

    const guideHtml = renderToStaticMarkup(createElement(App, { initialPath: '/guide' }));
    const guideNav = extractHeaderNav(guideHtml);
    expect(guideNav).toMatch(/aria-current="page"[^>]*href="\/guide"|href="\/guide"[^>]*aria-current="page"/);
    const guideRail = extractLeftRail(guideHtml);
    expect(guideRail).toContain('安装与样式');
    expect(guideRail).toContain('本地开发');
    expect(guideRail).not.toContain('导出变量');
    expect(guideRail).not.toContain('>颜色<');
    expect(guideHtml).not.toContain('od-btn outline');
  });
});
