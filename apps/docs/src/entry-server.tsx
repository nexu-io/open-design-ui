import { catalogExample } from './catalog-sources';
import { renderToString } from 'react-dom/server';
import { App } from './app';
import IconsPage from './icons-page';
import { getRouteMeta, PRERENDER_ROUTES } from './routes';

export { PRERENDER_ROUTES };

export function render(routePath: string) {
  const meta = getRouteMeta(routePath);
  const html = renderToString(<App initialPath={meta.path} IconsView={IconsPage} />);
  return {
    html,
    title: meta.title,
    description: meta.description,
  };
}

export function renderCatalogExample(slug: string, id: string) {
  const example = catalogExample(slug, id);
  if (!example) return;
  const Demo = example.Demo;
  return {
    preview: renderToString(<Demo />, { identifierPrefix: id + '-' }),
    code: example.code,
  };
}
