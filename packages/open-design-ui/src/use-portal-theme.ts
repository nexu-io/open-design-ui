import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// A body portal inherits the document theme but leaves any nested theme scope.
export function usePortalTheme<T extends HTMLElement>(
  open: boolean,
  externalRef?: RefObject<T | null>,
  revision = 0,
) {
  const internalRef = useRef<T>(null);
  const anchorRef = externalRef ?? internalRef;
  const [theme, setTheme] = useState<string>();

  useClientLayoutEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor || !open) return;
    const body = anchor.ownerDocument.body;
    const sync = () => {
      const scope = anchor.closest<HTMLElement>(
        '[data-theme="light"], [data-theme="dark"], [data-theme="paper"], .dark',
      );
      setTheme(
        scope && body.contains(scope) && scope !== body ? (scope.dataset.theme ?? "dark") : undefined,
      );
    };
    sync();
    const observer = new MutationObserver(sync);
    for (let node: HTMLElement | null = anchor; node && node !== body; node = node.parentElement) {
      observer.observe(node, { attributes: true, attributeFilter: ["class", "data-theme"] });
    }
    return () => observer.disconnect();
  }, [open, anchorRef, revision]);

  return { ref: anchorRef, theme };
}
