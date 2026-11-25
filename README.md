# Open Design UI

Shared React UI components, semantic design tokens, and AI agent skills for Open Design and OpenMotion.

- **npm package**: [`open-design-ui`](https://www.npmjs.com/package/open-design-ui)
- **Primitives**: Native HTML semantics + [`@base-ui/react`](https://base-ui.com/)
- **Styling**: Tailwind CSS v4 semantic tokens (`Light` + `Dark`, zero global preflight pollution)
- **React compatibility**: React 18 and React 19 (`^18.0.0 || ^19.0.0`)
- **License**: Apache-2.0

## Install

```sh
npm install open-design-ui @base-ui/react
```

```tsx
import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { IconButton } from 'open-design-ui/icon-button';
import { Slider } from 'open-design-ui/slider';
import 'open-design-ui/styles.css';

export function Example() {
  const [value, setValue] = useState(50);
  return (
    <>
      <Button type="button" variant="primary" onClick={() => setValue(50)}>
        Reset
      </Button>
      <IconButton type="button" aria-label="Reset" icon={<span>↺</span>} onClick={() => setValue(50)} />
      <Slider label="Opacity" min={0} max={100} value={value} onCommit={setValue} />
    </>
  );
}
```

### Stylesheet entrypoints

- `open-design-ui/styles.css` — Standalone compiled component styles + tokens (component-scoped reset only; does not clobber host styles).
- `open-design-ui/tokens.css` — Pure CSS custom properties (`--motion-*`, floating surface & scrim variables).
- `open-design-ui/theme.css` — Tailwind v4 `@theme` layer and reduced-motion-safe `@utility duration-*`.
- `open-design-ui/fonts.css` — Optional bundled `Albert Sans` and `IBM Plex Mono` (`woff2`, OFL).
- `open-design-ui/registry.json` — Machine-readable component manifest for AI agents and UI inspectors.

## Repository layout

```text
open-design-ui/
├── packages/open-design-ui/   # Publishable npm package, tokens, tests & build scripts
├── apps/docs/                 # Vite component catalogue & token documentation site
├── skills/                    # Agent Skills (installable via `npx skills add OpenDesignHQ/open-design-ui`)
│   ├── open-design-ui/        # Consumer skill + modular styling/composition/icon rules
│   ├── odui-dev/              # Local catalogue preview & review workflow
│   ├── odui-build/            # Component & token authoring workflow
│   └── odui-check/            # Pre-PR & pre-release verification workflow
├── .changeset/                # Changesets version & changelog management
└── .github/workflows/         # CI, npm OIDC release & GitHub Pages docs deploy
```

## Local development

```sh
npm install
npm run dev          # Start docs catalogue with HMR against source
npm run check        # Token sync, contrast, boundaries, registry/export parity & typecheck
npm run test         # Vitest unit, a11y, preview-state parity & CSS class tests
npm run build        # Build packages/open-design-ui/dist
npm run smoke        # npm pack + clean consumer typecheck & bundle check
npm run build:docs   # Build static docs site into apps/docs/dist
```

## Agent Skills

Install the consumer skill into any project:

```sh
npx skills add OpenDesignHQ/open-design-ui
```

See [AGENTS.md](./AGENTS.md), [CONTRIBUTING.md](./CONTRIBUTING.md), and [RELEASING.md](./RELEASING.md) for contributor and release workflows.

## Provenance

Extracted as a standalone repository from `nexu-io/openmotion` (PRs #655, #688, #687, #693) and `open-design` (`20c49e75c`).
