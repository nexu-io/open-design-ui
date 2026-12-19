# Releasing Open Design UI

This workspace publishes two independently versioned npm packages through [Changesets](https://github.com/changesets/changesets) and GitHub Actions with **npm OIDC Trusted Publishing**:

- `open-design-ui` (`packages/open-design-ui`)
- `open-design-ui-lint` (`packages/open-design-ui-lint`)

## Versioning & compatibility policy

Follow Semantic Versioning with explicit `0.x` guardrails so downstream apps (Open Design, OpenMotion, OpenGame) can upgrade safely:

- **Patch (`0.x.y` → `0.x.(y+1)`)**: Bug fixes, accessibility/style refinements, and internal refactors that stay backward-compatible. Do not remove or rename public exports, props, icons, or tokens in a patch release.
- **Minor (`0.x.y` → `0.(x+1).0`)**: New components, icons, tokens, or additive optional props. During `0.x`, any unavoidable breaking change must bump **minor** (and **major** once `1.0.0` ships) and include migration steps in the changeset / `CHANGELOG.md`.
- **Deprecation window**: Before removing or renaming a public prop, icon export (`Ri*` / `Od*`), or CSS token, ship at least one transition release that retains the old name as a compatibility alias marked `@deprecated` (for example, `export const RiOld = RiNew` or a CSS variable alias) so consumers can migrate incrementally.
- **Consumer pinning during `0.x`**: Downstream applications should pin exact `open-design-ui` versions in `package.json` and review `CHANGELOG.md` before upgrading.

## Stable release

> `.github/workflows/release.yml` runs automatically on pushes to `main` (and still supports manual `workflow_dispatch` re-runs). Merging normal feature PRs with changesets only opens or updates the version PR; npm publishing happens only after that version PR is reviewed and merged.

1. Add a changeset in your PR (`npm run changeset`), selecting the affected package(s) and SemVer bump level.
2. Merge the PR to `main`. CI automatically runs `npm run check && npm run test && npm run build && npm run smoke` and opens or updates the **"chore(release): version packages"** PR.
3. Review and merge the version PR. The merge push to `main` automatically verifies and publishes the updated package(s) to npm under `latest` (provenance attestations are generated automatically by npm OIDC Trusted Publishing for public packages), pushes git tags for all published packages, and creates a GitHub Release only for `open-design-ui` (so `open-design-ui-lint` releases do not replace the repository's **Latest** release badge; `open-design-ui-lint` still publishes to npm, tags git, and updates `packages/open-design-ui-lint/CHANGELOG.md`).

You can also manually trigger **Actions → Release (`mode: stable`)** at any time to re-run verification, version PR sync, or publishing.

## Canary snapshot

Run **Actions → Release (`mode: canary`)** from a branch that contains a changeset. CI stamps `0.0.0-canary-<timestamp>` and publishes under `--tag canary` without touching `latest` or creating git tags.

## Publishing & docs infrastructure (reference)

- **npm OIDC Trusted Publishing**: Configured on npm for both `open-design-ui` and `open-design-ui-lint` (`nexu-io/open-design-ui`, workflow `release.yml`). No `NPM_TOKEN` secret is used; `.github/workflows/release.yml` intentionally omits `registry-url` in `actions/setup-node` so no dummy `NODE_AUTH_TOKEN` overrides OIDC auth.
- **Docs site (`ui.open-design.ai`)**: `.github/workflows/docs.yml` builds `apps/docs/dist` on pushes to `main` (or manual dispatch) and deploys to Cloudflare Workers Static Assets via `apps/docs/wrangler.jsonc` using secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` (worker name defaults to `open-design-ui` or repo variable `CLOUDFLARE_WORKER_NAME`; custom domain binding is managed in the Cloudflare Dashboard).
