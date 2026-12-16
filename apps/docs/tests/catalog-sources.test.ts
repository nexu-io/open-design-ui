import { describe, expect, it } from 'vitest';
import { Window } from 'happy-dom';
import { catalogExample } from '../src/catalog-sources';

const pages = [
  'button',
  'typography',
  'blur',
  'divider',
  'flex',
  'grid',
  'layout',
  'masonry',
  'space',
  'splitter',
  'breadcrumb',
  'dropdown',
  'menu',
  'pagination',
  'tabs',
  'cascader',
  'checkbox',
  'color-picker',
  'date-picker',
  'input',
];

describe('Catalogue preview sources through Input', () => {
  it('pairs each rendered card with one distinct example by stable ID', async () => {
    const entry = new URL('../public/component-library.js', import.meta.url).href;
    const { componentsPage } = await import(/* @vite-ignore */ entry);
    const window = new Window({
      settings: {
        disableJavaScriptEvaluation: true,
        disableJavaScriptFileLoading: true,
        disableCSSFileLoading: true,
      },
    });
    const ids = new Set<string>();
    const sources = new Set<string>();
    try {
      for (const slug of pages) {
        const root = window.document.createElement('div');
        root.innerHTML = componentsPage(new URL('http://localhost/components/' + slug));
        const cards = root.querySelectorAll('.sample-card > .sample-code');
        expect(cards.length, slug).toBeGreaterThan(0);
        for (const block of cards) {
          const sample = block.closest('.sample')!;
          const { id } = sample;
          expect(id, slug).toBeTruthy();
          expect(ids.has(id), id).toBe(false);
          const example = catalogExample(slug, id)!;
          expect(example?.title, id).toBe(sample.querySelector('h2')?.textContent.trim());
          expect(example.code, id).toContain('export function ' + example.Demo.name + '(');
          expect(sources.has(example.code), id).toBe(false);
          sources.add(example.code);
          ids.add(id);
        }
      }
      expect(ids.size).toBe(70);
    } finally {
      await window.happyDOM.close();
    }
  });
});
