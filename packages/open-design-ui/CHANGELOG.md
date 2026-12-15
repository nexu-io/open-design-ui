# open-design-ui

## 0.2.2

### Patch Changes

- 5e72ad4: Align design tokens, bundled fonts (`JetBrains Mono` 500 and `DM Serif Text` 400), all 20 foundation components (including `Button` and `IconButton`), and add `BendSlider` to match `OpenDesign-Components-v33` visual and interaction specifications.

  ### Downstream migration notes

  - **`Button` & deprecated `IconButton`**: Full-pill / circular geometry and v33 responsive heights (`sm` 36/32 px, `md` 40/36 px, `lg` 44/40 px). `Button` now supports circular icon-only mode when passed `icon` without `children` (`aria-label` required); `open-design-ui/icon-button` is marked `@deprecated` and retained for backward compatibility. Compact toolbars needing smaller controls can use `size="xs"` (`28 px`) or `variant="outline"`.
  - **`Typography.Link`**: Defaults to `tone="inherit"` with hover/focus underline per v33; pass `tone="link"` for blue link styling at rest.
  - **`Menu` / `Badge` / `Divider` / `Blur` / `Masonry`**: Defaults now match v33 (`Menu variant="minimal"`, `Badge` count `variant="inverted"`, `Divider hairline="subtle"`, `Blur` progressive `gradientScrim={true}`, `Masonry gap="sm"` and `responsive={true}`). Existing explicit props remain supported.

## 0.2.1

### Patch Changes

- e676541: Add 8 Wave 2 layout, navigation, surface, and theme components from OpenDesign Components v33 (`Flex`, `Grid`, `Layout`, `Masonry`, `Splitter`, `Menu`, `Blur`, `DarkMode`) as opt-in subpath exports with docs demos and unit tests.

## 0.2.0

### Minor Changes

- 10da1bc: Add 11 new foundation React components from OpenDesign Components v33 with subpath exports, registry entries, docs demos, and full unit/a11y/Tailwind coverage: `Alert`, `Avatar` (+ `AvatarGroup`), `Badge`, `Divider`, `Space`, `Typography` (`Title`/`Paragraph`/`Text`/`Link`), `Tabs`, `Breadcrumb`, `Pagination`, `Dropdown`, and `Popover`.
- 361fbfd: Add `--od-border-faint` (with `--motion-border-faint` compatibility alias) and the Tailwind utility `border-border-faint` for decorative panel and card outlines. The new role uses `#282828` in dark mode and N2 in light mode. Existing border colors stay unchanged.
- 85bb7ec: Unify semantic CSS design tokens under the canonical `--od-*` prefix and add `[data-od-ui]` root selector support to align with `od-platform`, while retaining transitional `--motion-*` and `--design-*` compatibility aliases across every theme boundary.

  Migration note: compatibility aliases are one-way (`--motion-*` / `--design-*` resolve to `var(--od-*)`), and `open-design-ui/theme.css` plus component/inspector styles now read `--od-*` directly. Existing consumers that only _read_ `var(--motion-*)` or `var(--design-*)` continue working without changes; hosts that previously customized themes by _overriding_ `--motion-*` or `--design-*` should update those overrides to `--od-*`.

  Also updates `open-design-ui-lint` (`sharedOdTokens`, `--od-*` / `--design-*` validation, domain-prefix overlap protection, and `var(--od-*)` suggestions), inspector styles, and docs exports.

## 0.1.1

### Patch Changes

- b3cff73: Add the themed `--design-card` token and Tailwind `bg-card` utility for inline cards and composers. Expose navigation, page, card and raised surfaces under `--design-*` in the package, lint catalog and color explorer. Keep `--motion-*` aliases for existing consumers.

## 0.1.0

### Minor Changes

- 64d7c72: Add optional `open-design-ui/inspector` subpath entrypoint (`ComponentInspector`) for lazy-loaded `?debug=ui` runtime control inspection with self-contained semantic-token styles, `registry.json` solid highlights, native control dashed highlights, live `MutationObserver` counts, keyboard/pointer positioning, and extensible `labels` / `container` / `mountLayer` / `nativeControls` / `extraGroups` props.

## 0.0.2

### Patch Changes

- f0c1fc5: Fix `data-slot` prop ordering in `Button`, `IconButton`, and `createIcon` so caller overrides take effect while `data-odui-component` stays protected; export machine-readable `open-design-ui/tokens.json` (including floating/dialog shared tokens); and split `open-design-ui/icons` into per-icon ESM modules (`dist/icons/<name>.js`) with barrel re-exports and direct `./icons/*` subpaths to eliminate 2 MB consumer sourcemap bloat.
