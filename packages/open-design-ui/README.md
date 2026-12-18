# Open Design UI

Shared React UI controls and semantic design tokens from Open Design and OpenMotion.

- **React 18 & 19**: `peerDependencies` supports `react: "^18.0.0 || ^19.0.0"`
- **Accessible primitives**: Native HTML semantics + `@base-ui/react`
- **No host CSS pollution**: `open-design-ui/styles.css` omits global Tailwind preflight and palette resets
- **Agent-ready**: Ships `open-design-ui/registry.json` for AI agents and runtime UI inspectors

## Install

```sh
npm install open-design-ui @base-ui/react
```

## Quick Start

Import `open-design-ui/styles.css` once at your app entry, then import components by subpath:

```tsx
import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { IconButton } from 'open-design-ui/icon-button';
import { RiVolumeMuteLine } from 'open-design-ui/icons';
import { Slider } from 'open-design-ui/slider';
import 'open-design-ui/styles.css';

export function Controls() {
  const [opacity, setOpacity] = useState(68);
  return (
    <>
      <Button type="button" variant="primary" onClick={() => setOpacity(100)}>
        Reset
      </Button>
      <IconButton
        type="button"
        aria-label="Half opacity"
        icon={<RiVolumeMuteLine />}
        onClick={() => setOpacity(50)}
      />
      <Slider label="Opacity" min={0} max={100} value={opacity} onCommit={setOpacity} />
    </>
  );
}
```

## Theming

Tokens activate automatically on `:root` (compatible with `[data-od-ui]`, `[data-odui]`, and `[data-motion-ui]`):

- System preference: automatic via `prefers-color-scheme`
- Dark theme: `data-theme="dark"` or `.dark` on `<html>`
- Light theme: `data-theme="light"` (or `data-theme="paper"`) on `<html>`

## Entrypoints

| Import | Purpose |
| --- | --- |
| `open-design-ui/button` | Text buttons use 24/28/32/36px heights for `xs`/`sm`/`md`/`lg` with separate `wide` and icon-only sizing. Supports `primary`, `secondary`, `outline`, `ghost`, `danger`, `plain` and `loading`. |
| `open-design-ui/prompt-input` | `PromptInput` and `PromptInputProps` for the page, dock and compact prompt editor. The old `open-design-ui/input` entry still exports `Input` and `InputProps`. The ordinary input, form, numeric input and mentions demos are copyable recipes in the catalogue. |
| `open-design-ui/icon-button` | Circular icon-only button (`xs`/`sm`/`md`/`lg`: `28`/`32`/`36`/`40 px`); requires `aria-label` |
| `open-design-ui/slider` | Base UI range slider with `onPreview`, `onCommit`, Escape / right-click drag abort, and keyboard navigation |
| `open-design-ui/bend-slider` | Tactile 61-tick elastic SVG curve slider with spring lift, `DM Serif Text` readout, pointer capture, and keyboard navigation |
| `open-design-ui/<component>` | 20 foundation components aligned with OpenDesign v33 (`alert`, `avatar`, `badge`, `blur`, `breadcrumb`, `dark-mode`, `divider`, `dropdown`, `flex`, `grid`, `layout`, `masonry`, `menu`, `pagination`, `popover`, `space`, `splitter`, `tabs`, `typography`) |
| `open-design-ui/cn` | `tailwind-merge` helper aware of `text-step-*` and `ctl`/`ctl-sm`/`ctl-lg` scales |
| `open-design-ui/inspector` | Optional lazy-loadable runtime UI inspector (`?debug=ui`) outlining mounted `open-design-ui` controls (solid) and unmigrated native controls (dashed) |
| `open-design-ui/icons` | Tree-shakable React icons (`Ri*` from Remix Icon 4.9.1 + custom `Od*`), default `16px`, `currentColor`, auto ARIA |
| `open-design-ui/icons/<name>` | Direct single-icon ESM default import (e.g. `open-design-ui/icons/sun-line`) for zero-barrel-load bundlers |
| `open-design-ui/icons/manifest.json` | Lightweight icon index (`export`, `name`, `category`, `style`, `source`) for agents & docs search |
| `open-design-ui/styles.css` | Standalone compiled component styles + semantic tokens (component-scoped reset only) |
| `open-design-ui/tokens.css` | Canonical `--od-*` CSS custom properties (with transitional `--motion-*` and `--design-*` compatibility aliases) |
| `open-design-ui/tokens.json` | Machine-readable token catalog (design primitives, light/dark `--od-*` roles, `@theme` scales) |
| `open-design-ui/theme.css` | Tailwind CSS v4 `@theme` layer and reduced-motion-safe `@utility duration-*` |
| `open-design-ui/fonts.css` | Optional bundled `Albert Sans`, `JetBrains Mono` (500), and `DM Serif Text` (400) (SIL OFL) |
| `open-design-ui/registry.json` | Machine-readable component manifest |

## Runtime UI Inspector

Mount the optional runtime UI inspector on demand (for example gated by `?debug=ui`) so it stays completely out of your main bundle:

```tsx
import { lazy, Suspense, useEffect, useState } from 'react';

const ComponentInspector = lazy(() => import('open-design-ui/inspector'));

export function App() {
  const [debugUi, setDebugUi] = useState(false);

  useEffect(() => {
    setDebugUi(new URLSearchParams(window.location.search).get('debug') === 'ui');
  }, []);

  return (
    <>
      {/* Your app */}
      {debugUi ? (
        <Suspense fallback={null}>
          <ComponentInspector onClose={() => setDebugUi(false)} />
        </Suspense>
      ) : null}
    </>
  );
}
```

- **Self-contained themed styles**: Uses only `--od-*` semantic tokens (works with `open-design-ui/styles.css` or `open-design-ui/tokens.css` in both light and dark themes).
- **Live counts & outlines**: Reads the built-in `registry.json` (`[data-odui-component="<name>"]`, solid accent outline) alongside unmigrated native controls (`button` and `input[type="range"]`, dashed warning outline) with live `MutationObserver` updates.
- **Extensible & host-decoupled**: Supports `labels` (i18n overrides for `title`, `hint`, `close`, `dragHint`, `nativeButtons`, `nativeSliders`), `container`, `mountLayer` (for top-layer modal/popover promotion), `nativeControls`, `extraGroups`, `defaultOpen`, and `onClose`.

## Repository & Agent Skills

- GitHub: https://github.com/nexu-io/open-design-ui
- Agent Skills: `npx skills add nexu-io/open-design-ui`

## License

Apache-2.0. Originated in `nexu-io/openmotion` (PRs #655, #688, #687, #693) and `open-design`.
Icons from Remix Icon 4.9.1 are governed by Remix Icon License v1.0 (see `remix-icon-LICENSE.txt` and `remix-icon-NOTICE.txt`).
