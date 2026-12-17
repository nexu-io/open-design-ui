import { useEffect, useLayoutEffect, useRef, useState } from "react";

const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// A body portal inherits the document theme but leaves any nested theme scope.
export function usePortalTheme<T extends HTMLElement>(open: boolean) {
  const ref = useRef<T>(null);
  const [theme, setTheme] = useState<string>();

  useClientLayoutEffect(() => {
    const anchor = ref.current;
    if (!anchor || !open) return;
    const body = anchor.ownerDocument.body;
    const sync = () => {
      const scope = anchor.closest<HTMLElement>(
        '[data-theme="light"], [data-theme="dark"], [data-theme="paper"], .dark'
      );
      setTheme(
        scope && body.contains(scope) && scope !== body ? scope.dataset.theme ?? "dark" : undefined
      );
    };
    sync();
    const observer = new MutationObserver(sync);
    for (let node: HTMLElement | null = anchor; node && node !== body; node = node.parentElement) {
      observer.observe(node, { attributes: true, attributeFilter: ["class", "data-theme"] });
    }
    return () => observer.disconnect();
  }, [open]);

  return { ref, theme };
}
