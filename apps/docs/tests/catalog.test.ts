import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import registry from 'open-design-ui/registry.json';
import { App } from '../src/app';
import { catalogEntries, previewPages, references } from '../src/catalog';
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
  it.each(previewPages)('uses the rendered demo source for every $id example', ({ id: name }) => {
    const { Preview, code, examples } = componentDocs[name];
    expect(examples.length).toBeGreaterThan(0);
    for (const { Demo, code: snippet, title } of [{ Demo: Preview, code, title: name }, ...examples]) {
      const source = sourceByDemo.get(Demo);
      if (name === 'input-number') {
        // Each card includes the shared control and just its own exported example.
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
    expect(previewPages.find((entry) => entry.id === 'prompt-input')?.item).toMatchObject({
      name: 'prompt-input',
      import: 'open-design-ui/prompt-input',
      export: 'PromptInput',
    });
    for (const example of componentDocs['prompt-input'].examples) {
      expect(example.code).toContain("import { PromptInput } from 'open-design-ui/prompt-input'");
    }
    for (const { id } of catalogEntries.filter((entry) => entry.exampleOnly)) {
      expect(registered.has(id)).toBe(false);
      expect(previewPages.filter((entry) => entry.id === id)).toHaveLength(1);
      expect(componentDocs[id].tag).toBe('组合示例');
    }
    expect(componentDocs.input.examples).toHaveLength(5);
    expect(componentDocs['prompt-input'].examples).toHaveLength(3);
    expect(componentDocs['input-number'].examples).toHaveLength(6);
    expect(componentDocs.form.examples).toHaveLength(2);
    expect(componentDocs.mentions.examples).toHaveLength(1);
  });

  it.each(['input', 'form', 'input-number', 'mentions'])('renders %s as a local example with copyable source', (id) => {
    const html = renderToStaticMarkup(createElement(App, { initialPath: `/components/${id}` }));
    expect(html).toContain(`data-component="${id}"`);
    expect(html).toContain('组合示例');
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
});
