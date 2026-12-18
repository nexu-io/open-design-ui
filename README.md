<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/banner-light.svg">
    <img src="docs/assets/banner-light.svg" width="100%" alt="Open Design UI — Shared React controls, semantic design tokens, and Agent Skills">
  </picture>
</p>

<p align="center">
  <strong>Shared React UI controls, semantic design tokens, and Agent Skills for Open Design &amp; OpenMotion.</strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/open-design-ui"><img src="https://img.shields.io/badge/npm-open--design--ui-121212?style=flat-square&logo=npm&logoColor=white" alt="npm: open-design-ui"></a>
  <a href="packages/open-design-ui/package.json"><img src="https://img.shields.io/badge/React-18%20%7C%2019-202123?style=flat-square&logo=react&logoColor=61dafb" alt="React 18 and 19"></a>
  <a href="https://base-ui.com/"><img src="https://img.shields.io/badge/Primitives-Base%20UI-202123?style=flat-square" alt="Built on Base UI"></a>
  <a href="packages/open-design-ui/tokens/tokens.json"><img src="https://img.shields.io/badge/Tokens-Tailwind%20v4-202123?style=flat-square&logo=tailwindcss&logoColor=38bdf8" alt="Tailwind CSS v4 tokens"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-007106?style=flat-square" alt="Apache-2.0 License"></a>
</p>

<p align="center">
  <a href="#quick-start">Quick Start</a> ·
  <a href="#components">Components</a> ·
  <a href="#tokens--stylesheets">Tokens &amp; CSS</a> ·
  <a href="#agent-skills--registry">Agent Skills</a> ·
  <a href="#local-development">Local Dev</a> ·
  <a href="#repository-architecture">Architecture</a>
</p>

<div align="center">

**English** · [简体中文](README.zh-CN.md)

</div>

---

## Why Open Design UI

