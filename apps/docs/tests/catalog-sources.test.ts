import { describe, expect, it } from 'vitest';
import { Window } from 'happy-dom';
import { catalogExample } from '../src/catalog-sources';

const modules = import.meta.glob<Record<string, unknown>>('../src/demos/*.tsx', { eager: true });
const sourceFiles = import.meta.glob<string>('../src/demos/*.tsx', {
  eager: true, query: '?raw', import: 'default',
});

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

const additionalPages = [
  'avatar',
  'badge',
  'popover',
  'alert',
  'dark-mode',
  'canvas-dock',
  'rail-recent-menu',
  'thinking-status',
  'tabs-sliding',
  'task-progress',
  'bend-slider',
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
          // Compare the exact file exporting the mounted function, not just its name.
          const files = Object.keys(modules).filter((file) => modules[file][example.Demo.name] === example.Demo);
          expect(files, id).toHaveLength(1);
          expect(example.code, id).toBe(sourceFiles[files[0]].trim());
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

  it('pairs all remaining interactive component pages with React examples (no static inspectable previews)', async () => {
    const entry = new URL('../public/component-library.js', import.meta.url).href;
    const { componentsPage } = await import(/* @vite-ignore */ entry);
    const window = new Window({
      settings: {
        disableJavaScriptEvaluation: true,
        disableJavaScriptFileLoading: true,
        disableCSSFileLoading: true,
      },
    });
    try {
      for (const slug of additionalPages) {
        const root = window.document.createElement('div');
        root.innerHTML = componentsPage(new URL('http://localhost/components/' + slug));
        expect(root.querySelectorAll('[data-preview-file]').length, slug).toBe(0);
        const cards = [...root.querySelectorAll('.sample-card > .sample-code')].filter(
          (block) => !block.closest('#recent-menu'),
        );
        expect(cards.length, slug).toBeGreaterThan(0);
        for (const block of cards) {
          const sample = block.closest('.sample')!;
          const example = catalogExample(slug, sample.id);
          expect(example, `${slug}#${sample.id}`).toBeDefined();
          expect(example?.title, `${slug}#${sample.id}`).toBe(sample.querySelector('h2')?.textContent.trim());
        }
      }
    } finally {
      await window.happyDOM.close();
    }
  });
});
