import { createContext, useContext, useEffect, useState, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { usesReactEntry } from './route-entry';
import registry from 'open-design-ui/registry.json';

const rawBase = import.meta.env.BASE_URL || '/';
const basePrefix = rawBase.endsWith('/') ? rawBase.slice(0, -1) : rawBase;

const InitialPathContext = createContext<string | undefined>(undefined);

export function CatalogRouterProvider({
  initialPath,
  children,
}: {
  initialPath?: string;
  children: ReactNode;
}) {
  return <InitialPathContext.Provider value={initialPath}>{children}</InitialPathContext.Provider>;
}

export function withBase(route: string) {
  const normalized = route.startsWith('/') ? route : `/${route}`;
  return `${basePrefix}${normalized}`;
}

function stripBase(pathname: string) {
  if (basePrefix && pathname.startsWith(basePrefix)) {
    const rest = pathname.slice(basePrefix.length);
    return rest || '/';
  }
  return pathname;
}

function withDebugQuery(url: string): string {
  if (typeof window === 'undefined') return url;
  if (new URLSearchParams(window.location.search).get('debug') !== 'ui') return url;
  const parsed = new URL(url, window.location.origin);
  parsed.searchParams.set('debug', 'ui');
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

export function navigate(path: string) {
  if (typeof window === 'undefined') return;
  const full = withDebugQuery(withBase(path));
  const current = window.location.pathname + window.location.search;
  if (full === current && !window.location.hash) return;
  // Crossing between the guide and catalogue requires loading the destination entry.
  if (usesReactEntry(window.location.pathname) !== usesReactEntry(new URL(full, window.location.origin).pathname)) {
    window.location.assign(full);
    return;
  }
  window.history.pushState(null, '', full);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

const VALID_COMPONENT_SLUGS = new Set([...registry.items.map((item) => item.name), 'icons']);

const COMPONENT_ALIASES: Record<string, string> = {
  icon: 'icons',
  buttons: 'button',
  'icon-buttons': 'icon-button',
  sliders: 'slider',
  'nav-menu': 'menu',
  composer: 'input',
  thinking: 'thinking-status',
};

export function resolveComponentSlug(raw: string | null | undefined): string {
  if (!raw || raw === 'overview') return 'overview';
  const normalized = COMPONENT_ALIASES[raw] ?? raw;
  return VALID_COMPONENT_SLUGS.has(normalized) ? normalized : 'overview';
}

export function normalizePath(raw: string): string {
  const [pathPart, queryPart] = raw.split('?');
  const cleaned = pathPart.replace(/\/+/g, '/').replace(/\/$/, '') || '/';
  if (cleaned === '/' || cleaned === '/home' || cleaned === '/overview' || cleaned === '/introduction') {
    return '/';
  }
  if (cleaned === '/tokens' || cleaned === '/neutral' || cleaned === '/functional' || cleaned === '/brand') {
    return '/colors';
  }
  if (cleaned === '/typography') return '/text';
  if (cleaned === '/components' && queryPart) {
    const slug = resolveComponentSlug(new URLSearchParams(queryPart).get('component'));
    return slug === 'overview' ? '/components' : `/components/${slug}`;
  }
  if (cleaned.startsWith('/components/')) {
    const rawSlug = cleaned.slice('/components/'.length).split('/')[0];
    const slug = resolveComponentSlug(rawSlug);
    return slug === 'overview' ? '/components' : `/components/${slug}`;
  }
  return cleaned;
}

export function readPath(fallback = '/'): string {
  if (typeof window === 'undefined') return normalizePath(fallback);
  const pathname = stripBase(window.location.pathname);
  const { hash, search } = window.location;
  if (pathname === '/' && hash.startsWith('#/')) {
    return normalizePath(hash.slice(1));
  }
  if (pathname === '/' && registry.items.some((item) => hash === '#' + item.name)) {
    return '/components/' + hash.slice(1);
  }
  if (pathname === '/' && !search) {
    return '/';
  }
  return normalizePath(pathname + search);
}

export function useCatalogPath() {
  const initialPath = useContext(InitialPathContext);
  const [path, setPath] = useState(() =>
    typeof window === 'undefined' ? normalizePath(initialPath ?? '/') : readPath(initialPath ?? '/'),
  );
  useEffect(() => {
    const syncPath = () => {
      const current = readPath();
      const target = withDebugQuery(withBase(current));
      const currentFull = window.location.pathname + window.location.search;
      if (currentFull !== target || window.location.hash) {
        window.history.replaceState(null, '', target);
      }
      setPath(current);
    };
    syncPath();
    window.addEventListener('popstate', syncPath);
    window.addEventListener('hashchange', syncPath);
    return () => {
      window.removeEventListener('popstate', syncPath);
      window.removeEventListener('hashchange', syncPath);
    };
  }, []);
  return path;
}

export function DocLink({ href, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <a
      {...props}
      href={withBase(href)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        navigate(href);
      }}
    />
  );
}