- **Single source of truth for tokens.** Every semantic color, neutral step, control height (`24 / 28 / 32 px`), radius, and reduced-motion-safe duration lives in [`tokens.json`](packages/open-design-ui/tokens/tokens.json) with automated light/dark key parity, zero dangling `var(--*)` checks, and WCAG AA contrast gates.
- **Zero host CSS pollution.** `open-design-ui/styles.css` (~48 kB, including transitional `--motion-*` compatibility aliases) omits Tailwind's global preflight and palette resets—only `[data-odui-component]` subtrees receive a scoped box-model reset, so Tailwind v4 apps and non-Tailwind apps alike keep their own styles intact.
- **Accessible by default, reviewable by state.** Built on native HTML semantics and [`@base-ui/react`](https://base-ui.com/) with zero icon-library lock-in (`icon?: ReactNode`). Every interactive state (`hover`, `active`, `focus-visible`) is test-verified in parity with `data-[preview-state]` for deterministic visual review.
- **Agent-native distribution.** Ships a machine-readable [`registry.json`](packages/open-design-ui/registry.json) inside the npm package plus repository-root [`skills/`](skills/) so coding agents discover imports, rules, and verification steps without guessing.

---

## Quick Start

### 1. Install

```sh
npm install open-design-ui @base-ui/react
```

Supports **React 18** and **React 19** (`react: "^18.0.0 || ^19.0.0"`).

### 2. Import styles & components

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 320 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button type="button" variant="primary" onClick={() => setOpacity(100)}>
          Reset opacity
        </Button>
        <IconButton
          type="button"
          aria-label="Half opacity"
          icon={<RiVolumeMuteLine />}
          onClick={() => setOpacity(50)}
        />
      </div>

      <Slider
        label="Opacity"
        min={0}
        max={100}
        step={1}
        value={opacity}
        onCommit={setOpacity}
      />
    </div>
  );
}
```

### 3. Control theme

Tokens activate automatically on `:root` (while remaining compatible with `[data-od-ui]`, `[data-odui]`, and `[data-motion-ui]`):

| Theme mode | How to set |
| --- | --- |
| **System default** | No attribute needed — follows `prefers-color-scheme` |
| **Force Dark** | `data-theme="dark"` or `.dark` class on `<html>` |
| **Force Light** | `data-theme="light"` (or legacy `data-theme="paper"`) on `<html>` |

---

## Components

Prefer **subpath imports** (`open-design-ui/<component>`) for optimal tree-shaking and registry alignment; a barrel export (`open-design-ui`) is also available.

| Component | Subpath Import | Primitive | Adoption | Highlights |
| --- | --- | --- | --- | --- |
| **Button** | `open-design-ui/button` | Native `<button>` | `enforced` | Text buttons use `xs`/`sm`/`md`/`lg` heights of 24/28/32/36px. Supports `icon`, `wide`, `loading` and `aria-disabled`. |
| **IconButton** | `open-design-ui/icon-button` | Native `<button>` | `opt-in` | Legacy circular action. Prefer `Button` with `icon` and `aria-label`. |
| **PromptInput** | `open-design-ui/prompt-input` | Native `<textarea>` | `opt-in` | Page, dock and compact prompt editor. `Input` from `open-design-ui/input` remains a compatibility alias. |
| **Slider** | `open-design-ui/slider` | `@base-ui/react/slider` | `enforced` | Bounded numeric range with `onPreview` vs `onCommit`, `onTrack`, 24 px WCAG hit target, Escape & right-click drag abort |

All controls emit both `data-slot="<name>"` and `data-odui-component="<name>"` for styling hooks and runtime UI inspection.

---

## Tokens & Stylesheets

Pick the CSS entrypoint that fits your host application:

| Entrypoint | Best for | What it contains |
| --- | --- | --- |
| `open-design-ui/styles.css` | Standalone React apps (with or without Tailwind) | Compiled component utilities + semantic tokens + `[data-odui-component]` scoped reset (no global preflight) |
| `open-design-ui/tokens.css` | Any web/CSS consumer needing raw design variables | Shared and themed `--od-*` properties, including surfaces, borders, scrims, and transitional `--motion-*` / `--design-*` aliases |
| `open-design-ui/theme.css` | Tailwind CSS v4 host apps | Imports `tokens.css`, registers `@theme static` semantic utilities (`bg-surface`, `text-text-0`, `h-ctl`, `text-step-*`), and reduced-motion-safe `@utility duration-*` |
| `open-design-ui/fonts.css` | Apps matching Open Design typography | Optional bundled `Albert Sans` (variable) & `IBM Plex Mono` (`woff2`, SIL OFL) |
| `open-design-ui/cn` | Callers merging custom control/type classes | `tailwind-merge` helper aware of `text-step-*` and `ctl`/`ctl-sm`/`ctl-lg` scales |
| `open-design-ui/inspector` | On-demand `?debug=ui` migration auditing | Optional lazy-loadable runtime overlay outlining mounted `open-design-ui` controls (solid) and native controls (dashed), with self-contained themed styles, `labels`, `mountLayer`, `nativeControls`, and `extraGroups` |
| `open-design-ui/icons` | Unified icons across apps & agents | 3,229 tree-shakable `Ri*` icons (Remix Icon 4.9.1) + custom `Od*` slot, default `16px`, `currentColor`, auto ARIA |
| `open-design-ui/icons/manifest.json` | AI agents & icon pickers | Lightweight icon metadata index (`export`, `name`, `category`, `style`, `source`) |
| `open-design-ui/registry.json` | AI agents & runtime inspectors | Machine-readable component metadata, imports, dependencies, and examples |

Use `--od-shell` for navigation and `--od-bg` for the page. Inline cards and prompt composers use `--od-card` (Tailwind `bg-card`). Menus and popovers use `--od-raised`. In dark mode, the page, card and raised surfaces resolve to `#121212`, `#242424` and `#353535` respectively. Legacy `--motion-*` and `--design-*` surface names remain available as transitional compatibility aliases.

Use `--od-border-faint` (Tailwind `border-border-faint`) for decorative panel and card outlines when spacing or background color already separates the content. It resolves to `#282828` in dark mode and N2 (`#F7F7F7`) in light mode. For more contrast, use `--od-border-subtle`, `--od-border` or `--od-border-strong`, in that order. Keep the dedicated control, focus and selection styles for interactive states.

---

## Agent Skills & Registry

Skills live directly under [`skills/`](skills/) following the Agent Skills convention (similar to `shadcn-ui/ui`):

```sh
npx skills add nexu-io/open-design-ui
```

