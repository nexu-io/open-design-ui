import { createHash } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tsParser from '@typescript-eslint/parser';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';
import {
  hasNamedColorToken,
  loadTokenCatalog,
  matchScopeGlob,
  parsePxValue,
  parseTailwindArbitraryClass,
  stripTailwindVariants,
  suggestColorTokens,
  suggestCssLength,
  suggestTailwindArbitrary,
  validateDomainTokenUsage,
} from './token-catalog.mjs';

const RAW_COLOR_RE = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?|oklch|oklab|hwb|lab|lch)\s*\(/i;
const NON_ZERO_LENGTH_UNIT_RE = /(?<![a-zA-Z0-9_.-])(?:-?(?:[1-9]\d*(?:\.\d+)?|0?\.\d*[1-9]\d*))(?:px|rem|em|pt)\b/i;

const COLOR_STYLE_PROPS = new Set([
  'color', 'background', 'backgroundColor', 'borderColor',
  'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor',
  'borderInlineColor', 'borderBlockColor', 'outlineColor', 'caretColor', 'accentColor',
  'fill', 'stroke',
]);

const LENGTH_STYLE_FAMILIES = new Map([
  ['fontSize', 'font-size'],
  ['padding', 'spacing'],
  ['paddingTop', 'spacing'],
  ['paddingRight', 'spacing'],
  ['paddingBottom', 'spacing'],
  ['paddingLeft', 'spacing'],
  ['paddingInline', 'spacing'],
  ['paddingInlineStart', 'spacing'],
  ['paddingInlineEnd', 'spacing'],
  ['paddingBlock', 'spacing'],
  ['paddingBlockStart', 'spacing'],
  ['paddingBlockEnd', 'spacing'],
  ['margin', 'spacing'],
  ['marginTop', 'spacing'],
  ['marginRight', 'spacing'],
  ['marginBottom', 'spacing'],
  ['marginLeft', 'spacing'],
  ['marginInline', 'spacing'],
  ['marginInlineStart', 'spacing'],
  ['marginInlineEnd', 'spacing'],
  ['marginBlock', 'spacing'],
  ['marginBlockStart', 'spacing'],
  ['marginBlockEnd', 'spacing'],
  ['gap', 'spacing'],
  ['rowGap', 'spacing'],
  ['columnGap', 'spacing'],
  ['borderRadius', 'radius'],
  ['borderTopLeftRadius', 'radius'],
  ['borderTopRightRadius', 'radius'],
  ['borderBottomLeftRadius', 'radius'],
  ['borderBottomRightRadius', 'radius'],
]);

const SHADOW_STYLE_PROPS = new Set(['boxShadow', 'textShadow']);
const SAFE_STYLE_KEYWORDS = /^(?:0(?:px|rem|em|%)?|auto|none|inherit|initial|unset|revert|transparent|currentcolor|normal|100%|50%)(?:\s+(?:0(?:px|rem|em|%)?|auto))*$/i;
const CLASS_CALLEES = new Set(['cn', 'clsx', 'cx', 'classNames', 'classnames', 'twMerge', 'twJoin', 'cva']);

const ARBITRARY_DESIGN_PREFIX = /^(?:text|p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y|rounded|rounded-[trblse]{1,2}|shadow|leading|w|h|min-w|max-w|min-h|max-h|size|border|border-[trblxyse]|outline|ring)$/;
const ARBITRARY_SIZING_OR_BORDER_WIDTH_PREFIX = /^(?:w|h|min-w|max-w|min-h|max-h|size|border|border-[trblxyse]|outline|ring)$/;
const ARBITRARY_COLOR_PREFIX = /^(?:text|bg|border|border-[trblxyse]|outline|ring|fill|stroke|caret|accent|from|to|via|decoration)$/;

const DEFAULT_ESLINT_IGNORES = [
  '**/node_modules/**',
  '**/dist/**',
  '**/build/**',
  '**/coverage/**',
  '**/__tests__/**',
  '**/tests/**',
  '**/fixtures/**',
  '**/__fixtures__/**',
  '**/__mocks__/**',
  '**/*.test.{ts,tsx,js,jsx}',
  '**/*.spec.{ts,tsx,js,jsx}',
  '**/*.d.ts',
];

const BUNDLED_TAILWIND_ENTRY = fileURLToPath(new URL('./tailwind-entry.css', import.meta.url));

function normalizePath(filePath) {
  return String(filePath ?? '').split(path.sep).join('/').replace(/^\.\//, '');
}

function getRepoRelativePath(filename, rootDir) {
  if (!filename || filename === '<input>' || filename === '<text>') return '';
  if (path.isAbsolute(filename)) {
    return normalizePath(path.relative(rootDir, filename));
  }
  return normalizePath(filename);
}

function getOduiSettings(context) {
  const settings = context.settings?.odui ?? {};
  return {
    rootDir: settings.rootDir ?? context.cwd,
    tokensFile: settings.tokensFile,
    registryFile: settings.registryFile,
    extraTokenFiles: settings.extraTokenFiles ?? [],
    domainsDir: settings.domainsDir,
    disallowedControlImports: settings.disallowedControlImports ?? [],
    ignoreNativeControlPaths: settings.ignoreNativeControlPaths ?? [],
    libraryPaths: settings.libraryPaths ?? [],
    allowedLibraryEntries: settings.allowedLibraryEntries ?? [],
    packageName: settings.packageName ?? 'open-design-ui',
  };
}

function matchesPathRule(relPath, rule) {
  const normalized = normalizePath(relPath);
  const pattern = normalizePath(rule).replace(/\/+$/, '');
  if (!pattern) return false;
  if (pattern.includes('*')) return matchScopeGlob(normalized, pattern);
  return normalized === pattern || normalized.startsWith(`${pattern}/`);
}

function isInsideSvg(node) {
  let current = node.parent;
  while (current) {
    if (
      current.type === 'JSXElement'
      && current.openingElement?.name?.type === 'JSXIdentifier'
      && current.openingElement.name.name === 'svg'
    ) {
      return true;
    }
    current = current.parent;
  }
  return false;
}

/**
 * Returns true if `callNode` is nested inside a JSX `className` attribute or an outer
 * `cn`/`clsx`/`cva` call, preventing duplicate reports on nested calls.
 */
function isNestedClassCall(callNode) {
  let parent = callNode.parent;
  while (parent) {
    if (parent.type === 'JSXAttribute' && parent.name?.name === 'className') return true;
    if (
      parent.type === 'CallExpression'
      && parent.callee?.type === 'Identifier'
      && CLASS_CALLEES.has(parent.callee.name)
    ) {
      return true;
    }
    parent = parent.parent;
  }
  return false;
}

function getPropKeyName(prop) {
  if (prop.computed) return null;
  if (prop.key.type === 'Identifier') return prop.key.name;
  if (prop.key.type === 'Literal' && typeof prop.key.value === 'string') return prop.key.value;
  return null;
}

function getStaticLiteralValue(node) {
  if (!node) return undefined;
  if (node.type === 'Literal') {
    if (typeof node.value === 'string' || typeof node.value === 'number') return node.value;
  }
  if (node.type === 'UnaryExpression' && node.operator === '-' && node.argument?.type === 'Literal' && typeof node.argument.value === 'number') {
    return -node.argument.value;
  }
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0 && node.quasis.length === 1) {
    return node.quasis[0].value.cooked ?? node.quasis[0].value.raw;
  }
  return undefined;
}

function collectClassStrings(node, out) {
  if (!node) return;
  if (node.type === 'Literal' && typeof node.value === 'string') {
    out.push({ node, text: node.value });
    return;
  }
  if (node.type === 'TemplateLiteral') {
    for (const quasi of node.quasis) {
      const text = quasi.value.cooked ?? quasi.value.raw;
      if (text) out.push({ node: quasi, text });
    }
    for (const expr of node.expressions) collectClassStrings(expr, out);
    return;
  }
  if (node.type === 'ConditionalExpression') {
    collectClassStrings(node.consequent, out);
    collectClassStrings(node.alternate, out);
    return;
  }
  if (node.type === 'LogicalExpression') {
    collectClassStrings(node.right, out);
    return;
  }
  if (node.type === 'ArrayExpression') {
    for (const elem of node.elements) collectClassStrings(elem, out);
    return;
  }
  if (node.type === 'ObjectExpression') {
    for (const prop of node.properties) {
      if (prop.type === 'Property' && !prop.computed) {
        if (prop.key.type === 'Literal' && typeof prop.key.value === 'string') {
          out.push({ node: prop.key, text: prop.key.value });
        }
      }
    }
    return;
  }
  if (node.type === 'CallExpression') {
    const calleeName = node.callee.type === 'Identifier' ? node.callee.name : null;
    if (calleeName && CLASS_CALLEES.has(calleeName)) {
      for (const arg of node.arguments) collectClassStrings(arg, out);
    }
  }
}

function isTokenVarExpression(value) {
  const trimmed = value.trim();
  if (/^var\(\s*--[\w-]+\s*\)$/.test(trimmed)) return true;
  if (/^calc\(/i.test(trimmed) && trimmed.includes('var(--') && !NON_ZERO_LENGTH_UNIT_RE.test(trimmed.replace(/--[\w-]+/g, ''))) {
    return true;
  }
  return false;
}

function hasRawColorValue(raw) {
  if (typeof raw !== 'string') return false;
  const cleaned = raw
    .replace(/\burl\s*\([^)]*\)/gi, ' ')
    .replace(/var\(\s*--[\w-]+/g, '');
  if (RAW_COLOR_RE.test(cleaned)) return true;
  return hasNamedColorToken(raw);
}

function findJsxAttribute(openingElement, attrName) {
  for (const attr of openingElement.attributes ?? []) {
    if (attr.type === 'JSXAttribute' && attr.name?.type === 'JSXIdentifier' && attr.name.name === attrName) {
      return attr;
    }
  }
  return undefined;
}

function getJsxAttributeString(openingElement, attrName) {
  const attr = findJsxAttribute(openingElement, attrName);
  if (!attr) return undefined;
  if (!attr.value) return '';
  if (attr.value.type === 'Literal' && typeof attr.value.value === 'string') return attr.value.value;
  if (attr.value.type === 'JSXExpressionContainer') {
    const value = getStaticLiteralValue(attr.value.expression);
    if (typeof value === 'string') return value;
  }
  return undefined;
}

const noRawColorRule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow hardcoded color literals in JSX inline styles and Tailwind arbitrary utilities.',
    },
    schema: [],
  },
  create(context) {
    function inspectClassExpression(expr) {
      const strings = [];
      collectClassStrings(expr, strings);
      for (const { node, text } of strings) {
        for (const token of text.split(/\s+/).filter(Boolean)) {
          const parsed = parseTailwindArbitraryClass(token);
          if (!parsed) continue;
          const isColorUtility = ARBITRARY_COLOR_PREFIX.test(parsed.prefix) || parsed.typeHint === 'color';
          if (!isColorUtility) continue;
          if (isTokenVarExpression(parsed.value)) continue;
          if (!hasRawColorValue(parsed.value)) continue;
          context.report({
            node,
            message: `Raw color in Tailwind arbitrary class "${token}". ${suggestColorTokens('tailwind')}`,
          });
        }
      }
    }

    return {
      JSXAttribute(node) {
        if (node.name?.type !== 'JSXIdentifier' || isInsideSvg(node)) return;
        const name = node.name.name;

        if (name === 'className' && node.value) {
          const expr = node.value.type === 'JSXExpressionContainer' ? node.value.expression : node.value;
          inspectClassExpression(expr);
          return;
        }

        if (name !== 'style' || node.value?.type !== 'JSXExpressionContainer') return;
        const expr = node.value.expression;
        if (expr?.type !== 'ObjectExpression') return;

        for (const prop of expr.properties) {
          if (prop.type !== 'Property') continue;
          const key = getPropKeyName(prop);
          if (!key || key.startsWith('--')) continue;
          const literal = getStaticLiteralValue(prop.value);
          if (typeof literal !== 'string') continue;

          const isColorProp = COLOR_STYLE_PROPS.has(key)
            || /Color$/.test(key)
            || /^(?:border(?:Top|Right|Bottom|Left|Inline|Block)?|outline)$/.test(key)
            || key === 'backgroundImage'
            || /^borderImage(?:Source)?$/.test(key)
            || key === 'textDecoration'
            || key === 'columnRule'
            || key === 'boxShadow'
            || key === 'textShadow';
          if (!isColorProp) continue;

          if (!hasRawColorValue(literal)) continue;

          context.report({
            node: prop,
            message: `Raw color literal "${key}: ${literal}" in inline style. ${suggestColorTokens('css')}`,
          });
        }
      },
      CallExpression(node) {
        if (node.callee.type !== 'Identifier' || !CLASS_CALLEES.has(node.callee.name)) return;
        if (isInsideSvg(node) || isNestedClassCall(node)) return;
        for (const arg of node.arguments) inspectClassExpression(arg);
      },
    };
  },
};

