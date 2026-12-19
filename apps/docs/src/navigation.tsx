import { createContext, useContext, useEffect, useState, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { references } from './catalog';
import { useLocale, type Locale } from './locale';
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

function withPreservedQuery(url: string): string {
  if (typeof window === 'undefined') return url;
  const currentParams = new URLSearchParams(window.location.search);
  const debugUi = currentParams.get('debug') === 'ui';
  const lang = currentParams.get('lang');
  if (!debugUi && !lang) return url;
  const parsed = new URL(url, window.location.origin);
  if (debugUi) parsed.searchParams.set('debug', 'ui');
  if (lang && !parsed.searchParams.has('lang')) parsed.searchParams.set('lang', lang);
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

export function navigate(path: string) {
  if (typeof window === 'undefined') return;
  const full = withPreservedQuery(withBase(path));
  const current = window.location.pathname + window.location.search + window.location.hash;
  if (full === current) return;
  window.history.pushState(null, '', full);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

const VALID_COMPONENT_SLUGS = new Set([
  ...registry.items.map((item) => item.name),
  ...references.map((item) => item.id),
  'icons',
]);

const COMPONENT_ALIASES: Record<string, string> = {
  icon: 'icons',
  buttons: 'button',
  'icon-buttons': 'icon-button',
  sliders: 'slider',
  'nav-menu': 'menu',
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
    let previousHash = window.location.hash;
    const syncPath = () => {
      const pathname = stripBase(window.location.pathname);
      const rawHash = window.location.hash;
      const legacyHashRedirect =
        pathname === '/' &&
        (rawHash.startsWith('#/') || registry.items.some((item) => rawHash === '#' + item.name));
      const current = readPath();
      const hash = legacyHashRedirect ? '' : rawHash;
      const target = withPreservedQuery(withBase(current + hash));
      const currentFull = window.location.pathname + window.location.search + window.location.hash;
      if (currentFull !== target) {
        window.history.replaceState(null, '', target);
      }
      setPath(current);
      if (hash) {
        document.getElementById(hash.slice(1))?.scrollIntoView();
      } else if (previousHash && !legacyHashRedirect) {
        window.scrollTo(0, 0);
      }
      previousHash = hash;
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

function withLocaleHref(route: string, locale: Locale): string {
  const full = withBase(route);
  if (locale !== 'en') return full;
  const [beforeHash, hashPart] = full.split('#');
  const [pathPart, queryPart] = beforeHash.split('?');
  const params = new URLSearchParams(queryPart ?? '');
  if (!params.has('lang')) params.set('lang', 'en');
  const query = params.toString();
  return `${pathPart}${query ? `?${query}` : ''}${hashPart !== undefined ? `#${hashPart}` : ''}`;
}

export function DocLink({ href, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const { locale } = useLocale();
  return (
    <a
      {...props}
      href={withLocaleHref(href, locale)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        navigate(href);
      }}
    />
  );
}
