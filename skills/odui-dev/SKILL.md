---
name: odui-dev
description: Run and use the local Open Design UI docs catalogue while designing or reviewing components. Use when a designer or developer needs live previews, tokens, states, examples, code, HMR or screenshots.
---

# Develop with Open Design UI

Read [AGENTS.md](../../AGENTS.md) and [CONTRIBUTING.md](../../CONTRIBUTING.md). The docs app in `apps/docs` aliases `open-design-ui/*` directly to `packages/open-design-ui/src/*` for instant HMR.

1. At the repository root, run `npm install` once if `node_modules` is missing, then start the catalogue:
   ```sh
   npm run dev
   ```
2. Open the local URL printed by Vite. Inspect **Components** for interactive previews and state matrices, **Design tokens** for live light/dark swatches, and **Contribution guide** for workflows.
3. Keep the dev server running while editing `packages/open-design-ui/src/` or `apps/docs/src/`. Saving updates the browser immediately.
4. When editing `packages/open-design-ui/tokens/tokens.json`, run `npm run tokens:generate` so `src/tokens.css` and `src/theme.css` regenerate and trigger HMR.
5. Check both light and dark themes, keyboard focus (`Tab` / `Enter` / `Space` / arrow keys), disabled/loading states, and narrow mobile widths.
6. For a static build check, run `npm run build:docs` and `npm run preview:docs`.
