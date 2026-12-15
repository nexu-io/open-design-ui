---
"open-design-ui": patch
---

Align design tokens, bundled fonts (`JetBrains Mono` 500 and `DM Serif Text` 400), all 20 foundation components (including `Button` and `IconButton`), and add `BendSlider` to match `OpenDesign-Components-v33` visual and interaction specifications.

### Downstream migration notes
- **`Button` & deprecated `IconButton`**: Full-pill / circular geometry and v33 responsive heights (`sm` 36/32 px, `md` 40/36 px, `lg` 44/40 px). `Button` now supports circular icon-only mode when passed `icon` without `children` (`aria-label` required); `open-design-ui/icon-button` is marked `@deprecated` and retained for backward compatibility. Compact toolbars needing smaller controls can use `size="xs"` (`28 px`) or `variant="outline"`.
- **`Typography.Link`**: Defaults to `tone="inherit"` with hover/focus underline per v33; pass `tone="link"` for blue link styling at rest.
- **`Menu` / `Badge` / `Divider` / `Blur` / `Masonry`**: Defaults now match v33 (`Menu variant="minimal"`, `Badge` count `variant="inverted"`, `Divider hairline="subtle"`, `Blur` progressive `gradientScrim={true}`, `Masonry gap="sm"` and `responsive={true}`). Existing explicit props remain supported.
