---
"open-design-ui": minor
---

Add `Input`, `InputNumber`, `Form` (with `FormItem`) and `Mentions` to the package root and their respective `open-design-ui/input`, `open-design-ui/input-number`, `open-design-ui/form` and `open-design-ui/mentions` entry points. The catalogue now uses these exports directly.

- `Input` and `InputProps` now describe a single-line field with affixes, grouped sections, character counts and a native input ref. If you used the development build’s prompt editor, migrate to `PromptInput` and `PromptInputProps` from `open-design-ui/prompt-input`. Update registry lookups, `data-slot` and `data-odui-component` selectors from `input` to `prompt-input`. Compact expansion supports server rendering and reduced motion.
- `Form` and `FormItem` coordinate labels, validation, layout and submission. `Input`, `InputNumber` and `Mentions` inherit 24/28/32/38px heights for `mini`/`small`/`default`/`large`. Numeric fields support stepping, precision and grouping. Mentions support keyboard selection and custom avatars.
- Text buttons use 24/28/32/38px heights and 8/8/12/16px horizontal padding for `xs`/`sm`/`md`/`lg` at all viewport widths. Check toolbars that assumed taller mobile buttons. Icon-only and wide buttons retain their sizing. Labels use weight 400 at rest and 500 on hover, press or selection. Plain text reserves space for both weights. Press feedback is preserved.
- Neutral outlines and dividers use `--od-outline-border` across Blur, Breadcrumb, Cascader, Checkbox, ColorPicker, DatePicker, Divider (default `subtle`), Dropdown, Layout, Menu, PromptInput, Slider (thumb ring), Splitter, Tabs and Typography. Light outlines previously using `--od-border` lighten from `#DBDBDB` to `#EDEDED`. The dark outline token changes from `#353535` to `#494949`.
- Popover padding drops from 12px to 8px. Pill Menu and capsule-style Tabs padding drops from 4px to 2px. DatePicker uses 32px day buttons, an 8px horizontal inset and continuous range fills. Pagination uses circular controls and, like horizontal menus and CanvasDock, hides the scrollbar while retaining scrolling.
- ColorPicker offers 36 common swatches and a Hex/RGB/HSL dropdown. The page-sampling and recently used palettes have been removed. Registry copies now include Dropdown.
- The catalogue removes the extra-content Tabs demo and preserves the Tabs API.