| Skill | Audience | Responsibility |
| --- | --- | --- |
| [`skills/open-design-ui`](skills/open-design-ui/SKILL.md) | Downstream app engineers & agents | Apply `open-design-ui` controls with modular rules (`styling.md`, `composition.md`, `icons.md`) |
| [`skills/odui-dev`](skills/odui-dev/SKILL.md) | Designers & contributors | Launch the local docs catalogue (`npm run dev`), inspect tokens, HMR, dark/light themes, and narrow viewports |
| [`skills/odui-build`](skills/odui-build/SKILL.md) | Component authors | Author/evolve components, tokens, registry entries, exports, docs demos, tests, and Changesets |
| [`skills/odui-check`](skills/odui-check/SKILL.md) | Reviewers & maintainers | Run the full compliance gate (tokens, contrast, boundaries, unit tests, consumer smoke check, docs build) |

> **Designer quick prompt for your AI agent:**
> *"Read `AGENTS.md` and `skills/odui-dev/SKILL.md`, run `npm run dev`, and open the Open Design UI catalogue so we can preview components and tokens together."*

---

## Local Development

Clone and launch the live component & token catalogue in two commands (no backend required):

```sh
npm install
npm run dev
```

Saving any component under [`packages/open-design-ui/src/`](packages/open-design-ui/src) or example under [`apps/docs/src/`](apps/docs/src) hot-reloads immediately in the browser.

### Verification scripts

| Command | What it verifies |
| --- | --- |
| `npm run tokens:generate` | Regenerates `src/tokens.css` and `src/theme.css` from `tokens/tokens.json` |
| `npm run icons:generate` | Regenerates `src/icons/generated.ts` (gitignored) and `icons-manifest.json` from `remixicon@4.9.1` + `icons/custom/` |
| `npm run check` | Token freshness, light/dark parity, zero dangling `var(--*)`, WCAG AA contrast, source boundaries, registry/exports/docs parity, and TypeScript across workspaces |
| `npm run test` | Vitest suite: component behavior, accessibility, `data-[preview-state]` sync, and Tailwind class compilation |
| `npm run build` | Builds ESM bundles, `.d.ts` declarations, layered CSS, and bundled fonts into `packages/open-design-ui/dist` |
| `npm run smoke` | Runs `npm pack`, audits tarball contents & CSS hygiene, and verifies TypeScript + `esbuild` + SSR render in a clean consumer project |
| `npm run build:docs` | Builds the static docs catalogue (`apps/docs/dist`) with `registry.json` and SPA `404.html` fallback |

---

## Repository Architecture

```text
open-design-ui/
├── packages/open-design-ui/        # Publishable npm package (`open-design-ui`)
│   ├── tokens/                     # Single-source tokens.json + CSS generator
│   ├── fonts/                      # Albert Sans & IBM Plex Mono (woff2 + OFL notices)
│   ├── src/                        # Components (button, icon-button, slider, cn) & layered CSS
│   ├── scripts/                    # build.mjs, check.mjs, smoke-consumer.mjs
│   ├── tests/                      # Vitest behavior, preview-state parity & CSS resolution tests
│   └── registry.json               # Shipped with the package for agents & inspectors
├── apps/docs/                      # Standalone Vite component & token catalogue (HMR to src/)
├── skills/                         # Root Agent Skills (open-design-ui, odui-dev, odui-build, odui-check)
├── docs/assets/                    # README light/dark vector artwork
├── .changeset/                     # Changesets versioning & changelog config
└── .github/workflows/              # CI gate, Changesets OIDC release & Cloudflare Workers docs deploy
```

---

## Contributing, Releasing & Provenance

- **Contributors & designers**: See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md).
- **Maintainers & releases**: See [RELEASING.md](RELEASING.md) for versioning/compatibility policy, Changesets releases, and canary snapshots.
- **Provenance**: Extracted into a standalone workspace from [`nexu-io/openmotion`](https://github.com/nexu-io/openmotion) (PRs #655, #688, #687, #693) and `open-design` (`20c49e75c`).
- **License**: [Apache-2.0](LICENSE). Bundled fonts are licensed under SIL OFL 1.1 (see [`packages/open-design-ui/fonts/NOTICES.txt`](packages/open-design-ui/fonts/NOTICES.txt)); `open-design-ui/icons` uses Remix Icon 4.9.1 under Remix Icon License v1.0 (see [`packages/open-design-ui/remix-icon-NOTICE.txt`](packages/open-design-ui/remix-icon-NOTICE.txt)).
