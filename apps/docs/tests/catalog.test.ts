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
    for (const { Demo, code: snippet, title } of [{ Demo: Preview, code, title: name }, ...examples]) {
      const source = sourceByDemo.get(Demo);
      if (name === 'input-number') {
        // Each card includes shared imports and just its own exported example.
        const start = source!.indexOf('export function ' + Demo.name + '(');
        const end = source!.indexOf('export function ', start + 1);
        expect(start).toBeGreaterThan(0);
        expect(snippet).toBe(source!.slice(0, source!.indexOf('export function ')) +
          source!.slice(start, end < 0 ? undefined : end).trim());
      } else {
        expect(source, title).toBe(snippet);
      }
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
    const inputs = ['input', 'prompt-input', 'form', 'input-number', 'mentions'];
    expect(ids.slice(ids.indexOf('input'), ids.indexOf('radio'))).toEqual(inputs);
    for (const id of inputs) {
      expect(references.some((entry) => entry.id === id)).toBe(false);
    }
    expect(componentDocs.input.examples).toHaveLength(5);
    expect(componentDocs['prompt-input'].examples).toHaveLength(3);
    expect(componentDocs['input-number'].examples).toHaveLength(6);
    expect(componentDocs.form.examples).toHaveLength(2);
    expect(componentDocs.mentions.examples).toHaveLength(1);
  });

  it.each([
    ['input', 'Input'],
    ['prompt-input', 'PromptInput'],
    ['form', 'Form'],
    ['input-number', 'InputNumber'],
    ['mentions', 'Mentions'],
  ])('documents and renders the exported %s control', (id, component) => {
    const path = `open-design-ui/${id}`;
    expect(registry.items.find((item) => item.name === id)).toMatchObject({ import: path, export: component });
    const docs = componentDocs[id];
    for (const example of docs.examples) {
      expect(example.code).toContain(`from '${path}'`);
      expect(example.code).toContain(`<${component}`);
    }
    expect(docs.props.length).toBeGreaterThan(0);
    const html = renderToStaticMarkup(createElement(App, { initialPath: `/components/${id}` }));
    expect(html).toContain(`data-component="${id}"`);
    expect(html).toContain(`data-odui-component="${id}"`);
    expect(html).toContain('引入方式');
    expect(html).toContain('API 参考');
    expect(html).not.toContain('coming-soon-card');
    expect(html).not.toContain('ant.design');
  });

  it('renders unimplemented components as Coming Soon without external Ant Design links', () => {
    for (const entry of references) {
      const meta = getRouteMeta('/components/' + entry.id);
      expect(meta.description).toContain('Coming Soon');
      expect(meta.description.toLowerCase()).not.toContain('ant design');
      expect(meta.description.toLowerCase()).not.toContain('ant.design');
    }

    const detailHtml = renderToStaticMarkup(createElement(App, { initialPath: '/components/radio' }));
    expect(detailHtml).toContain('Coming Soon');
    expect(detailHtml).toContain('Radio');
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

  it('links to the GitHub repository in the site header and homepage hero', () => {
    const repoUrl = 'https://github.com/nexu-io/open-design-ui';
    for (const path of ['/', '/components', '/colors', '/guide']) {
      const html = renderToStaticMarkup(createElement(App, { initialPath: path }));
      const header = html.match(/<header class="library-header"[\s\S]*?<\/header>/)?.[0] ?? '';
      expect(header, path).toContain(`href="${repoUrl}"`);
      expect(header, path).toContain('aria-label="GitHub 仓库"');
      expect(header, path).toContain('rel="noopener noreferrer"');
    }

    const homeHtml = renderToStaticMarkup(createElement(App, { initialPath: '/' }));
    expect(homeHtml).toContain('class="home-repo-pill"');
  });
});
