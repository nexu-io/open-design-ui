# Open Design UI

Shared React UI components, semantic design tokens, and 3,229 icons for Open Design.

- **Live Docs & Interactive Catalogue**: [https://ui.open-design.ai](https://ui.open-design.ai)
- **React 18 & 19**: `peerDependencies` supports `react: "^18.0.0 || ^19.0.0"`
- **Accessible primitives**: Native HTML semantics + `@base-ui/react`
- **No host CSS pollution**: `open-design-ui/styles.css` omits global Tailwind preflight and palette resets
- **Agent-ready**: Ships `open-design-ui/registry.json` and `open-design-ui/icons/manifest.json` for AI agents and runtime UI inspectors

## Install

```sh
npm install open-design-ui @base-ui/react
```

## Quick Start

Import `open-design-ui/styles.css` once at your app entry, then import components by subpath:

```tsx
import { useState } from 'react';
import 'open-design-ui/styles.css';
import { Button } from 'open-design-ui/button';
import { RiAddLine, RiVolumeMuteLine } from 'open-design-ui/icons';
import { Slider } from 'open-design-ui/slider';

export function Controls() {
  const [zoom, setZoom] = useState(100);
  return (
    <>
      <Button type="button" variant="primary" icon={<RiAddLine />} onClick={() => setZoom(100)}>
        New canvas
      </Button>
      <Button
        type="button"
        variant="secondary"
        aria-label="Half zoom"
        icon={<RiVolumeMuteLine />}
        onClick={() => setZoom(50)}
      />
      <Slider label="Zoom" min={25} max={200} step={5} value={zoom} onPreview={setZoom} onCommit={setZoom} />
    </>
  );
}
```

## Field sizes and validation

`Input`, `InputNumber` and `Mentions` inherit the `Form` size. Set `size` to `mini`, `small`, `default` or `large` for heights of 24, 28, 32 or 38px. A field can override its inherited size.

```tsx
import 'open-design-ui/styles.css';
import { Button } from 'open-design-ui/button';
import { Form, FormItem } from 'open-design-ui/form';
import { Input } from 'open-design-ui/input';

export function Profile({ save }: { save: (name: string) => void }) {
  return (
    <Form<{ name: string }> size="small" onFormSubmit={({ name }) => save(name)}>
      <FormItem name="name" label="Display name" required>
        <Input showCount maxLength={30} />
      </FormItem>
      <Button type="submit">Save</Button>
    </Form>
  );
}
```

## Theming

Tokens activate automatically on `:root` (compatible with `[data-od-ui]`, `[data-odui]`, and `[data-motion-ui]`):

- System preference: automatic via `prefers-color-scheme`
- Dark theme: `data-theme="dark"` or `.dark` on `<html>`
- Light theme: `data-theme="light"` (or `data-theme="paper"`) on `<html>`

## Entrypoints

Browse interactive examples and prop tables at [https://ui.open-design.ai/components](https://ui.open-design.ai/components).

| Import | Purpose |
| --- | --- |
| `open-design-ui/button` | Text buttons use 24/28/32/38px heights for `xs`/`sm`/`md`/`lg` with separate `wide` and icon-only sizing. Supports `primary`, `secondary`, `outline`, `ghost`, `danger`, `plain` and `loading`. |
| `open-design-ui/input` | `Input` for single-line text, status, affixes, grouped controls, character counts and native input refs. |
| `open-design-ui/prompt-input` | `PromptInput` for page, dock and compact prompt editing. If a development build used `Input` for prompts, migrate it and its type to `PromptInput` and `PromptInputProps` here. |
| `open-design-ui/input-number` | `InputNumber` for numeric stepping, precision, optional thousands separators and units. |
| `open-design-ui/form` | `Form` and `FormItem` for labels, validation, responsive layouts, field sizes and typed submission. |
| `open-design-ui/mentions` | `Mentions` for inline @ suggestions and single-member selection with custom avatars. |
| `open-design-ui/icon-button` | Deprecated compatibility wrapper for circular icon-only buttons. Prefer `<Button icon={...} aria-label="..." />`. |
| `open-design-ui/slider` | Base UI range slider with `onPreview`, `onCommit`, Escape / right-click drag abort, and keyboard navigation |
| `open-design-ui/bend-slider` | Tactile 61-tick elastic SVG curve slider with spring lift, `DM Serif Text` readout, pointer capture, and keyboard navigation |
| `open-design-ui/<component>` | 28 additional components across General (`blur`, `typography`), Layout (`divider`, `flex`, `grid`, `layout`, `masonry`, `space`, `splitter`), Navigation (`breadcrumb`, `dropdown`, `menu`, `pagination`, `tabs`), Data Entry (`cascader`, `checkbox`, `color-picker`, `date-picker`), Data Display (`avatar`, `badge`, `popover`), Feedback (`alert`), and OpenDesign (`dark-mode`, `canvas-dock`, `rail-recent-menu`, `thinking-status`, `tabs-sliding`, `task-progress`) |
| `open-design-ui/cn` | `tailwind-merge` helper aware of `text-step-*` and `ctl`/`ctl-sm`/`ctl-lg` scales |
| `open-design-ui/inspector` | Optional lazy-loadable runtime UI inspector (`?debug=ui`) outlining mounted `open-design-ui` controls (solid) and unmigrated native controls (dashed) |
| `open-design-ui/icons` | 3,229 tree-shakable React icons (`Ri*` from Remix Icon 4.9.1 + custom `Od*`), default `16px`, `currentColor`, auto ARIA |
| `open-design-ui/icons/<name>` | Direct single-icon ESM default import (e.g. `open-design-ui/icons/sun-line`) for zero-barrel-load bundlers |
| `open-design-ui/icons/manifest.json` | Lightweight icon index (`export`, `name`, `category`, `style`, `source`) for agents & docs search |
| `open-design-ui/styles.css` | Standalone compiled component styles + semantic tokens (component-scoped reset only) |
| `open-design-ui/tokens.css` | Canonical `--od-*` CSS custom properties (with transitional `--motion-*` and `--design-*` compatibility aliases) |
| `open-design-ui/tokens.json` | Machine-readable token catalog (design primitives, light/dark `--od-*` roles, `@theme` scales) |
| `open-design-ui/theme.css` | Tailwind CSS v4 `@theme` layer, layered picker styles, and reduced-motion-safe `@utility duration-*` |
| `open-design-ui/fonts.css` | Optional bundled `Albert Sans`, `JetBrains Mono` (500), and `DM Serif Text` (400) (SIL OFL) |
| `open-design-ui/registry.json` | Machine-readable manifest of all 37 registered components |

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
- **Extensible & host-decoupled**: Supports `labels`, `container`, `mountLayer`, `nativeControls`, `extraGroups`, `defaultOpen`, and `onClose`.

## Links & Agent Skills

- Live Docs: https://ui.open-design.ai
- GitHub: https://github.com/nexu-io/open-design-ui
- Lint Guard: `npm install -D open-design-ui-lint`
- Agent Skills: `npx skills add nexu-io/open-design-ui`

## License

Apache-2.0. Originated in `nexu-io/openmotion` (PRs #655, #688, #687, #693) and `open-design`.
Icons from Remix Icon 4.9.1 are governed by Remix Icon License v1.0 (see `remix-icon-LICENSE.txt` and `remix-icon-NOTICE.txt`).
