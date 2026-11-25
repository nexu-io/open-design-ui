# Contributing to Open Design UI

## Quick start

```sh
npm install
npm run dev
```

Open the local Vite URL printed in the terminal. Changes in `packages/open-design-ui/src/` and `apps/docs/src/` hot-reload immediately.

## Adding or updating a component

1. Check `packages/open-design-ui/tokens/tokens.json` and reuse existing semantic roles. If you change `tokens.json`, regenerate CSS with `npm run tokens:generate`.
2. Implement the component in `packages/open-design-ui/src/<name>.tsx` using native HTML or `@base-ui/react/*`, `cn` from `./cn.js`, `data-slot="<name>"`, and `data-odui-component="<name>"`.
3. Re-export it from `packages/open-design-ui/src/index.ts`.
4. Add its entry to `packages/open-design-ui/registry.json` and its subpath export to `packages/open-design-ui/package.json`.
5. Add interactive preview, examples, props table, and accessibility notes in `apps/docs/src/examples.tsx`.
6. Add tests in `packages/open-design-ui/tests/`.
7. Add a Changeset (`npm run changeset`) when the change should publish to npm.

## Local verification

```sh
npm run check
npm run test
npm run build
npm run smoke
npm run build:docs
```
