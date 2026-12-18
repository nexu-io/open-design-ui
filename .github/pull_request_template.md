## Summary

Describe the user problem, component change, or docs update this PR addresses.

## Key Changes

- Summarize behavior, API, token, or visual changes reviewers should inspect.
- Note any downstream visual/layout impact if existing controls changed.

## Verification

List the checks actually run and their observed results (attach screenshots for user-visible UI changes, or explicitly mark visually unverified):

- [ ] `npm run check` (tokens, contrast, boundaries, registry/export parity, typecheck)
- [ ] `npm run test`
- [ ] `npm run build`
- [ ] `npm run smoke`
- [ ] `npm run build:docs`

## Checklist

- [ ] No raw color literals in `packages/open-design-ui/src/*.{ts,tsx,css}` (except generated `tokens.css` / `theme.css`)
- [ ] Every interactive state (`hover`, `active`, `focus-visible`) on shared controls has `data-[preview-state=...]` parity
- [ ] Added a Changeset (`npm run changeset`) if this PR changes published npm packages
- [ ] Verified no secrets, internal tokens, or untracked clutter are committed

## Out of Scope & Rollback

- Out of scope:
- Rollback:
