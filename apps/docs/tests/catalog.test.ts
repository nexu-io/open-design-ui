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
});
