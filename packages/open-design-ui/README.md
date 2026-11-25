# Open Design UI

Shared React UI components and semantic design tokens from Open Design and OpenMotion.

## Install

```sh
npm install open-design-ui @base-ui/react
```

Supports React 18 and React 19 (`react: "^18.0.0 || ^19.0.0"`).

## Quick start

Import the precompiled component stylesheet once at your app entry, then import individual controls by subpath:

```tsx
import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { IconButton } from 'open-design-ui/icon-button';
import { Slider } from 'open-design-ui/slider';
import 'open-design-ui/styles.css';

export function Controls() {
  const [value, setValue] = useState(5);
  return (
    <>
      <Button type="button" variant="primary" onClick={() => setValue(5)}>
        Reset
      </Button>
      <IconButton type="button" aria-label="Reset" icon={<span>↺</span>} onClick={() => setValue(5)} />
      <Slider label="Guidance scale" min={1} max={10} value={value} onCommit={setValue} />
    </>
  );
}
```

### Theming

Tokens activate automatically on `:root` (and remain compatible with `[data-odui]` and `[data-motion-ui]`). Choose an explicit theme with `data-theme="light"`, `data-theme="dark"`, or the `.dark` class; otherwise the theme follows `prefers-color-scheme`.

### Stylesheet entrypoints

| Import | Purpose |
| --- | --- |
| `open-design-ui/styles.css` | Standalone compiled component CSS + tokens (no global Tailwind preflight or palette reset). |
| `open-design-ui/tokens.css` | Pure CSS custom properties (`--motion-*`, floating surface & scrim tokens). |
| `open-design-ui/theme.css` | Tailwind v4 `@theme` layer and `@utility duration-*` for Tailwind v4 host apps. |
| `open-design-ui/fonts.css` | Optional bundled `Albert Sans` and `IBM Plex Mono` (`woff2`, OFL). |
| `open-design-ui/registry.json` | Machine-readable component manifest for AI agents and runtime inspectors. |

## Components

- `open-design-ui/button` — Native `<button>` with `primary`, `secondary`, `ghost`, `danger`, and `plain` variants, `sm` / `md` / `lg` sizes (24 / 28 / 32 px), optional leading icon, and loading state.
- `open-design-ui/icon-button` — Square icon-only button sharing Button's visual contract; requires `aria-label`.
- `open-design-ui/slider` — Bounded numeric range built on `@base-ui/react/slider` with `onPreview`, `onCommit`, Escape / right-click drag abort, and keyboard navigation.

## License

Apache-2.0. Originated in `nexu-io/openmotion` (PRs #655, #688, #687, #693) and `open-design`.
