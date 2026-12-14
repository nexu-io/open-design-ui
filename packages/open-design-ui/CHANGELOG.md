# open-design-ui

## 0.0.2

### Patch Changes

- f0c1fc5: Fix `data-slot` prop ordering in `Button`, `IconButton`, and `createIcon` so caller overrides take effect while `data-odui-component` stays protected; export machine-readable `open-design-ui/tokens.json` (including floating/dialog shared tokens); and split `open-design-ui/icons` into per-icon ESM modules (`dist/icons/<name>.js`) with barrel re-exports and direct `./icons/*` subpaths to eliminate 2 MB consumer sourcemap bloat.
