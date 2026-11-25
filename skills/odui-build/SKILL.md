---
name: odui-build
description: Create or evolve an Open Design UI component, token, registry entry, test suite, and docs page. Use when adding a new control or changing an existing component API, states, or tokens.
---

# Build an Open Design UI Component

Read [AGENTS.md](../../AGENTS.md), [packages/open-design-ui/registry.json](../../packages/open-design-ui/registry.json), and [packages/open-design-ui/tokens/tokens.json](../../packages/open-design-ui/tokens/tokens.json) before editing.

1. **Define the contract first.** Specify variants, sizes, keyboard interaction, ARIA semantics, reduced-motion behavior, and which existing semantic tokens apply.
2. **Edit tokens only when needed.** If a new semantic role is genuinely required, add it to `packages/open-design-ui/tokens/tokens.json` (in both `themes.light` and `themes.dark` if themed) and run `npm run tokens:generate`.
3. **Implement under `packages/open-design-ui/src/`.**
   - Build on native HTML or `@base-ui/react/*` primitives.
   - Merge classes with `cn` from `./cn.js`.
   - Emit both `data-slot="<name>"` and `data-odui-component="<name>"` on the root element.
   - Pair interactive hover/active/focus styles with `data-[preview-state="hover"|"active"|"focus"]`.
   - Export the component from its own subpath file and re-export it from `src/index.ts`.
4. **Wire metadata and docs in the same change:**
   - Add the entry to `packages/open-design-ui/registry.json` (`adoption.mode: "opt-in"` with a `review` note for new controls).
   - Add the matching subpath to `packages/open-design-ui/package.json` `exports`.
   - Add a live demo, code snippet, state examples, API table, and accessibility guidance in `apps/docs/src/examples.tsx`.
5. **Write deterministic tests** in `packages/open-design-ui/tests/` covering behavior, accessibility, `data-preview-state` parity, and Tailwind class resolution.
6. **Verify and record release intent:**
   - Run `npm run check && npm run test && npm run build && npm run smoke && npm run build:docs`.
   - Run `npm run changeset` if the change should ship in the next npm release.
