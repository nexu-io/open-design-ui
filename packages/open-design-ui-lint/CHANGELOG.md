# open-design-ui-lint

## 4.0.0

### Patch Changes

- Updated dependencies [05bc964]
- Updated dependencies [05bc964]
- Updated dependencies
- Updated dependencies [c6f37c0]
- Updated dependencies [05bc964]
  - open-design-ui@0.4.0

## 3.0.0

### Patch Changes

- Updated dependencies [00a71d9]
- Updated dependencies [4cf8e18]
- Updated dependencies [3b7dffe]
- Updated dependencies [0178211]
  - open-design-ui@0.3.0

## 2.0.0

### Minor Changes

- 85bb7ec: Unify semantic CSS design tokens under the canonical `--od-*` prefix and add `[data-od-ui]` root selector support to align with `od-platform`, while retaining transitional `--motion-*` and `--design-*` compatibility aliases across every theme boundary.

  Migration note: compatibility aliases are one-way (`--motion-*` / `--design-*` resolve to `var(--od-*)`), and `open-design-ui/theme.css` plus component/inspector styles now read `--od-*` directly. Existing consumers that only _read_ `var(--motion-*)` or `var(--design-*)` continue working without changes; hosts that previously customized themes by _overriding_ `--motion-*` or `--design-*` should update those overrides to `--od-*`.

  Also updates `open-design-ui-lint` (`sharedOdTokens`, `--od-*` / `--design-*` validation, domain-prefix overlap protection, and `var(--od-*)` suggestions), inspector styles, and docs exports.

### Patch Changes

- Updated dependencies [10da1bc]
- Updated dependencies [361fbfd]
- Updated dependencies [85bb7ec]
  - open-design-ui@0.2.0

## 1.0.1

### Patch Changes

- b3cff73: Add the themed `--design-card` token and Tailwind `bg-card` utility for inline cards and composers. Expose navigation, page, card and raised surfaces under `--design-*` in the package, lint catalog and color explorer. Keep `--motion-*` aliases for existing consumers.
- Updated dependencies [b3cff73]
  - open-design-ui@0.1.1

## 1.0.0

### Patch Changes

- Updated dependencies [64d7c72]
  - open-design-ui@0.1.0
