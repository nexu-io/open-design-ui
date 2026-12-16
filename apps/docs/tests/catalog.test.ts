import { describe, expect, it } from 'vitest';
import registry from 'open-design-ui/registry.json';
import { componentDocs } from '../src/examples';
import { resolveComponentSlug } from '../src/navigation';

describe('Component catalogue', () => {
  for (const { name } of registry.items) {
    it(name + ' has a distinct route and standalone examples', () => {
      expect(resolveComponentSlug(name)).toBe(name);
      const { examples } = componentDocs[name];
      expect(examples.length).toBeGreaterThan(0);
      const titles = new Set<string>();
      for (const { title, Demo, code } of examples) {
        expect(titles.has(title)).toBe(false);
        titles.add(title);
        expect(code).toContain('export function ' + Demo.name + '(');
        expect(code).toContain('open-design-ui/');
        expect(code).not.toMatch(/from ['"]\./);
      }
    });
  }
});
