# Styling and Token Rules

- **Choose surfaces by role.** Use `--design-shell` for navigation, `--design-bg` for the page, `--design-card` (`bg-card`) for inline cards and prompt composers, and `--design-raised` for menus and popovers.
- **Use faint borders for decoration only.** Use `--motion-border-faint` (`border-border-faint`) when spacing or backgrounds already separate panels or cards. Keep control boundaries, focus indicators and selected states on their dedicated styles.
- **Use semantic tokens.** Prefer `bg-surface`, `bg-raised`, `bg-hover`, `text-text-0`..`text-text-5`, `border-border`, `border-border-strong`, `bg-accent`, `bg-danger`, and `--motion-*` variables over raw hex/rgb literals.
- **No manual `dark:` color overrides.** Semantic tokens automatically switch with `data-theme="light"|"dark"`, `.dark`, and `prefers-color-scheme`.
- **Use `className` for layout, not fighting variants.** Keep positioning, margins, and container sizing on the caller; rely on `variant` and `size` for control appearance.
- **Use `cn()` for class merging.** Import `cn` from `open-design-ui/cn` when overriding `text-step-*` or `h-ctl*` / `size-ctl*` classes so overrides replace rather than stack.
- **Respect reduced motion.** Use `duration-press`, `duration-hover`, and `duration-focus` utilities from `open-design-ui/theme.css` so motion automatically zeroes under `prefers-reduced-motion: reduce`.
- **Never override shared tokens locally in feature CSS.** Propose token additions or edits in `packages/open-design-ui/tokens/tokens.json` instead.
