---
"open-design-ui": minor
---

Use `PromptInput` from `open-design-ui/prompt-input` for the prompt editor. The root and `open-design-ui/input` still export `Input` and `InputProps` as compatibility aliases. Update registry lookups, `data-slot` and `data-odui-component` selectors from `input` to `prompt-input`. Compact expansion now supports server rendering and reduced motion.

- Text buttons use 24/28/32/36px heights and 8/8/12/16px horizontal padding for `xs`/`sm`/`md`/`lg` at all viewport widths. Check toolbars that assumed taller mobile buttons. Icon-only and wide buttons retain their sizing. Labels use weight 400 at rest and 500 on hover, press or selection. Plain text reserves space for both weights. Press feedback is preserved.
- Neutral outlines and dividers use `--od-outline-border` across Blur, Breadcrumb, Cascader, Checkbox, ColorPicker, DatePicker, Divider (default `subtle`), Dropdown, Layout, Menu, PromptInput, Slider (thumb ring), Splitter, Tabs and Typography. Light outlines previously using `--od-border` lighten from `#DBDBDB` to `#EDEDED`. The dark outline token changes from `#353535` to `#494949`.
- Popover padding drops from 12px to 8px. Pill Menu and capsule-style Tabs padding drops from 4px to 2px. DatePicker uses 32px day buttons, an 8px horizontal inset and continuous range fills. Pagination uses circular controls and, like horizontal menus and CanvasDock, hides the scrollbar while retaining scrolling.
- ColorPicker offers 36 common swatches and a Hex/RGB/HSL dropdown. The page-sampling and recently used palettes have been removed. Registry copies now include Dropdown.
- The catalogue adds copyable examples for native text inputs, forms, numeric fields and mentions. These are documentation examples only. The extra-content Tabs demo was removed without removing the Tabs API.
