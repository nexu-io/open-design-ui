<p align="center">
  <a href="https://ui.open-design.ai/?lang=en">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-en-dark.webp">
      <source media="(prefers-color-scheme: light)" srcset="docs/assets/hero-en-light.webp">
      <img src="docs/assets/hero-en-light.webp" width="100%" alt="Open Design UI — Shared React UI components, semantic design tokens, 3,229 icons, 1-click Agent launcher, and interactive showcases">
    </picture>
  </a>
</p>

<p align="center">
  <strong>Shared React UI components, semantic design tokens, 3,229 icons, lint guardrails, and Agent-native skills for Open Design.</strong>
</p>

<p align="center">
  <a href="https://github.com/nexu-io/open-design"><img src="https://img.shields.io/badge/Built_by-OpenDesign-121212?style=flat-square" alt="Built by OpenDesign"></a>
  <a href="https://ui.open-design.ai/?lang=en"><img src="https://img.shields.io/badge/Docs-ui.open--design.ai-007106?style=flat-square&logo=cloudflarepages&logoColor=white" alt="Live Documentation: ui.open-design.ai"></a>
  <a href="https://www.npmjs.com/package/open-design-ui"><img src="https://img.shields.io/npm/v/open-design-ui?style=flat-square&color=121212&logo=npm&logoColor=white" alt="npm version"></a>
  <a href="packages/open-design-ui/registry.json"><img src="https://img.shields.io/badge/Components-37-242424?style=flat-square" alt="37 Components"></a>
  <a href="https://ui.open-design.ai/icons?lang=en"><img src="https://img.shields.io/badge/Icons-3%2C229-242424?style=flat-square" alt="3,229 Icons"></a>
  <a href="packages/open-design-ui/package.json"><img src="https://img.shields.io/badge/React-18%20%7C%2019-242424?style=flat-square&logo=react&logoColor=61dafb" alt="React 18 and 19"></a>
  <a href="packages/open-design-ui/tokens/tokens.json"><img src="https://img.shields.io/badge/Tokens-Tailwind%20v4-242424?style=flat-square&logo=tailwindcss&logoColor=38bdf8" alt="Tailwind CSS v4 tokens"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-242424?style=flat-square" alt="Apache-2.0 License"></a>
</p>

<p align="center">
  <a href="https://ui.open-design.ai/?lang=en"><strong>Live Docs ↗</strong></a> ·
  <a href="#showcases">Showcases</a> ·
  <a href="#install-in-your-agent">Connect Agent</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#components">Components</a> ·
  <a href="#tokens--stylesheets">Tokens &amp; CSS</a> ·
  <a href="#lint-guardrails">Lint Guard</a> ·
  <a href="#agent-skills--registry">Agent Skills</a> ·
  <a href="#local-development">Local Dev</a>
</p>

<div align="center">

**English** · [简体中文](README.zh-CN.md)

</div>

---

## Showcases

