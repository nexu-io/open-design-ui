import { createRoot, type Root } from 'react-dom/client';
import { ExampleCode } from './example-code';
import { componentDocs } from './examples';
import { catalogExample } from './catalog-sources';
import shell from './catalog-shell.html?raw';
import './catalog-code.css';
import './catalog-preview.css';

type Copy = (source: string) => Promise<void>;

// Render the component and its raw TSX from the same registered example.
function mountCode(panel: HTMLElement, slug: string, copy: Copy) {
  const roots: Root[] = [];
  const controller = new AbortController();
  const doc = componentDocs[slug];
  const linked = doc?.examples.some((item) => item.catalogId);
  const cards = panel.querySelectorAll<HTMLElement>('.sample-card > .sample-code');
  cards.forEach((block, index) => {
    const sample = block.closest('.sample');
    const title = sample?.querySelector('h2')?.textContent?.trim() ?? '';
    const example = linked
      ? catalogExample(slug, sample?.id ?? '')
      : doc?.examples.find((item) => item.title === title) ?? doc?.examples[index];
    const stage = sample?.querySelector<HTMLElement>('.sample-stage');
    if (linked && sample && stage && example) {
      const target = document.createElement('div');
      target.className = 'catalog-live';
      const original = stage.querySelector<HTMLElement>('[id^="preview-"]');
      if (original) target.id = original.id;
      if (['input', 'cascader', 'color-picker', 'checkbox'].includes(slug)) target.dataset.align = 'start';
      stage.replaceChildren(target);
      const preview = createRoot(target);
      const Demo = example.Demo;
      let revision = 0;
      const render = () => preview.render(<Demo key={++revision} />);
      render();
      const reset =
        sample.querySelector('[data-reset-preview], [data-tabs-reset]') ??
        sample.closest('.catalog-button-preview')?.querySelector('[data-reset-preview]');
      reset?.addEventListener(
        'click',
        (event) => {
          event.preventDefault();
          event.stopPropagation();
          render();
        },
        { signal: controller.signal }
      );
      sample.closest('form')?.addEventListener(
        'reset',
        (event) => {
          event.preventDefault();
          event.stopPropagation();
          render();
        },
        { signal: controller.signal }
      );
      roots.push(preview);
    }
    const code = block.closest('#recent-menu') ? componentDocs['rail-recent-menu'].code : example?.code;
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
