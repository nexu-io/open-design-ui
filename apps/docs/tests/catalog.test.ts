import { describe, expect, it } from 'vitest';
import registry from 'open-design-ui/registry.json';
import { brandEntries, catalogEntries, previewPages, references } from '../src/catalog';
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
      expect(brandEntries.has(id)).toBe(false);
      expect(references.some((entry) => entry.id === id)).toBe(false);
    }
    expect(brandEntries.has('radio')).toBe(true);
    expect(previewPages.find((entry) => entry.id === 'prompt-input')?.item?.import).toBe('open-design-ui/input');
    expect(componentDocs.input.examples).toHaveLength(5);
    expect(componentDocs['prompt-input'].examples).toHaveLength(3);
    expect(componentDocs['input-number'].examples).toHaveLength(6);
    expect(componentDocs.form.examples).toHaveLength(2);
    expect(componentDocs.mentions.examples).toHaveLength(1);
  });
});