const noStaticInlineStyleRule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow static design-scale visual values (spacing, typography, radius, shadow) in JSX inline styles.',
    },
    schema: [],
  },
  create(context) {
    const catalog = loadTokenCatalog(getOduiSettings(context));

    return {
      JSXAttribute(node) {
        if (node.name?.type !== 'JSXIdentifier' || node.name.name !== 'style' || isInsideSvg(node)) return;
        if (node.value?.type !== 'JSXExpressionContainer') return;
        const expr = node.value.expression;
        if (expr?.type !== 'ObjectExpression') return;

        for (const prop of expr.properties) {
          if (prop.type !== 'Property') continue;
          const key = getPropKeyName(prop);
          if (!key || key.startsWith('--')) continue;

          const literal = getStaticLiteralValue(prop.value);
          if (literal === undefined) continue;

          const strVal = typeof literal === 'number' ? `${literal}px` : literal.trim();
          if (SAFE_STYLE_KEYWORDS.test(strVal) || isTokenVarExpression(strVal)) continue;

          if (LENGTH_STYLE_FAMILIES.has(key)) {
            if (typeof literal === 'number' && literal === 0) continue;
            const px = parsePxValue(strVal);
            if (px === 0) continue;
            const scrubbed = strVal.replace(/--[\w-]+/g, '');
            const lengthMatch = scrubbed.match(NON_ZERO_LENGTH_UNIT_RE);
            if (typeof literal === 'string' && !lengthMatch) continue;

            const family = LENGTH_STYLE_FAMILIES.get(key);
            const offending = lengthMatch ? lengthMatch[0] : strVal;
            context.report({
              node: prop,
              message: `Static inline style "${key}: ${literal}" bypasses design tokens. ${suggestCssLength(family, offending, catalog)} Or use a standard Tailwind utility class.`,
            });
            continue;
          }

          if (SHADOW_STYLE_PROPS.has(key) && !hasRawColorValue(strVal)) {
            context.report({
              node: prop,
              message: `Static inline style "${key}: ${literal}" bypasses shadow tokens. Use var(--motion-shadow-sm), var(--motion-shadow-md), or shadow-menu / shadow-popover.`,
            });
          }
        }
      },
    };
  },
};

