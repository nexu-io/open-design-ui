import { createRoot, type Root } from 'react-dom/client';
import { ExampleCode } from './example-code';
import { componentDocs } from './examples';
import projectGroup from './demos/project-group.tsx?raw';
import shell from './catalog-shell.html?raw';
import './catalog-code.css';
import 'open-design-ui/date-picker.css';

type Copy = (source: string) => Promise<void>;

// Only replace the source panel. The site's own sample DOM, listeners and reset
// handlers remain in place, including previews that mount asynchronously.
function mountCode(panel: HTMLElement, slug: string, copy: Copy) {
  const roots: Root[] = [];
  const controller = new AbortController();
  const doc = componentDocs[slug];
  const cards = panel.querySelectorAll<HTMLElement>('.sample-card > .sample-code');
  cards.forEach((block, index) => {
    const sample = block.closest('.sample');
    const title = sample?.querySelector('h2')?.textContent?.trim() ?? '';
    const isComposition = sample?.id === 'catalog-typography-composition';
    const position = slug === 'typography' ? index - 1 : index;
    const example = doc?.examples.find((item) => item.title === title) ?? doc?.examples[position];
    const stage = sample?.querySelector<HTMLElement>('[data-react-preview]');
    if (stage && example) {
      const preview = createRoot(stage);
      const Demo = example.Demo;
      let revision = 0;
      const render = () => preview.render(<Demo key={++revision} />);
      render();
      sample?.querySelector('[data-reset-preview]')?.addEventListener('click', render, { signal: controller.signal });
      roots.push(preview);
    }
    const code = block.closest('#catalog-project-group')
      ? projectGroup.trim()
      : isComposition
      ? doc.code
      : block.closest('#recent-menu')
      ? componentDocs['rail-recent-menu'].code
      : example?.code;
    if (!code) return;
    const host = document.createElement('div');
    host.className = 'react-example-code';
    block.replaceWith(host);
    const root = createRoot(host);
    root.render(<ExampleCode title={title} code={code} copyCode={() => copy(code)} />);
    roots.push(root);
  });
  return () => {
    controller.abort();
    roots.forEach((root) => root.unmount());
  };
}

async function start() {
  if (!document.getElementById('component-library')) {
    const page = new DOMParser().parseFromString(shell, 'text/html');
    const ready = Array.from(page.querySelectorAll<HTMLLinkElement>('link[rel=stylesheet]'), (link) => {
      const loaded = new Promise<void>((resolve, reject) => {
        link.onload = () => resolve();
        link.onerror = () => reject(new Error('Failed to load ' + link.href));
      });
      document.head.append(link);
      return loaded;
    });
    await Promise.all(ready);
    document.documentElement.removeAttribute('data-od-ui');
    document.body.className = page.body.className;
    document.body.replaceChildren(...page.body.childNodes);
  }
  const entry = new URL(import.meta.env.BASE_URL + 'app.js', window.location.origin);
  const site = await import(/* @vite-ignore */ entry.href);
  site.startCatalogue(mountCode);
}

void start();
