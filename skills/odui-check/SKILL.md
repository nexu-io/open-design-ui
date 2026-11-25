---
name: odui-check
description: Audit Open Design UI tokens, contrast, import boundaries, registry/export parity, tests, package tarball, and docs build before review or release.
---

# Check Open Design UI Compliance

This skill is read-only unless fixing a failing check. Read [AGENTS.md](../../AGENTS.md) and [packages/open-design-ui/registry.json](../../packages/open-design-ui/registry.json).

1. Run the full deterministic verification chain from the repository root:
   ```sh
   npm run check && npm run test && npm run build && npm run smoke && npm run build:docs
   ```
2. Confirm what each gate verified:
   - `npm run check`: generated token CSS freshness, light/dark token parity, zero dangling `var(--*)` refs, WCAG AA contrast ratios, zero raw color literals or disallowed imports in `src/`, `registry.json` <-> `package.json` exports <-> docs coverage parity, and TypeScript typechecks for both library and docs.
   - `npm run test`: component unit, a11y, `data-preview-state` parity, and stylesheet class resolution tests.
   - `npm run build` + `npm run smoke`: ESM + `.d.ts` + CSS builds, clean `npm pack` contents (no docs/tests leaked), zero OpenMotion business token leakage in `dist/styles.css`, and clean consumer TypeScript + bundle verification.
   - `npm run build:docs`: static catalogue build and `registry.json` emission.
3. For visual or interaction changes, also inspect the live docs catalogue in both light and dark themes, keyboard navigation, and narrow widths.
4. Report exact findings with file paths, violated rules, and any checks not yet run.