const noArbitraryTwRule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow arbitrary bracket values on Tailwind design-scale utilities (spacing, typography, radius, shadow, color-mix).',
    },
    schema: [],
  },
  create(context) {
    const settings = getOduiSettings(context);
    const relPath = getRepoRelativePath(context.filename, settings.rootDir);
    const catalog = loadTokenCatalog(settings);

    function checkNode(expr) {
      const strings = [];
      collectClassStrings(expr, strings);
      for (const { node, text } of strings) {
        for (const token of text.split(/\s+/).filter(Boolean)) {
          // Validate Tailwind v4 shorthand CSS variable syntax (with optional `/opacity` or trailing `!`),
          // e.g. `bg-(--domain-arcade-neon)/50` or `bg-(--custom-campaign-glow)!`.
          const base = stripTailwindVariants(token);
          const shorthandVar = base.match(/^!?-?[a-z][a-z0-9-]*-\((--[\w-]+)\)(?:\/[^\s!]+)?!?$/i);
          if (shorthandVar) {
            const domainError = validateDomainTokenUsage(shorthandVar[1], relPath, catalog);
            if (domainError) context.report({ node, message: domainError });
            continue;
          }

          const parsed = parseTailwindArbitraryClass(token);
          if (!parsed) continue;

          // Always enforce domain token scope/existence on every `var(--...)` inside arbitrary classes,
          // even when a fallback is supplied (e.g. `bg-[var(--domain-nope-x,transparent)]`).
          let reportedDomainError = false;
          for (const match of parsed.value.matchAll(/var\(\s*(--[\w-]+)/g)) {
            const domainError = validateDomainTokenUsage(match[1], relPath, catalog);
            if (domainError) {
              context.report({ node, message: domainError });
              reportedDomainError = true;
            }
          }
          if (reportedDomainError || isTokenVarExpression(parsed.value)) {
            continue;
          }

          if (/color-mix\(/i.test(parsed.value)) {
            context.report({
              node,
              message: `Arbitrary color-mix utility "${token}" creates an untracked color. ${suggestColorTokens('tailwind')}`,
            });
            continue;
          }

          // Raw colors on color utilities are reported by odui/no-raw-color to avoid duplicate errors.
          if ((ARBITRARY_COLOR_PREFIX.test(parsed.prefix) || parsed.typeHint === 'color') && hasRawColorValue(parsed.value)) {
            continue;
          }
          if (!ARBITRARY_DESIGN_PREFIX.test(parsed.prefix)) continue;

          // For sizing and border/outline/ring widths, flag fixed px/rem literals while preserving
          // responsive container expressions like `max-w-[min(420px,calc(100vw-48px))]` or `max-h-[40vh]`.
          if (ARBITRARY_SIZING_OR_BORDER_WIDTH_PREFIX.test(parsed.prefix)) {
            const px = parsePxValue(parsed.value);
            if (px === undefined || px === 0) continue;
          } else if (parsed.prefix !== 'shadow' && !NON_ZERO_LENGTH_UNIT_RE.test(parsed.value.replace(/--[\w-]+/g, ''))) {
            continue;
          }

          context.report({
            node,
            message: `Arbitrary Tailwind utility "${token}" bypasses the design scale. ${suggestTailwindArbitrary(token, catalog)}`,
          });
        }
      }
    }

    return {
      JSXAttribute(node) {
        if (node.name?.type !== 'JSXIdentifier' || node.name.name !== 'className' || isInsideSvg(node)) return;
        if (!node.value) return;
        const expr = node.value.type === 'JSXExpressionContainer' ? node.value.expression : node.value;
        checkNode(expr);
      },
      CallExpression(node) {
        if (node.callee.type !== 'Identifier' || !CLASS_CALLEES.has(node.callee.name)) return;
        if (isInsideSvg(node) || isNestedClassCall(node)) return;
        for (const arg of node.arguments) checkNode(arg);
      },
    };
  },
};

const noNativeControlRule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Enforce open-design-ui components registered as enforced in open-design-ui/registry.json.',
    },
    schema: [],
  },
  create(context) {
    const settings = getOduiSettings(context);
    const relPath = getRepoRelativePath(context.filename, settings.rootDir);
    if (
      /(?:^|\/)(?:__tests__|tests|fixtures|__fixtures__)\/|\.(?:test|spec)\.[jt]sx?$/.test(relPath)
      || settings.libraryPaths.some((rule) => matchesPathRule(relPath, rule))
      || settings.ignoreNativeControlPaths.some((rule) => matchesPathRule(relPath, rule))
    ) {
      return {};
    }

    const catalog = loadTokenCatalog(settings);
    if (!catalog.enforcedControls.length) return {};

    return {
      JSXOpeningElement(node) {
        if (node.name?.type !== 'JSXIdentifier') return;
        const tag = node.name.name;
        const typeAttrNode = tag === 'input' ? findJsxAttribute(node, 'type') : undefined;
        const typeAttr = tag === 'input' ? (getJsxAttributeString(node, 'type') ?? '').toLowerCase() : '';

        for (const control of catalog.enforcedControls) {
          if (control.tag !== tag || !control.matchType(typeAttr)) continue;
          // Report on `node.name` (or the `type` attribute for specialized inputs) so editing
          // unrelated attributes like `onClick` on an existing multi-line legacy control does not false-positive in diff-only mode.
          const reportNode = tag === 'input' && typeAttrNode ? typeAttrNode : node.name;
          context.report({
            node: reportNode,
            message: `Native ${control.description} is restricted. Import { ${control.exportName} } from "${control.importPath}" instead (example: ${control.example}).`,
          });
          return;
        }
      },
    };
  },
};

