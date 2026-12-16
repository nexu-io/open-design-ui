import { componentDocs, type ComponentExample } from './examples';
import { ProjectGroup } from './demos/project-group';
import projectSource from './demos/project-group.tsx?raw';

// These two sections live outside the regular examples array.
export function catalogExample(slug: string, id: string): ComponentExample | undefined {
  if (!id) return;
  const doc = componentDocs[slug];
  if (slug === 'typography' && id === 'catalog-typography-composition') {
    return { title: '何时使用', Demo: doc.Preview, code: doc.code };
  }
  if (slug === 'menu' && id === 'catalog-project-group-example') {
    return { title: '项目分组与条目', Demo: ProjectGroup, code: projectSource.trim() };
  }
  return doc?.examples.find((example) => example.catalogId === id);
}
