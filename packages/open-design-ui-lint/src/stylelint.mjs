import path from 'node:path';
import stylelint from 'stylelint';
import declarationStrictValue from 'stylelint-declaration-strict-value';
import {
  CSS_NAMED_COLOR_RE,
  hasNamedColorToken,
  isDomainTokenName,
  loadTokenCatalog,
  matchScopeGlob,
  PRIMITIVE_TOKEN_PATTERN,
  suggestColorTokens,
  suggestCssLength,
  validateDomainTokenUsage,
} from './token-catalog.mjs';

const { createPlugin, utils } = stylelint;

const RAW_FUNCTIONAL_COLOR_RE = /\b(?:rgba?|hsla?|oklch|oklab|hwb|lab|lch)\s*\(/i;
const RAW_HEX_RE = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/i;
const BARE_HEX_RE = /^#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})$/i;

// Longhand color declarations are enforced by `scale-unlimited/declaration-strict-value`
// for bare `#hex` and named colors when enabled. `odui/no-raw-color` covers CSS functions
// (`rgba()`, `light-dark(#...)`), shorthand properties (`border: 1px solid red`), and raw
// fallbacks inside `var(--token, <fallback>)` so every violation produces a single diagnostic.
const STRICT_LONGHAND_COLOR_PROPS = new Set([
  'color',
  'background-color',
  'border-color',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'border-inline-color',
  'border-block-color',
  'outline-color',
  'caret-color',
  'accent-color',
  'fill',
  'stroke',
]);

const COLOR_SHORTHAND_PROPS = new Set([
  'background',
  'border',
  'border-top',
  'border-right',
  'border-bottom',
  'border-left',
  'border-inline',
  'border-inline-start',
  'border-inline-end',
  'border-block',
  'border-block-start',
  'border-block-end',
  'outline',
  'box-shadow',
  'text-shadow',
  'text-decoration',
  'column-rule',
]);

const LENGTH_PROP_FAMILY = (prop) => {
  const lower = prop.toLowerCase();
  if (lower === 'font-size') return 'font-size';
  if (/^(?:padding|margin|gap|row-gap|column-gap)(?:-[\w-]+)?$/.test(lower)) return 'spacing';
  if (/^border(?:-[\w-]+)?-radius$/.test(lower)) return 'radius';
  return null;
};

const RAW_LENGTH_UNIT_RE = /(?<![a-zA-Z0-9_.-])(-?(?:[1-9]\d*(?:\.\d+)?|0?\.\d*[1-9]\d*))(px|rem|em|pt)\b/gi;
const SAFE_LENGTH_VALUE = /^(?:inherit|initial|unset|revert(?:-layer)?|auto|none|normal|0(?:px|rem|em|%)?)(?:\s+(?:auto|0(?:px|rem|em|%)?))*$/i;

// Canonical tonal-fill opacity ladder (8-10%, 14-15%, plus subtle 12%/20%).
const DEFAULT_ALLOWED_COLOR_MIX_PERCENTS = [8, 10, 12, 14, 15, 20];

const DEFAULT_STYLELINT_IGNORES = [
  '**/node_modules/**',
  '**/dist/**',
  '**/build/**',
  '**/coverage/**',
];

const compact = (value) => value.replace(/\s+/g, ' ').trim();

function getCatalogOptions(secondaryOptions) {
  return {
    rootDir: secondaryOptions?.rootDir ?? process.cwd(),
    tokensFile: secondaryOptions?.tokensFile,
    registryFile: secondaryOptions?.registryFile,
    extraTokenFiles: secondaryOptions?.extraTokenFiles ?? [],
    domainsDir: secondaryOptions?.domainsDir,
  };
}

function getRepoRelativePath(filePath, rootDir) {
  if (!filePath) return '';
  return (path.isAbsolute(filePath) ? path.relative(rootDir, filePath) : filePath)
    .split(path.sep)
    .join('/')
    .replace(/^\.\//, '');
}

function matchesAnyPath(relPath, patterns, rootDir) {
  if (!relPath || !Array.isArray(patterns) || patterns.length === 0) return false;
  return patterns.some((pattern) => {
    const raw = String(pattern);
    const normalized = path.isAbsolute(raw) && rootDir
      ? getRepoRelativePath(raw, rootDir)
      : raw.split(path.sep).join('/').replace(/\\/g, '/').replace(/^\.\//, '');
    if (normalized.includes('*')) return matchScopeGlob(relPath, normalized);
    return relPath === normalized;
  });
}

function scrubCssStringsAndUrls(value) {
  return value
    .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, ' ')
    .replace(/\burl\s*\([^)]*\)/gi, ' ')
    .replace(/var\(\s*--[\w-]+/g, '');
}

/**
 * Linear-time O(n) balanced-parenthesis extractor for CSS function calls (e.g. `color-mix`, `var`).
 * Avoids catastrophic regex backtracking on deeply nested CSS functions.
 */
export function extractBalancedCalls(text, fnName) {
  const results = [];
  const lower = text.toLowerCase();
  const needle = fnName.toLowerCase();
  let index = 0;

  while (index < text.length) {
    const found = lower.indexOf(needle, index);
    if (found === -1) break;

    if (found > 0 && /[a-z0-9_-]/i.test(text[found - 1])) {
      index = found + needle.length;
      continue;
    }

    let openPos = found + needle.length;
    while (openPos < text.length && /\s/.test(text[openPos])) openPos++;
    if (text[openPos] !== '(') {
      index = found + needle.length;
      continue;
    }

    let depth = 0;
    let closePos = -1;
    let quote = '';
    for (let i = openPos; i < text.length; i++) {
      const ch = text[i];
      if (quote) {
        if (ch === '\\') {
          i++;
        } else if (ch === quote) {
          quote = '';
        }
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        continue;
      }
      if (ch === '(') depth++;
      else if (ch === ')') {
        depth--;
        if (depth === 0) {
          closePos = i;
          break;
        }
      }
    }

    if (closePos === -1) break;
    results.push({
      full: text.slice(found, closePos + 1),
      args: text.slice(openPos + 1, closePos),
      start: found,
      end: closePos + 1,
    });
    index = openPos + 1;
  }

  return results;
}

function splitTopLevelFirstComma(args) {
  let depth = 0;
  let quote = '';
  for (let i = 0; i < args.length; i++) {
    const ch = args[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '(') depth++;
    else if (ch === ')' && depth > 0) depth--;
    else if (ch === ',' && depth === 0) {
      return [args.slice(0, i).trim(), args.slice(i + 1).trim()];
    }
  }
  return [args.trim(), null];
}

function hasRawColorFallbackInVar(value) {
  for (const call of extractBalancedCalls(value, 'var')) {
    const [, fallback] = splitTopLevelFirstComma(call.args);
    if (!fallback) continue;
    const scrubbedFallback = scrubCssStringsAndUrls(fallback);
    if (RAW_HEX_RE.test(scrubbedFallback) || RAW_FUNCTIONAL_COLOR_RE.test(scrubbedFallback) || hasNamedColorToken(fallback)) {
      return true;
    }
  }
  return false;
}

const noRawColorRule = createPlugin(
  'odui/no-raw-color',
  (primaryOption, secondaryOptions) => (root, result) => {
    if (!primaryOption) return;
    const delegateBareLonghand = secondaryOptions?.delegateBareLonghand !== false;

    root.walkDecls((decl) => {
      if (decl.prop.startsWith('--')) return;
      const prop = decl.prop.toLowerCase();
      const value = decl.value.trim();
      const display = compact(value);

      // Always flag raw color fallbacks inside var(--token, #fff / rgba(...) / red).
      if (hasRawColorFallbackInVar(value)) {
        utils.report({
          result,
          ruleName: 'odui/no-raw-color',
          node: decl,
          message: `Raw color fallback in "${decl.prop}: ${display}". Remove the hardcoded fallback and rely on tokens in open-design-ui/tokens.json.`,
        });
        return;
      }

      const scrubbed = scrubCssStringsAndUrls(value);
      // Catch functional color literals on ALL declarations (`rgba()`, `oklch()`, etc.).
      if (RAW_FUNCTIONAL_COLOR_RE.test(scrubbed)) {
        utils.report({
          result,
          ruleName: 'odui/no-raw-color',
          node: decl,
          message: `Raw color in "${decl.prop}: ${display}". ${suggestColorTokens('css')}`,
        });
        return;
      }

      if (STRICT_LONGHAND_COLOR_PROPS.has(prop)) {
        if (delegateBareLonghand) {
          // Bare `#hex` and bare named colors on longhand props are reported by `scale-unlimited/declaration-strict-value`;
          // catch `#hex` or named colors inside CSS functions (`light-dark(white, black)`, `color-mix(..., #123456 / white)`).
          if (!BARE_HEX_RE.test(value) && !CSS_NAMED_COLOR_RE.test(value) && (RAW_HEX_RE.test(scrubbed) || hasNamedColorToken(value))) {
            utils.report({
              result,
              ruleName: 'odui/no-raw-color',
              node: decl,
              message: `Raw color inside CSS function in "${decl.prop}: ${display}". ${suggestColorTokens('css')}`,
            });
          }
          return;
        }
        if (RAW_HEX_RE.test(scrubbed) || hasNamedColorToken(value)) {
          utils.report({
            result,
            ruleName: 'odui/no-raw-color',
            node: decl,
            message: `Raw color in "${decl.prop}: ${display}". ${suggestColorTokens('css')}`,
          });
        }
        return;
      }

      if (RAW_HEX_RE.test(scrubbed) || (COLOR_SHORTHAND_PROPS.has(prop) && hasNamedColorToken(value))) {
        utils.report({
          result,
          ruleName: 'odui/no-raw-color',
          node: decl,
          message: `Raw color in "${decl.prop}: ${display}". ${suggestColorTokens('css')}`,
        });
      }
    });
  },
);

const noRawLengthRule = createPlugin(
  'odui/no-raw-length',
  (primaryOption, secondaryOptions) => (root, result) => {
    if (!primaryOption) return;
    const catalog = loadTokenCatalog(getCatalogOptions(secondaryOptions));

    root.walkDecls((decl) => {
      if (decl.prop.startsWith('--')) return;
      const family = LENGTH_PROP_FAMILY(decl.prop);
      if (!family) return;
      const value = decl.value.trim();
      if (SAFE_LENGTH_VALUE.test(value)) return;

      // Strip custom property names so digits in `--od-space-12`, `--motion-space-12`, or `--Spacing-4` are ignored.
      const scrubbed = value.replace(/--[\w-]+/g, '');
      const matches = [...scrubbed.matchAll(RAW_LENGTH_UNIT_RE)];
      if (!matches.length) return;

      const offending = matches[0][0];
      const suggestion = suggestCssLength(family, offending, catalog);
      utils.report({
        result,
        ruleName: 'odui/no-raw-length',
        node: decl,
        message: `Hardcoded length "${offending}" in "${decl.prop}: ${compact(value)}". ${suggestion}`,
      });
    });
  },
);

const validDesignTokenRule = createPlugin(
  'odui/valid-design-token',
  (primaryOption, secondaryOptions) => (root, result) => {
    if (!primaryOption) return;
    const catalogOpts = getCatalogOptions(secondaryOptions);
    const catalog = loadTokenCatalog(catalogOpts);
    const relPath = getRepoRelativePath(root.source?.input?.file, catalogOpts.rootDir);
    const allowOverride = secondaryOptions?.allowTokenOverrides === true
      || matchesAnyPath(relPath, secondaryOptions?.tokenDefinitionFiles, catalogOpts.rootDir)
      || matchesAnyPath(relPath, catalogOpts.extraTokenFiles, catalogOpts.rootDir);

    root.walkDecls((decl) => {
      if (!allowOverride && decl.prop.startsWith('--') && catalog.allCssTokens.has(decl.prop)) {
        utils.report({
          result,
          ruleName: 'odui/valid-design-token',
          node: decl,
          message: `Shared design token "${decl.prop}" cannot be overridden in feature CSS. Reuse open-design-ui tokens or declare scoped overrides via extraTokenFiles / domainsDir.`,
        });
      }

      for (const match of decl.value.matchAll(/var\(\s*(--[\w-]+)/g)) {
        const tokenName = match[1];
        if (isDomainTokenName(tokenName, catalog)) {
          const domainError = validateDomainTokenUsage(tokenName, relPath, catalog);
          if (domainError) {
            utils.report({
              result,
              ruleName: 'odui/valid-design-token',
              node: decl,
              message: domainError,
            });
          }
          continue;
        }
        if (tokenName.startsWith('--od-')) {
          if (!catalog.sharedOdTokens.has(tokenName)) {
            utils.report({
              result,
              ruleName: 'odui/valid-design-token',
              node: decl,
              message: `Undefined design token "${tokenName}" in "${decl.prop}: ${compact(decl.value)}". Check available tokens in open-design-ui/tokens.json.`,
            });
          }
          continue;
        }
        if (tokenName.startsWith('--motion-')) {
          if (!catalog.sharedMotionTokens.has(tokenName)) {
            utils.report({
              result,
              ruleName: 'odui/valid-design-token',
              node: decl,
              message: `Undefined design token "${tokenName}" in "${decl.prop}: ${compact(decl.value)}". Check available tokens in open-design-ui/tokens.json.`,
            });
          }
          continue;
        }
        if (tokenName.startsWith('--design-')) {
          if (!catalog.allCssTokens.has(tokenName)) {
            utils.report({
              result,
              ruleName: 'odui/valid-design-token',
              node: decl,
              message: `Undefined design token "${tokenName}" in "${decl.prop}: ${compact(decl.value)}". Check available tokens in open-design-ui/tokens.json.`,
            });
          }
          continue;
        }
        if (PRIMITIVE_TOKEN_PATTERN.test(tokenName) && !catalog.primitiveTokens.has(tokenName) && !catalog.allCssTokens.has(tokenName)) {
          utils.report({
            result,
            ruleName: 'odui/valid-design-token',
            node: decl,
            message: `Undefined Open Design primitive token "${tokenName}" in "${decl.prop}: ${compact(decl.value)}". Check available primitives in open-design-ui/tokens.json.`,
          });
        }
      }
    });
  },
);

const noArbitraryColorMixRule = createPlugin(
  'odui/no-arbitrary-color-mix',
  (primaryOption, secondaryOptions) => (root, result) => {
    if (!primaryOption) return;
    const allowedList = Array.isArray(secondaryOptions?.allowedPercents)
      ? secondaryOptions.allowedPercents
      : DEFAULT_ALLOWED_COLOR_MIX_PERCENTS;
    const allowedPercents = new Set(allowedList);

    root.walkDecls((decl) => {
      if (decl.prop.startsWith('--')) return;
      if (!/\bcolor-mix\s*\(/i.test(decl.value)) return;

      const calls = extractBalancedCalls(decl.value, 'color-mix');
      const badPercents = new Set();
      for (const call of calls) {
        const percents = [...call.args.matchAll(/(\d+(?:\.\d+)?)%/g)].map((m) => Number.parseFloat(m[1]));
        for (const pct of percents) {
          if (!allowedPercents.has(pct)) badPercents.add(`${pct}%`);
        }
      }

      if (badPercents.size === 0) return;

      utils.report({
        result,
        ruleName: 'odui/no-arbitrary-color-mix',
        node: decl,
        message: `Off-scale color-mix() opacity (${[...badPercents].join(', ')}) in "${decl.prop}: ${compact(decl.value)}". Use semantic tokens (var(--od-hover), var(--od-inset), var(--od-accent-soft)) or canonical tonal-fill steps (${allowedList.map((n) => `${n}%`).join(', ')}).`,
      });
    });
  },
);

export const oduiStylelintPlugins = [
  noRawColorRule,
  noRawLengthRule,
  validDesignTokenRule,
  noArbitraryColorMixRule,
];

export function createStylelintConfig(options = {}) {
  const {
    rootDir = process.cwd(),
    ignoreFiles = [],
    ignoredCssFiles = [],
    tokensFile,
    registryFile,
    extraTokenFiles = [],
    domainsDir,
    tokenDefinitionFiles = [],
    allowTokenOverrides = false,
    allowedColorMixPercents,
    declarationStrictValue: useStrictValue = true,
    rules = {},
  } = options;

  const resolvedRoot = path.resolve(rootDir);
  const catalogOptions = {
    rootDir: resolvedRoot,
    ...(tokensFile ? { tokensFile } : {}),
    ...(registryFile ? { registryFile } : {}),
    ...(extraTokenFiles.length > 0 ? { extraTokenFiles } : {}),
    ...(domainsDir ? { domainsDir } : {}),
  };

  const validTokenOptions = {
    ...catalogOptions,
    ...(tokenDefinitionFiles.length > 0 ? { tokenDefinitionFiles } : {}),
    ...(allowTokenOverrides ? { allowTokenOverrides: true } : {}),
  };

  const plugins = [
    ...(useStrictValue ? [declarationStrictValue] : []),
    ...oduiStylelintPlugins,
  ];

  const baseRules = {
    'declaration-no-important': [
      true,
      {
        message: 'Avoid !important in UI stylesheets. Use @layer, semantic tokens, or open-design-ui variants instead.',
      },
    ],
    'at-rule-no-unknown': [
      true,
      {
        ignoreAtRules: [
          'theme',
          'source',
          'utility',
          'variant',
          'custom-variant',
          'apply',
          'layer',
          'reference',
          'plugin',
          'config',
        ],
      },
    ],
    ...(useStrictValue
      ? {
          'scale-unlimited/declaration-strict-value': [
            [...STRICT_LONGHAND_COLOR_PROPS],
            {
              ignoreValues: [
                'transparent',
                'currentColor',
                'currentcolor',
                'inherit',
                'initial',
                'unset',
                'revert',
                'revert-layer',
                'none',
              ],
              disableFix: true,
              message: 'Raw color value in UI stylesheet. Reuse existing semantic tokens from open-design-ui/tokens.json (e.g. var(--od-panel), var(--od-text), var(--od-border)).',
            },
          ],
        }
      : {}),
    'odui/no-raw-color': useStrictValue ? true : [true, { delegateBareLonghand: false }],
    'odui/no-raw-length': [true, catalogOptions],
    'odui/valid-design-token': [true, validTokenOptions],
    'odui/no-arbitrary-color-mix': allowedColorMixPercents
      ? [true, { allowedPercents: allowedColorMixPercents }]
      : true,
    ...rules,
  };

  return {
    ignoreFiles: [...DEFAULT_STYLELINT_IGNORES, ...ignoredCssFiles, ...ignoreFiles],
    plugins,
    rules: baseRules,
  };
}

export default oduiStylelintPlugins;
