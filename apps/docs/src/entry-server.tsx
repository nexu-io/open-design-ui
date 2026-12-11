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
