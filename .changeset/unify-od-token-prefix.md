---
"open-design-ui": minor
"open-design-ui-lint": minor
---

Unify semantic CSS design tokens under the canonical `--od-*` prefix and add `[data-od-ui]` root selector support to align with `od-platform`, while retaining transitional `--motion-*` and `--design-*` compatibility aliases across every theme boundary.

Migration note: compatibility aliases are one-way (`--motion-*` / `--design-*` resolve to `var(--od-*)`), and `open-design-ui/theme.css` plus component/inspector styles now read `--od-*` directly. Existing consumers that only *read* `var(--motion-*)` or `var(--design-*)` continue working without changes; hosts that previously customized themes by *overriding* `--motion-*` or `--design-*` should update those overrides to `--od-*`.

Also updates `open-design-ui-lint` (`sharedOdTokens`, `--od-*` / `--design-*` validation, domain-prefix overlap protection, and `var(--od-*)` suggestions), inspector styles, and docs exports.
