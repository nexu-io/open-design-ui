---
name: open-design-ui
description: Use and apply Open Design UI components and semantic tokens in React apps. Use when installing open-design-ui, wiring Button/IconButton/Slider into a feature, migrating native controls, or reviewing component and token compliance.
---

# Open Design UI

Use `open-design-ui` components and semantic design tokens consistently across React 18 and React 19 apps.

## Discovery

Read `node_modules/open-design-ui/registry.json` (or `packages/open-design-ui/registry.json` inside this repository) first. It is the source of truth for every component's subpath import, named export, usage example, and adoption mode. For icons, look up exact `Ri*` / `Od*` export names in `node_modules/open-design-ui/icons-manifest.json` (`open-design-ui/icons/manifest.json`).

## Principles

1. **Prefer subpath imports.** Import `open-design-ui/button`, `open-design-ui/icon-button`, and `open-design-ui/slider` rather than deep internal paths.
2. **Reuse semantic tokens, not raw literals.** Never hardcode hex/rgb colors or manual `dark:` overrides when a semantic token exists. See [styling.md](./rules/styling.md).
3. **Preserve behavior and accessibility.** Keep native button `type`, handlers, disabled/loading state, accessible labels, and keyboard interaction intact. See [composition.md](./rules/composition.md).
4. **Use unified tree-shakable icons.** Import named icons from `open-design-ui/icons` (backed by Remix Icon 4.9.1 + custom `Od*` SVGs) instead of third-party icon libraries or hand-written `<svg>`. Core controls still accept `ReactNode` icons for incremental migration. See [icons.md](./rules/icons.md).

## Applying or Migrating a Control

1. Inspect the target call site and record its behavior, native `type`, accessible name, layout, and visual states.
2. Load one stylesheet contract once at app entry:
   - Standalone React apps: `import 'open-design-ui/styles.css'`
   - Tailwind v4 apps: `@import "open-design-ui/theme.css";` (plus `@source` if compiling utility classes from the host)
   - Token variables only: `import 'open-design-ui/tokens.css'`
3. Replace the control using its registry subpath import (`open-design-ui/button`, `open-design-ui/icon-button`, `open-design-ui/slider`). Keep feature state, domain validation, and persistence in the calling feature.
4. For `Slider`, keep transient drag feedback in `onPreview` and durable writes in `onCommit`.
5. Run the host project's typecheck, design/lint checks, and focused feature tests, and verify both light and dark themes plus keyboard focus.

## Runtime UI Inspector (`?debug=ui`)

To audit control migration at runtime without bloating the main bundle, lazy-load `open-design-ui/inspector` behind a URL query flag:

```tsx
import { lazy, Suspense, useEffect, useState } from 'react';

const ComponentInspector = lazy(() => import('open-design-ui/inspector'));

const [debugUi, setDebugUi] = useState(false);
useEffect(() => {
  setDebugUi(new URLSearchParams(window.location.search).get('debug') === 'ui');
}, []);

{debugUi ? (
  <Suspense fallback={null}>
    <ComponentInspector onClose={() => setDebugUi(false)} />
  </Suspense>
) : null}
```

- Requires only `open-design-ui/styles.css` or `open-design-ui/tokens.css` (inspector styles are self-contained and theme-aware).
- Outlines mounted `registry.json` controls (`[data-odui-component]`) with a solid accent border and unmigrated native controls (`button`, `input[type="range"]`) with a dashed warning border.
- Pass `labels` for host i18n, `container` or `mountLayer` for top-layer modal promotion, and `nativeControls` / `extraGroups` to customize inspected selectors.
