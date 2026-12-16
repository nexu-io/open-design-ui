import { describe, expect, it } from 'vitest';
import registry from 'open-design-ui/registry.json';
import { CATALOG_GROUPS } from '../src/components-page';
import { componentDocs } from '../src/examples';
import { resolveComponentSlug } from '../src/navigation';

describe('Component catalogue', () => {
  const listedIds = new Set(CATALOG_GROUPS.flatMap((group) => group.items.map((item) => item.id)));

  for (const { name } of registry.items) {
    it(`${name} has a distinct route, docs entry, and standalone React examples`, () => {
      expect(resolveComponentSlug(name)).toBe(name);
      // Deprecated icon-button keeps its direct route while hidden from sidebar groups.
      if (name !== 'icon-button') {
        expect(listedIds.has(name), `${name} should be listed in CATALOG_GROUPS`).toBe(true);
      }
      const doc = componentDocs[name];
      expect(doc, name).toBeDefined();
      expect(doc.examples.length, name).toBeGreaterThan(0);
      for (const { code } of doc.examples) {
        expect(code).toContain('open-design-ui/');
        expect(code).not.toMatch(/from ['"]\./);
      }
    });
  }
});

const demos = import.meta.glob<Record<string, unknown>>('../src/demos/*.tsx', { eager: true });
const sources = import.meta.glob<string>('../src/demos/*.tsx', {
  eager: true,
  query: '?raw',
  import: 'default',
});

it('shows the exact TSX that exports each rendered demo', () => {
  for (const [slug, doc] of Object.entries(componentDocs)) {
    for (const { title, Demo, code } of doc.examples) {
      const files = Object.keys(demos).filter((path) => Object.values(demos[path]).includes(Demo));
      expect(files, slug + ' / ' + title).toHaveLength(1);
      expect(code.trim(), slug + ' / ' + title).toBe(sources[files[0]].trim());
    }
  }
});

it('resolves the former input URL to the renamed PromptComposer', () => {
  expect(resolveComponentSlug('input')).toBe('prompt-composer');
});
