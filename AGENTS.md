# AGENTS.md

Open Design UI is a standalone npm workspace hosting the `open-design-ui` React component library (`packages/open-design-ui`), its local Vite catalogue (`apps/docs`), and Agent Skills (`skills/`).

## Skills

Use the matching skill under `skills/` depending on the task:

- `skills/odui-dev/SKILL.md` — Start `npm run dev`, preview components/tokens, check HMR, themes, and narrow viewports.
- `skills/odui-build/SKILL.md` — Add or evolve a component, update tokens, registry, exports, docs examples, tests, and Changeset.
- `skills/odui-check/SKILL.md` — Run full compliance checks before review or release.
- `skills/open-design-ui/SKILL.md` — Consumer-facing skill and modular rules (`rules/styling.md`, `rules/composition.md`, `rules/icons.md`) distributed to downstream repositories.

## Core invariants

1. **Single source of truth for tokens**: Edit `packages/open-design-ui/tokens/tokens.json` and run `npm run tokens:generate`. Never hand-edit generated `src/tokens.css` or `src/theme.css`.
2. **No raw color literals in component source**: All colors inside `packages/open-design-ui/src/*.{ts,tsx}` must come from semantic tokens.
3. **Zero external icon lock-in**: Core controls accept `ReactNode` icons; never import icon packs into `packages/open-design-ui/src/`.
4. **Registry & export parity**: Every component in `packages/open-design-ui/registry.json` must have a matching subpath in `packages/open-design-ui/package.json` `exports`, a named export in `src/index.ts`, a docs entry in `apps/docs/src/examples.tsx`, and tests in `packages/open-design-ui/tests/`.
5. **Preview-state parity**: Every real interactive state (`hover`, `active`, `focus-visible`) on a shared control must be paired with `data-[preview-state="hover"|"active"|"focus"]`.
6. **No host CSS pollution**: `open-design-ui/styles.css` must stay free of global Tailwind preflight resets and product-specific tokens.

## Required verification before finishing a change

```sh
npm run check && npm run test && npm run build && npm run smoke && npm run build:docs
```
