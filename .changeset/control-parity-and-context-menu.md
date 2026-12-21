---
"open-design-ui": minor
"open-design-ui-lint": patch
---

Add `ContextMenu` (`open-design-ui/context-menu`) and close downstream control parity gaps:

- **`Checkbox`**: add built-in `indeterminate` state with horizontal dash glyph, `aria-checked="mixed"`, DOM property sync, and forwarded ref merging.
- **`InputNumber`**: remove hardcoded `locale="zh-CN"` (add optional `locale` prop with locale-aware live grouping), add `controls={false}` compact mode, and forward Base UI `onValueCommitted`.
- **`Button` & `IconButton`**: add 24px compact `xxs` size tier (`size-ctl-sm` with `14px` icon sizing).
- **`Dropdown`**: add `DropdownCheckboxItem`, detached shared-popup handles (`createDropdownHandle` / `DropdownHandle` with typed trigger `payload`), `density="compact"`, `portal={false}` inline rendering, and automatic `usePortalTheme` theme propagation.
- **`ContextMenu`**: new pointer-anchored right-click menu sharing `Dropdown` styling, checkbox/radio items, submenus, compact density, inline portal, and portal theme propagation.
- **`ColorPicker`**: add `onPreview` / `onCommit` / `onCancel` transaction callbacks, full `labels` localization (`ColorPickerLabels`), custom `trigger`, `opaque` mode, `showSwatches` / `swatches`, controlled `open` / `onOpenChange`, Popover positioning props, and 3-digit `#RGB` hex parsing.
- **`open-design-ui-lint`**: exclude `<input type="number">` from `input` native-control matching and add built-in native-control matchers for `input-number` (`<input type="number">`) and `divider` (`<hr>`).
