# open-design-ui

## 0.1.1

### Patch Changes

- b3cff73: Add the themed `--design-card` token and Tailwind `bg-card` utility for inline cards and composers. Expose navigation, page, card and raised surfaces under `--design-*` in the package, lint catalog and color explorer. Keep `--motion-*` aliases for existing consumers.

## 0.1.0

### Minor Changes

- 64d7c72: Add optional `open-design-ui/inspector` subpath entrypoint (`ComponentInspector`) for lazy-loaded `?debug=ui` runtime control inspection with self-contained semantic-token styles, `registry.json` solid highlights, native control dashed highlights, live `MutationObserver` counts, keyboard/pointer positioning, and extensible `labels` / `container` / `mountLayer` / `nativeControls` / `extraGroups` props.

## 0.0.2

### Patch Changes

- f0c1fc5: Fix `data-slot` prop ordering in `Button`, `IconButton`, and `createIcon` so caller overrides take effect while `data-odui-component` stays protected; export machine-readable `open-design-ui/tokens.json` (including floating/dialog shared tokens); and split `open-design-ui/icons` into per-icon ESM modules (`dist/icons/<name>.js`) with barrel re-exports and direct `./icons/*` subpaths to eliminate 2 MB consumer sourcemap bloat.
