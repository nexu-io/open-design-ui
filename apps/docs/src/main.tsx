import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './app';
import { readPath } from './navigation';

async function mount() {
  const container = document.getElementById('catalog-root');
  if (!container) return;

  const currentPath = readPath();
  const needsEagerIcons = currentPath === '/icons' || currentPath === '/components/icons';
  const IconsView = needsEagerIcons ? (await import('./icons-page')).default : undefined;
  const tree = <App initialPath={currentPath} IconsView={IconsView} />;

  // Only hydrate when the pre-rendered static HTML matches the resolved client route
  // (avoids React #418 mismatches on legacy hashes, query aliases, or 404 fallbacks).
  if (container.hasChildNodes() && container.dataset.ssrPath === currentPath) {
    hydrateRoot(container, tree);
  } else {
    container.replaceChildren();
    delete container.dataset.ssrPath;
    createRoot(container).render(tree);
  }
}

void mount();