Four [interactive workflows](https://ui.open-design.ai/showcase?lang=en) covering 33 components—live in light & dark themes (EN / 简体中文) with copyable Agent prompts.

<table width="100%">
  <tr>
    <td width="50%" valign="top">
      <a href="https://ui.open-design.ai/showcase?lang=en#studio">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="docs/assets/showcase/studio-en-dark.webp">
          <img width="100%" src="docs/assets/showcase/studio-en-light.webp" alt="AI Design Studio showcase">
        </picture>
        <br><strong>AI Design Studio ↗</strong>
      </a><br>
      Switch layers, bend waves, and iterate exhibition posters.<br>
      <code>CanvasDock</code> <code>PromptInput</code> <code>BendSlider</code>
    </td>
    <td width="50%" valign="top">
      <a href="https://ui.open-design.ai/showcase?lang=en#gallery">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="docs/assets/showcase/gallery-en-dark.webp">
          <img width="100%" src="docs/assets/showcase/gallery-en-light.webp" alt="Creative Asset Library showcase">
        </picture>
        <br><strong>Creative Asset Library ↗</strong>
      </a><br>
      Filter artwork series, paginate, and save favorites.<br>
      <code>Masonry</code> <code>TabsSliding</code> <code>Pagination</code>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://ui.open-design.ai/showcase?lang=en#workbench">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="docs/assets/showcase/workbench-en-dark.webp">
          <img width="100%" src="docs/assets/showcase/workbench-en-light.webp" alt="Exhibition Pass Workbench showcase">
        </picture>
        <br><strong>Exhibition Pass Workbench ↗</strong>
      </a><br>
      Split inspector for live pass colors, date, and spacing.<br>
      <code>Splitter</code> <code>Form</code> <code>DatePicker</code>
    </td>
    <td width="50%" valign="top">
      <a href="https://ui.open-design.ai/showcase?lang=en#review">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="docs/assets/showcase/review-en-dark.webp">
          <img width="100%" src="docs/assets/showcase/review-en-light.webp" alt="Agent Release Review showcase">
        </picture>
        <br><strong>Agent Release Review ↗</strong>
      </a><br>
      Mention teammates, inspect diffs, and step through checks.<br>
      <code>Mentions</code> <code>ThinkingStatus</code> <code>TaskProgress</code>
    </td>
  </tr>
</table>

## Install in your agent

Click **[Connect Agent](https://ui.open-design.ai/?lang=en)** on the live homepage to launch **Cursor**, **Codex**, **Claude Desktop**, **Claude Web**, or **ChatGPT** with the Skill setup prompt prefilled—or install the [consumer Skill](skills/open-design-ui/SKILL.md) directly in your React project:

```sh
npx skills add nexu-io/open-design-ui --skill open-design-ui
```

Or paste this starter prompt into Codex, Claude Code, Antigravity, Cursor, OpenCode, DeepSeek Harness, Pi, or GitHub Copilot:

```text
Read https://ui.open-design.ai/llms.txt and the open-design-ui Skill.
Install open-design-ui and @base-ui/react. Pick one stylesheet for this app.
Build a searchable gallery like https://ui.open-design.ai/showcase?lang=en#gallery.
Use registry subpaths, semantic tokens and named icons from open-design-ui/icons.
Check keyboard focus, empty results, mobile layout and both themes.
```

| Agent resource | Contents |
| --- | --- |
| [llms.txt](https://ui.open-design.ai/llms.txt) | Install commands, imports and live documentation |
| [llms-full.txt](https://ui.open-design.ai/llms-full.txt) | Consumer Skill, rules, registry and token roles in one file |
| [registry.json](https://ui.open-design.ai/registry.json) | Component exports and examples |
| [tokens.json](https://ui.open-design.ai/tokens.json) | Primitives and both theme maps |
| [icons-manifest.json](https://ui.open-design.ai/icons-manifest.json) | Icon export names, styles and categories |

Open any registered component page and click **Copy Agent Context** for its Markdown API, usage example, and accessibility notes. [Setup & migration guide →](https://ui.open-design.ai/guide?lang=en#agent-skills)

---

## Explore the Live Catalogue

Visit **[ui.open-design.ai](https://ui.open-design.ai/?lang=en)** to browse every component, interactive example, design token, and icon in light & dark themes with built-in **English / 简体中文** switching:

| Section | Live URL | Highlights |
| --- | --- | --- |
| **Interactive Showcases** | [ui.open-design.ai/showcase](https://ui.open-design.ai/showcase?lang=en) | 4 bilingual end-to-end interactive workflows covering 33 components with copyable Agent prompts |
| **Component Catalogue** | [ui.open-design.ai/components](https://ui.open-design.ai/components?lang=en) | 37 React components and 112 interactive TSX examples with source previews & Agent context export |
| **Design Foundations** | [ui.open-design.ai/colors](https://ui.open-design.ai/colors?lang=en) | [Colors](https://ui.open-design.ai/colors?lang=en) · [Radius](https://ui.open-design.ai/radius?lang=en) · [Typography](https://ui.open-design.ai/text?lang=en) · [Spacing](https://ui.open-design.ai/spacing?lang=en) with one-click CSS / JSON export |
| **Icon Library** | [ui.open-design.ai/icons](https://ui.open-design.ai/icons?lang=en) | 3,229 searchable React SVG icons (`Ri*` from Remix Icon 4.9.1 + custom `Od*` slot) |
| **Usage Guide** | [ui.open-design.ai/guide](https://ui.open-design.ai/guide?lang=en) | Agent Skill setup, styling, theming, icon usage, and interactive `?debug=ui` Runtime UI Inspector |

---

## Why Open Design UI

- **Single source of truth for tokens.** All surface roles, borders, 12-step neutral ramps, functional & brand scales (`#00FF08` `B5`), radius, typography, and spacing live in [`tokens.json`](packages/open-design-ui/tokens/tokens.json) (123 shared variables + 88 light/dark semantic pairs) with automated theme key parity, zero dangling `var(--*)` checks, and WCAG AA contrast gates.
- **Zero host CSS pollution.** `open-design-ui/styles.css` omits Tailwind's global preflight and palette resets—only `[data-odui-component]` subtrees receive a scoped box-model reset, so Tailwind v4 apps and non-Tailwind apps keep their own styles intact.
- **Accessible primitives, zero icon lock-in.** Built on native HTML semantics and [`@base-ui/react`](https://base-ui.com/). Core controls accept `icon?: ReactNode` without coupling to any icon pack, and interactive states (`hover`, `active`, `focus-visible`) stay test-verified in parity with `data-[preview-state]`.
- **Lint guardrails & Agent-native distribution.** Pairs `open-design-ui` with [`open-design-ui-lint`](packages/open-design-ui-lint/README.md) (ESLint, Stylelint, and diff-only CLI), ships a machine-readable [`registry.json`](packages/open-design-ui/registry.json), and provides root [`skills/`](skills/) for AI coding agents.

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
import 'open-design-ui/styles.css';
import { Button } from 'open-design-ui/button';
import { RiAddLine, RiVolumeMuteLine } from 'open-design-ui/icons';
import { Slider } from 'open-design-ui/slider';

export function Controls() {
  const [zoom, setZoom] = useState(100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 320 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button type="button" variant="primary" icon={<RiAddLine />} onClick={() => setZoom(100)}>
          New canvas
        </Button>
        <Button
          type="button"
          variant="secondary"
          aria-label="Reset zoom to 50%"
          icon={<RiVolumeMuteLine />}
          onClick={() => setZoom(50)}
        />
      </div>

      <Slider
        label="Canvas zoom"
        min={25}
        max={200}
        step={5}
        value={zoom}
        onPreview={setZoom}
        onCommit={setZoom}
      />
    </div>
  );
}
```

### 3. Control theme

Tokens activate automatically on `:root` (compatible with `[data-od-ui]`, `[data-odui]`, and `[data-motion-ui]`):

| Theme mode | How to set |
| --- | --- |
| **System default** | No attribute needed — follows `prefers-color-scheme` |
| **Force Dark** | `data-theme="dark"` or `.dark` class on `<html>` |
| **Force Light** | `data-theme="light"` (or legacy `data-theme="paper"`) on `<html>` |

---

## Components

Prefer **subpath imports** (`open-design-ui/<component>`) for optimal tree-shaking and registry alignment; a barrel export (`open-design-ui`) is also available. Every component emits `data-slot="<name>"` and `data-odui-component="<name>"` for styling hooks and runtime UI inspection.

| Category | Components (linked to live docs) |
| --- | --- |
| **General** | [Button](https://ui.open-design.ai/components/button?lang=en) · [Icon](https://ui.open-design.ai/components/icons?lang=en) (`3,229` icons) · [Typography](https://ui.open-design.ai/components/typography?lang=en) · [Blur](https://ui.open-design.ai/components/blur?lang=en) |
| **Layout** | [Divider](https://ui.open-design.ai/components/divider?lang=en) · [Flex](https://ui.open-design.ai/components/flex?lang=en) · [Grid](https://ui.open-design.ai/components/grid?lang=en) · [Layout](https://ui.open-design.ai/components/layout?lang=en) · [Masonry](https://ui.open-design.ai/components/masonry?lang=en) · [Space](https://ui.open-design.ai/components/space?lang=en) · [Splitter](https://ui.open-design.ai/components/splitter?lang=en) |
| **Navigation** | [Breadcrumb](https://ui.open-design.ai/components/breadcrumb?lang=en) · [Dropdown](https://ui.open-design.ai/components/dropdown?lang=en) · [Menu](https://ui.open-design.ai/components/menu?lang=en) · [Pagination](https://ui.open-design.ai/components/pagination?lang=en) · [Tabs](https://ui.open-design.ai/components/tabs?lang=en) |
| **Data Entry** | [Cascader](https://ui.open-design.ai/components/cascader?lang=en) · [Checkbox](https://ui.open-design.ai/components/checkbox?lang=en) · [ColorPicker](https://ui.open-design.ai/components/color-picker?lang=en) · [DatePicker](https://ui.open-design.ai/components/date-picker?lang=en) · [Input](https://ui.open-design.ai/components/input?lang=en) · [Form](https://ui.open-design.ai/components/form?lang=en) · [InputNumber](https://ui.open-design.ai/components/input-number?lang=en) · [Mentions](https://ui.open-design.ai/components/mentions?lang=en) · [PromptInput](https://ui.open-design.ai/components/prompt-input?lang=en) · [Slider](https://ui.open-design.ai/components/slider?lang=en) |
| **Data Display** | [Avatar](https://ui.open-design.ai/components/avatar?lang=en) · [Badge](https://ui.open-design.ai/components/badge?lang=en) · [Popover](https://ui.open-design.ai/components/popover?lang=en) |
| **Feedback** | [Alert](https://ui.open-design.ai/components/alert?lang=en) |
| **OpenDesign** | [DarkMode](https://ui.open-design.ai/components/dark-mode?lang=en) · [CanvasDock](https://ui.open-design.ai/components/canvas-dock?lang=en) · [RailRecentMenu](https://ui.open-design.ai/components/rail-recent-menu?lang=en) · [ThinkingStatus](https://ui.open-design.ai/components/thinking-status?lang=en) · [TabsSliding](https://ui.open-design.ai/components/tabs-sliding?lang=en) · [TaskProgress](https://ui.open-design.ai/components/task-progress?lang=en) · [BendSlider](https://ui.open-design.ai/components/bend-slider?lang=en) |

Text buttons use 24, 28, 32 and 38px heights for `xs`, `sm`, `md` and `lg`. Set `Form` to `mini`, `small`, `default` or `large` for 24, 28, 32 or 38px fields. `Input`, `InputNumber` and `Mentions` inherit that size unless explicitly overridden.

Import `Input` from `open-design-ui/input` for single-line text. If you used `Input` for prompts in a development build, switch to `PromptInput` and `PromptInputProps` from `open-design-ui/prompt-input`.

> `open-design-ui/icon-button` remains exported as a deprecated compatibility wrapper—prefer `<Button icon={...} aria-label="..." />` for new icon-only actions. Planned roadmap components appear as **Coming Soon** in the [live catalogue](https://ui.open-design.ai/components?lang=en).

---

## Tokens & Stylesheets

Pick the entrypoint that matches your host stack:

| Entrypoint | Best for | What it contains |
| --- | --- | --- |
| `open-design-ui/styles.css` | Standalone React apps (with or without Tailwind) | Compiled component styles + semantic tokens + `[data-odui-component]` scoped reset (no global preflight) |
| `open-design-ui/theme.css` | Tailwind CSS v4 host apps | Imports `tokens.css`, registers `@theme static` utilities (`bg-surface`, `text-text-0`, `h-ctl`, `text-step-*`), layered picker styles, and reduced-motion-safe `@utility duration-*` |
| `open-design-ui/tokens.css` | Any CSS consumer needing raw variables | Shared and light/dark `--od-*` properties, Figma primitives, and transitional `--motion-*` / `--design-*` aliases |
| `open-design-ui/tokens.json` | Design tooling & custom codegen | Machine-readable single-source token catalog |
| `open-design-ui/fonts.css` | Apps matching Open Design typography | Optional bundled `Albert Sans`, `JetBrains Mono` (500), and `DM Serif Text` (400) (SIL OFL) |
| `open-design-ui/cn` | Custom class merging | `tailwind-merge` helper aware of `text-step-*` and `ctl`/`ctl-sm`/`ctl-lg` scales |
| `open-design-ui/inspector` | On-demand `?debug=ui` migration auditing | Lazy-loadable runtime overlay outlining mounted `open-design-ui` controls (solid) and native controls (dashed), with self-contained themed styles |
| `open-design-ui/icons` | Unified React icons | 3,229 tree-shakable `Ri*` icons (Remix Icon 4.9.1) + custom `Od*` slot (`open-design-ui/icons/<name>` for single-icon imports) |
| `open-design-ui/icons/manifest.json` | AI agents & icon pickers | Lightweight icon metadata index (`export`, `name`, `category`, `style`, `source`) |
| `open-design-ui/registry.json` | AI agents & runtime inspectors | Machine-readable manifest of all 37 registered components |

Use `--od-shell` for navigation and `--od-bg` for the page. Inline cards and prompt composers use `--od-card` (Tailwind `bg-card`). Menus and popovers use `--od-raised`. In dark mode, page, card, and raised surfaces resolve to `#121212`, `#242424`, and `#353535` respectively.

Use `--od-border-faint` (`border-border-faint`) for decorative panel and card outlines when spacing or background color already separates content (`#282828` dark / `#F7F7F7` light). For more contrast, step up through `--od-border-subtle`, `--od-border`, and `--od-border-strong`.

---

## Lint Guardrails

Keep downstream repositories compliant with [`open-design-ui-lint`](packages/open-design-ui-lint/README.md) — ESLint, Stylelint, and a zero-config diff-only CLI backed by `registry.json` and `tokens.json`:

```sh
npm install -D open-design-ui-lint
npx odui-lint --changed
```

Checks raw colors, raw lengths, arbitrary Tailwind values, static inline styles, invalid tokens, native controls (`button` / `input[type="range"]`), component import boundaries, and newly added `eslint-disable` / `stylelint-disable` directives.

---

## Agent Skills & Registry

Contributing to the library? Select all four [skills](skills/) when prompted.

```sh
npx skills add nexu-io/open-design-ui
```

| Skill | Audience | Responsibility |
| --- | --- | --- |
| [`skills/open-design-ui`](skills/open-design-ui/SKILL.md) | Downstream engineers & agents | Adopt `open-design-ui` controls with modular rules (`styling.md`, `composition.md`, `icons.md`) |
| [`skills/odui-dev`](skills/odui-dev/SKILL.md) | Designers & contributors | Launch the local docs catalogue (`npm run dev`), inspect tokens, HMR, dark/light themes, and narrow viewports |
| [`skills/odui-build`](skills/odui-build/SKILL.md) | Component authors | Author or evolve components, tokens, registry entries, exports, docs demos, tests, and Changesets |
| [`skills/odui-check`](skills/odui-check/SKILL.md) | Reviewers & maintainers | Run the full compliance gate (tokens, contrast, boundaries, tests, consumer smoke check, docs build) |

> **Quick prompt for your AI agent:**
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
| `npm run check` | Token freshness, light/dark parity, zero dangling `var(--*)`, WCAG AA contrast, source boundaries, registry/exports/docs parity, and workspace TypeScript |
| `npm run test` | Vitest suite across `open-design-ui`, `open-design-ui-lint`, and `apps/docs` |
| `npm run build` | Builds ESM bundles, `.d.ts` declarations, layered CSS, and bundled fonts into `packages/open-design-ui/dist` |
| `npm run smoke` | Runs `npm pack`, audits tarball & CSS hygiene, and verifies TypeScript + `esbuild` + SSR render in a clean consumer project |
| `npm run build:docs` | Builds and prerenders the static React docs site (`apps/docs/dist`) deployed to [`ui.open-design.ai`](https://ui.open-design.ai/?lang=en) |

---

## Repository Architecture

```text
open-design-ui/
├── packages/
│   ├── open-design-ui/             # Publishable React component library (`open-design-ui`)
│   │   ├── tokens/                 # Single-source tokens.json + CSS generator
│   │   ├── icons/                  # Remix Icon 4.9.1 + custom Od* icon generator
│   │   ├── fonts/                  # Albert Sans, JetBrains Mono & DM Serif Text (SIL OFL)
│   │   ├── src/                    # 37 React components, icons, inspector, cn & layered CSS
│   │   ├── scripts/                # build.mjs, check.mjs, smoke-consumer.mjs
│   │   ├── tests/                  # Vitest behavior, preview-state parity & CSS tests
│   │   └── registry.json           # Machine-readable component manifest
│   └── open-design-ui-lint/        # ESLint, Stylelint & diff-only CLI (`odui-lint`)
├── apps/docs/                      # React + Vite catalogue & prerendered docs (ui.open-design.ai)
├── skills/                         # Root Agent Skills (open-design-ui, odui-dev, odui-build, odui-check)
├── docs/assets/                    # Bilingual light/dark hero & interactive showcase screenshots
├── .changeset/                     # Changesets versioning & changelog config
└── .github/workflows/              # CI gate, Changesets OIDC release & Cloudflare docs deploy
```

---

## Contributing, Releasing & License

- **Contributors & designers**: See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md).
- **Maintainers & releases**: See [RELEASING.md](RELEASING.md) for versioning policy, Changesets releases, and canary snapshots.
- **Provenance**: Extracted into a standalone workspace from [`nexu-io/openmotion`](https://github.com/nexu-io/openmotion) (PRs #655, #688, #687, #693) and `open-design` (`20c49e75c`).
- **License**: [Apache-2.0](LICENSE). Bundled fonts are licensed under SIL OFL 1.1 (see [`packages/open-design-ui/fonts/NOTICES.txt`](packages/open-design-ui/fonts/NOTICES.txt)); `open-design-ui/icons` uses Remix Icon 4.9.1 under Remix Icon License v1.0 (see [`packages/open-design-ui/remix-icon-NOTICE.txt`](packages/open-design-ui/remix-icon-NOTICE.txt)).
