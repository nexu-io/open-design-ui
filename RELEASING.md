# Releasing `open-design-ui`

This repository uses [Changesets](https://github.com/changesets/changesets) and GitHub Actions with **npm OIDC Trusted Publishing** (no long-lived `NPM_TOKEN` secret required once configured).

## One-time setup (public repository)

1. Make `nexu-io/open-design-ui` **Public** on GitHub.
2. On [npmjs.com/package/open-design-ui/access](https://www.npmjs.com/package/open-design-ui/access) and [npmjs.com/package/open-design-ui-lint/access](https://www.npmjs.com/package/open-design-ui-lint/access), add a **Trusted Publisher** for GitHub Actions on each package:
   - **Organization / user**: `nexu-io`
   - **Repository**: `open-design-ui`
   - **Workflow filename**: `release.yml`
3. Configure **Cloudflare Workers (Static Assets)** deployment (`ui.open-design.ai`):
   - Create an assets-only Cloudflare Worker named `open-design-ui` (or override via repo variable `CLOUDFLARE_WORKER_NAME`) and bind custom domain `ui.open-design.ai` in the Cloudflare Dashboard (kept intact because `apps/docs/wrangler.jsonc` intentionally omits `routes`).
   - Set repository Actions secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` (scoped to `Account -> Workers Scripts -> Edit`).
   - `.github/workflows/docs.yml` builds `apps/docs/dist` and deploys via `wrangler deploy --config apps/docs/wrangler.jsonc` on pushes to `main` (or manual `workflow_dispatch`).

## Stable release

> By default `.github/workflows/release.yml` uses `workflow_dispatch` (manual trigger) so pushes to `main` never publish npm packages accidentally before release review.

1. Include a changeset in your PR (`npm run changeset`).
2. Merge to `main`, then trigger **Release** (`mode: stable`) in GitHub Actions (or add `push: { branches: [main] }` to `release.yml` once ready for automatic releases).
3. The Changesets action opens or updates a **"chore(release): version packages"** PR; running Release again after merging it publishes to npm under `latest` with `--provenance`.

## Canary snapshot

Trigger **Release** (`mode: canary`) from a branch that contains a changeset. CI stamps `0.0.0-canary-<timestamp>` and publishes under `--tag canary` without touching `latest`.

## Cleaning up legacy test tags (optional, after `0.1.0` ships)

```sh
npm deprecate open-design-ui@0.0.0-stage "Placeholder release; upgrade to 0.1.0"
npm deprecate open-design-ui@0.0.1-test.0 "Test build; upgrade to 0.1.0"
```