const componentImportBoundaryRule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Require importing shared controls through public open-design-ui/* entrypoints.',
    },
    schema: [],
  },
  create(context) {
    const settings = getOduiSettings(context);
    const relPath = getRepoRelativePath(context.filename, settings.rootDir);
    if (relPath && settings.libraryPaths.some((rule) => matchesPathRule(relPath, rule))) {
      return {};
    }

    const packageName = settings.packageName;
    const disallowedEntries = new Set(settings.disallowedControlImports.map((entry) => normalizePath(entry).replace(/\.[cm]?[jt]sx?$/, '')));
    const allowedLibraryEntries = new Set(settings.allowedLibraryEntries.map((entry) => normalizePath(entry).replace(/\.[cm]?[jt]sx?$/, '')));
    const deepInternalRe = new RegExp(`^${packageName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/(?:src|dist)/`);

    function checkSource(sourceNode) {
      const specifier = sourceNode?.value;
      if (typeof specifier !== 'string') return;
      const cleanSpecifier = specifier.split(/[?#]/)[0];
      const target = cleanSpecifier.startsWith('.') && relPath
        ? normalizePath(path.posix.normalize(path.posix.join(path.posix.dirname(relPath), cleanSpecifier))).replace(/\.[cm]?[jt]sx?$/, '')
        : cleanSpecifier.replace(/\.[cm]?[jt]sx?$/, '');

      const hitsDeepInternal = deepInternalRe.test(cleanSpecifier);
      const hitsDisallowed = disallowedEntries.has(target)
        || disallowedEntries.has(cleanSpecifier)
        || settings.disallowedControlImports.some((rule) => rule.includes('*') && (matchScopeGlob(target, rule) || matchScopeGlob(cleanSpecifier, rule)));
      const hitsVendoredLibrary = settings.libraryPaths.some((libPath) => matchesPathRule(target, libPath))
        && !allowedLibraryEntries.has(target);

      if (hitsDeepInternal || hitsDisallowed || hitsVendoredLibrary) {
        context.report({
          node: sourceNode,
          message: `Import shared controls through "${packageName}/*" instead of "${specifier}". See ${packageName}/registry.json.`,
        });
      }
    }

    return {
      ImportDeclaration(node) {
        checkSource(node.source);
      },
      ExportNamedDeclaration(node) {
        if (node.source) checkSource(node.source);
      },
      ExportAllDeclaration(node) {
        checkSource(node.source);
      },
    };
  },
};

export const oduiEslintPlugin = {
  meta: {
    name: 'open-design-ui-lint',
    version: '0.0.1',
  },
  rules: {
    'no-raw-color': noRawColorRule,
    'no-static-inline-style': noStaticInlineStyleRule,
    'no-arbitrary-tw': noArbitraryTwRule,
    'no-native-control': noNativeControlRule,
    'component-import-boundary': componentImportBoundaryRule,
  },
};

function resolveTailwindCwd(rootDir) {
  for (const resolver of [
    () => createRequire(path.join(rootDir, 'package.json')).resolve('tailwindcss/package.json'),
    () => createRequire(import.meta.url).resolve('tailwindcss/package.json'),
  ]) {
    try {
      const twPkgPath = resolver();
      // Return the project/package directory containing the `node_modules/tailwindcss` folder
      // so `eslint-plugin-better-tailwindcss` finds `tailwindcss` even when `rootDir` is a
      // temporary directory or nested workspace without its own local `node_modules`.
      const pkgDir = path.dirname(twPkgPath);
      const parentDir = path.dirname(pkgDir);
      return path.basename(parentDir) === 'node_modules' ? path.dirname(parentDir) : rootDir;
    } catch {
      // Try next resolver
    }
  }
  return rootDir;
}

function writeResolvedTailwindEntry(themeCssPath, twCwd) {
  const twPkgPath = (() => {
    for (const resolver of [
      () => createRequire(path.join(twCwd, 'package.json')).resolve('tailwindcss/package.json'),
      () => createRequire(import.meta.url).resolve('tailwindcss/package.json'),
    ]) {
      try {
        return resolver();
      } catch {
        // Try next resolver
      }
    }
    return null;
  })();
  const twDir = twPkgPath ? path.dirname(twPkgPath) : null;
  const themeImport = twDir ? path.join(twDir, 'theme.css').split(path.sep).join('/') : 'tailwindcss/theme.css';
  const utilitiesImport = twDir ? path.join(twDir, 'utilities.css').split(path.sep).join('/') : 'tailwindcss/utilities.css';
  const oduiThemeImport = themeCssPath.split(path.sep).join('/');
  const content = `@import ${JSON.stringify(themeImport)};\n@import ${JSON.stringify(utilitiesImport)};\n@import ${JSON.stringify(oduiThemeImport)};\n`;
  const hash = createHash('sha256').update(content).digest('hex').slice(0, 12);
  const cachedPath = path.join(tmpdir(), `odui-lint-tw-${hash}.css`);
  if (!existsSync(cachedPath)) {
    writeFileSync(cachedPath, content, 'utf8');
  }
  return cachedPath;
}

function resolveDefaultTailwindEntryPoint(rootDir) {
  const twCwd = resolveTailwindCwd(rootDir);
  // Resolve via `open-design-ui/tokens.json` (which always exists pre-build and post-build)
  // so both built packages (`dist/theme.css`) and monorepo pre-build checkouts (`src/styles.css`) work reliably.
  const tokenCandidates = [
    () => createRequire(path.join(rootDir, 'package.json')).resolve('open-design-ui/tokens.json'),
    () => createRequire(import.meta.url).resolve('open-design-ui/tokens.json'),
  ];
  for (const getTokensPath of tokenCandidates) {
    try {
      const tokensPath = getTokensPath();
      const oduiPkgRoot = path.resolve(path.dirname(tokensPath), '..');
      const distTheme = path.join(oduiPkgRoot, 'dist/theme.css');
      if (existsSync(distTheme)) {
        // Use the static bundled entry when `open-design-ui/theme.css` resolves cleanly from its directory;
        // under non-hoisted pnpm or global CLI invocations where it doesn't, emit a deterministic entry pointing
        // to the resolved absolute theme path so `@theme` definitions are never silently dropped.
        try {
          const bundledResolved = createRequire(BUNDLED_TAILWIND_ENTRY).resolve('open-design-ui/theme.css');
          if (path.resolve(bundledResolved) === path.resolve(distTheme)) {
            return { entryPoint: BUNDLED_TAILWIND_ENTRY, cwd: twCwd };
          }
        } catch {
          // Fall through to deterministic resolved entry
        }
        return { entryPoint: writeResolvedTailwindEntry(distTheme, twCwd), cwd: twCwd };
      }
      const srcStylesFallback = path.join(oduiPkgRoot, 'src/styles.css');
      if (existsSync(srcStylesFallback)) {
        return { entryPoint: srcStylesFallback, cwd: twCwd };
      }
    } catch {
      // Try next candidate
    }
  }
  return { entryPoint: BUNDLED_TAILWIND_ENTRY, cwd: twCwd };
}

export function createEslintConfig(options = {}) {
  const {
    rootDir = process.cwd(),
    files = ['src/**/*.{ts,tsx,js,jsx}'],
    ignores = [],
    tokensFile,
    registryFile,
    extraTokenFiles = [],
    domainsDir,
    disallowedControlImports = [],
    ignoreNativeControlPaths = [],
    libraryPaths = [],
    allowedLibraryEntries = [],
    packageName = 'open-design-ui',
    tailwindcss = true,
    tailwindEntryPoint,
    rules = {},
  } = options;

  const resolvedRoot = path.resolve(rootDir);
  const enableTailwind = tailwindcss !== false;
  const twOptionObj = typeof tailwindcss === 'object' && tailwindcss !== null ? tailwindcss : {};
  const explicitEntry = tailwindEntryPoint ?? twOptionObj.entryPoint;

  const plugins = {
    odui: oduiEslintPlugin,
  };
  const settings = {
    odui: {
      rootDir: resolvedRoot,
      ...(tokensFile ? { tokensFile } : {}),
      ...(registryFile ? { registryFile } : {}),
      ...(extraTokenFiles.length > 0 ? { extraTokenFiles } : {}),
      ...(domainsDir ? { domainsDir } : {}),
      ...(disallowedControlImports.length > 0 ? { disallowedControlImports } : {}),
      ...(ignoreNativeControlPaths.length > 0 ? { ignoreNativeControlPaths } : {}),
      ...(libraryPaths.length > 0 ? { libraryPaths } : {}),
      ...(allowedLibraryEntries.length > 0 ? { allowedLibraryEntries } : {}),
      packageName,
    },
  };

  const mergedRules = {
    'odui/no-raw-color': 'error',
    'odui/no-static-inline-style': 'error',
    'odui/no-arbitrary-tw': 'error',
    'odui/no-native-control': 'error',
    'odui/component-import-boundary': 'error',
  };

  if (enableTailwind) {
    const resolvedTw = explicitEntry
      ? {
          entryPoint: path.isAbsolute(explicitEntry) ? explicitEntry : path.resolve(resolvedRoot, explicitEntry),
          cwd: twOptionObj.cwd ? path.resolve(resolvedRoot, twOptionObj.cwd) : resolveTailwindCwd(resolvedRoot),
        }
      : resolveDefaultTailwindEntryPoint(resolvedRoot);

    plugins['better-tailwindcss'] = betterTailwindcss;
    settings['better-tailwindcss'] = {
      cwd: resolvedTw.cwd,
      entryPoint: resolvedTw.entryPoint,
    };
    Object.assign(mergedRules, {
      'better-tailwindcss/no-conflicting-classes': 'error',
      'better-tailwindcss/no-duplicate-classes': 'error',
      'better-tailwindcss/no-deprecated-classes': 'error',
      'better-tailwindcss/enforce-canonical-classes': 'error',
      ...(twOptionObj.rules ?? {}),
    });
  }

  Object.assign(mergedRules, rules);

  return [
    {
      ignores: [...DEFAULT_ESLINT_IGNORES, ...ignores],
    },
    {
      files,
      languageOptions: {
        parser: tsParser,
        parserOptions: {
          ecmaVersion: 'latest',
          sourceType: 'module',
          ecmaFeatures: { jsx: true },
        },
      },
      plugins,
      settings,
      rules: mergedRules,
    },
  ];
}

export default oduiEslintPlugin;
