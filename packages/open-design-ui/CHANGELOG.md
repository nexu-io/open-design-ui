# open-design-ui

## 0.5.0

### Minor Changes

- 086882f: Add `variant="white"` to Checkbox for a white fill with a dark checkmark or mixed-state dash. Existing checkboxes keep the brand color by default.

## 0.4.1

### Patch Changes

- 4aa8944: Restore `--od-font-display` (and its `--motion-font-display` compatibility alias / Tailwind `font-display`) to the sans-serif product display stack (`Albert Sans`, `PingFang SC`, `Microsoft YaHei`, `system-ui`, `sans-serif`) so downstream product headings do not render in serif/Songti. Move the v33 editorial/campaign serif stack (`DM Serif Text`, `Georgia`, `Songti SC`, `serif`) to a dedicated `--od-font-serif` / Tailwind `font-serif` token and update `BendSlider` and the Typography docs accordingly.

## 0.4.0

### Minor Changes

- 9e7e2c5: Add `Anchor` with nested links, scroll tracking for pages and panels, and a custom click handler.
- 748589e: Add `ContextMenu` (`open-design-ui/context-menu`) and close downstream control parity gaps:

  - **`Checkbox`**: add built-in `indeterminate` state with horizontal dash glyph, `aria-checked="mixed"`, DOM property sync, and forwarded ref merging.
  - **`InputNumber`**: remove hardcoded `locale="zh-CN"` (add optional `locale` prop with locale-aware live grouping), add `controls={false}` compact mode, and forward Base UI `onValueCommitted`.
  - **`Button` & `IconButton`**: add 24px compact `xxs` size tier (`size-ctl-sm` with `14px` icon sizing).
  - **`Dropdown`**: add `DropdownCheckboxItem`, detached shared-popup handles (`createDropdownHandle` / `DropdownHandle` with typed trigger `payload`), `density="compact"`, `portal={false}` inline rendering, and automatic `usePortalTheme` theme propagation.
  - **`ContextMenu`**: new pointer-anchored right-click menu sharing `Dropdown` styling, checkbox/radio items, submenus, compact density, inline portal, and portal theme propagation.
  - **`ColorPicker`**: add `onPreview` / `onCommit` / `onCancel` transaction callbacks, full `labels` localization (`ColorPickerLabels`), custom `trigger`, `opaque` mode, `showSwatches` / `swatches`, controlled `open` / `onOpenChange`, Popover positioning props, and 3-digit `#RGB` hex parsing.
  - **`open-design-ui-lint`**: exclude `<input type="number">` from `input` native-control matching and add built-in native-control matchers for `input-number` (`<input type="number">`) and `divider` (`<hr>`).

- 9e7e2c5: Add `Modal` with a custom trigger, accessible title, close button, and cancel and confirm actions. Import it from `open-design-ui` or `open-design-ui/modal`.
- c6f37c0: Add backward-compatible optional localization props across interactive controls (`DatePicker` `locale`, `PromptInput` `labels`, `TaskProgress` `labels`, `RailRecentMenu` `labels` + `RailRecentMenuLabels` export, `Mentions` `emptyText`, `CanvasDock` `aria-label`, `Cascader` `labels`, and `InputNumber` `labels`). Existing defaults remain unchanged (`zh-CN`).
- 9e7e2c5: Add `Tooltip` for single-line hints with regular text (400) and 12 placements. The standard size is 30px and the large size is 38px. The `mini` and `default` aliases map to 30px and 38px respectively. Popover titles now use medium weight (500).
- 9e7e2c5: Add `Skeleton` with configurable text rows, optional image placeholders and a loading animation that respects reduced motion.
- 9e7e2c5: Add `Tree` with expandable branches, optional connector lines, single selection and keyboard navigation.

### Patch Changes

- 9e7e2c5: Update `Breadcrumb` menu spacing and interaction states. Selecting a link or button in the overflow menu closes it and returns focus to the trigger. `Splitter` now uses a short, rounded drag handle in both orientations.
- 05bc964: Use the same outline for the `Cascader` suggestion panel and its input so the panel stays visible on white backgrounds. Increase vertical padding to 8px on each side of every option and keep the 1px gap between options.
- 9e7e2c5: Keep the ColorPicker panel at 264px when space allows and show all 36 swatches without scrolling. Keep the selection handle inside the color plane at the edges and shorten the plane on short screens.
- 9e7e2c5: Use a 16px corner radius for Dropdown panels and a 12px radius for menu items. Each panel has 4px of padding inside its border. Actions, radio options, and submenu entries use regular 13px text with a 4px gap between icons and labels. Trigger button typography stays unchanged.
- 3d2eb41: Use a shared 36px height for dropdown options, cascader and mention suggestions, breadcrumb lists, and horizontal menu popups. Trigger and inline navigation sizes stay unchanged.
- 05bc964: The native `Input` editor matches the full field height at all four sizes (24, 28, 32 and 38px). Single-line fields show an ellipsis for overflowing text when unfocused and keep the full value for editing and submission. Warning borders and focus rings use the dedicated `--od-input-warning-border` color in both themes.
- Increase the height of large (`lg`) text buttons from 36px to 38px at all viewport widths to match large input fields. Icon-only and wide buttons keep their existing sizes.
- 3d2eb41: Prevent the previous page highlight from flashing in a different position when the visible `Pagination` range shifts.
- 9e7e2c5: Match the default close action in Popover cards to the extra-small Button, with a 24px height, 12px text, and the same horizontal padding.
- 9e7e2c5: Use 8px padding on all sides of Popover cards. Tooltips and Popover hints use 2px vertical and 8px horizontal padding and retain their 30px and 38px single-line heights.
- 9e7e2c5: Use pill (`rounded-full`) geometry for the default `PopoverTrigger`, `PopoverClose`, and single-line `PopoverContent` (`variant="hint"`) bubbles, and use a 16px (`--r4`) outer radius for `PopoverContent` cards and multi-line hint bubbles.
- 05bc964: Use the same 24px outer radius for the expanded compact `PromptInput` as for the page and dock modes. The collapsed button stays pill-shaped.
- 9e7e2c5: Use a 16px corner radius for the plain page PromptInput without a footer. Reduce editor padding and the collapsed input's left inset from 16px to 12px. Use a 4px gap between the text area and toolbar in all expanded modes, with or without a footer.

  The dock and compact modes now collapse with Escape. The separate collapse button has been removed and `labels.collapse` is deprecated.

- 9e7e2c5: Use regular 13px labels for both selected and unselected `TabsSliding` items.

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
