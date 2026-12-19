# open-design-ui

## 0.4.0

### Minor Changes

- c6f37c0: Add backward-compatible optional localization props across interactive controls (`DatePicker` `locale`, `PromptInput` `labels`, `TaskProgress` `labels`, `RailRecentMenu` `labels` + `RailRecentMenuLabels` export, `Mentions` `emptyText`, `CanvasDock` `aria-label`, `Cascader` `labels`, and `InputNumber` `labels`). Existing defaults remain unchanged (`zh-CN`).

### Patch Changes

- 05bc964: Use the same outline for the `Cascader` suggestion panel and its input so the panel stays visible on white backgrounds. Increase vertical padding to 8px on each side of every option and keep the 1px gap between options.
- 05bc964: The native `Input` editor matches the full field height at all four sizes (24, 28, 32 and 38px). Single-line fields show an ellipsis for overflowing text when unfocused and keep the full value for editing and submission. Warning borders and focus rings use the dedicated `--od-input-warning-border` color in both themes.
- Increase the height of large (`lg`) text buttons from 36px to 38px at all viewport widths to match large input fields. Icon-only and wide buttons keep their existing sizes.
- 05bc964: Use the same 24px outer radius for the expanded compact `PromptInput` as for the page and dock modes. The collapsed button stays pill-shaped.

## 0.3.0

### Minor Changes

- 00a71d9: Add Cascader, Checkbox, ColorPicker, DatePicker, PromptInput, CanvasDock, RailRecentMenu, TabsSliding, ThinkingStatus and TaskProgress as named exports and package subpaths. Align dropdown surfaces, breadcrumb states, pagination spacing and draggable tabs with the updated catalogue.
- 4cf8e18: Add `Input`, `InputNumber`, `Form` (with `FormItem`) and `Mentions` to the package root and their respective `open-design-ui/input`, `open-design-ui/input-number`, `open-design-ui/form` and `open-design-ui/mentions` entry points. The catalogue now uses these exports directly.

  - `Input` and `InputProps` now describe a single-line field with affixes, grouped sections, character counts and a native input ref. If you used the development build’s prompt editor, migrate to `PromptInput` and `PromptInputProps` from `open-design-ui/prompt-input`. Update registry lookups, `data-slot` and `data-odui-component` selectors from `input` to `prompt-input`. Compact expansion supports server rendering and reduced motion.
  - `Form` and `FormItem` coordinate labels, validation, layout and submission. `Input`, `InputNumber` and `Mentions` inherit 24/28/32/38px heights for `mini`/`small`/`default`/`large`. Numeric fields support stepping, precision and grouping. Mentions support keyboard selection and custom avatars.
  - Text buttons use 24/28/32/36px heights and 8/8/12/16px horizontal padding for `xs`/`sm`/`md`/`lg` at all viewport widths. Check toolbars that assumed taller mobile buttons. Icon-only and wide buttons retain their sizing. Labels use weight 400 at rest and 500 on hover, press or selection. Plain text reserves space for both weights. Press feedback is preserved.
  - Neutral outlines and dividers use `--od-outline-border` across Blur, Breadcrumb, Cascader, Checkbox, ColorPicker, DatePicker, Divider (default `subtle`), Dropdown, Layout, Menu, PromptInput, Slider (thumb ring), Splitter, Tabs and Typography. Light outlines previously using `--od-border` lighten from `#DBDBDB` to `#EDEDED`. The dark outline token changes from `#353535` to `#494949`.
  - Popover padding drops from 12px to 8px. Pill Menu and capsule-style Tabs padding drops from 4px to 2px. DatePicker uses 32px day buttons, an 8px horizontal inset and continuous range fills. Pagination uses circular controls and, like horizontal menus and CanvasDock, hides the scrollbar while retaining scrolling.
  - ColorPicker offers 36 common swatches and a Hex/RGB/HSL dropdown. The page-sampling and recently used palettes have been removed. Registry copies now include Dropdown.
  - The catalogue removes the extra-content Tabs demo and preserves the Tabs API.

- 3b7dffe: Add an optional 32px compact size to the built-in DropdownTrigger with `size="sm"`. Existing triggers and custom render elements keep their sizing.

### Patch Changes

- 0178211: Show only weeks that contain dates in the displayed month in DatePicker. Reduce default Alert padding from 12px to 8px and use regular-weight action labels with 8px horizontal padding. Keep the ColorPicker panel within the available width in standalone and Tailwind CSS builds.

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
