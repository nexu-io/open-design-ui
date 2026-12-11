import { useEffect, useState, type AnchorHTMLAttributes } from 'react';
import registry from 'open-design-ui/registry.json';

const rawBase = import.meta.env.BASE_URL || '/';
const basePrefix = rawBase.endsWith('/') ? rawBase.slice(0, -1) : rawBase;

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

export function navigate(path: string) {
  const full = withBase(path);
  if (full === window.location.pathname && !window.location.search && !window.location.hash) return;
  window.history.pushState(null, '', full);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

function readPath() {
  const pathname = stripBase(window.location.pathname);
  const { hash } = window.location;
  if (pathname === '/' && /^#\/(?:components|icons|guide|tokens)(?:\/|$)/.test(hash)) {
    return hash.slice(1).replace(/\/+$/, '');
  }
  if (pathname === '/' && registry.items.some((item) => hash === '#' + item.name)) {
    return '/components/' + hash.slice(1);
  }
  return pathname.replace(/\/+/g, '/').replace(/\/$/, '') || '/components';
}

export function useCatalogPath() {
  const [path, setPath] = useState(readPath);
  useEffect(() => {
    const syncPath = () => {
      const current = readPath();
      const target = withBase(current);
      if (window.location.pathname !== target || window.location.hash) {
        window.history.replaceState(null, '', target + window.location.search);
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
