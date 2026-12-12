# open-design-ui-lint

ESLint, Stylelint, and diff-only CLI rules backed by [`open-design-ui`](../open-design-ui) (`registry.json` + `tokens.json`).

## Install

```sh
npm install -D open-design-ui-lint
npm install open-design-ui
```

## Zero-Config Diff-Only CLI

Run directly on changed lines (skips legacy debt outside your git diff, and blocks newly added `eslint-disable` / `stylelint-disable` directives via `odui/no-lint-disable`):

```sh
npx odui-lint --changed
npx odui-lint --base origin/main --head HEAD --format markdown --out ./lint-report
npx odui-lint --all
npx odui-lint --changed --fix
```

## ESLint Preset (`eslint.config.mjs`)

```js
import { createEslintConfig } from 'open-design-ui-lint/eslint';

export default createEslintConfig({
  files: ['src/**/*.{ts,tsx}'],
  // Optional: point at your app's Tailwind CSS entry file
  // tailwindEntryPoint: 'src/styles/app.css',
  // Optional: layer app-specific tokens & scoped campaign/domain overlays
  // extraTokenFiles: ['src/styles/app-tokens.css'],
  // domainsDir: 'src/styles/domains',
  // disallowedControlImports: ['src/components/legacy/Button'],
});
```

## Stylelint Preset (`stylelint.config.mjs`)

```js
import { createStylelintConfig } from 'open-design-ui-lint/stylelint';

export default createStylelintConfig({
  ignoredCssFiles: ['src/styles/tokens.css'],
  // extraTokenFiles: ['src/styles/app-tokens.css'],
  // domainsDir: 'src/styles/domains',
});
```

## Project Config (`odui-lint.config.mjs`)

`odui-lint` automatically reads `odui-lint.config.{mjs,js,json}` if present in your repository root:

```js
export default {
  include: ['src'],
  ignoredCssFiles: ['src/styles/tokens.css'],
  extraTokenFiles: ['src/styles/app-tokens.css'],
  domainsDir: 'src/styles/domains',
};
```

## Rules

- **ESLint**: `odui/no-raw-color`, `odui/no-static-inline-style`, `odui/no-arbitrary-tw`, `odui/no-native-control`, `odui/component-import-boundary`, plus `better-tailwindcss/*` canonical/conflict/duplicate checks.
- **Stylelint**: `odui/no-raw-color`, `odui/no-raw-length`, `odui/valid-design-token`, `odui/no-arbitrary-color-mix`, `scale-unlimited/declaration-strict-value`, `declaration-no-important`, `at-rule-no-unknown`.
- **CLI Guardrail**: `odui/no-lint-disable` (parser-backed AST/PostCSS comment scan that blocks newly added lint suppression comments).

## License

Apache-2.0.
