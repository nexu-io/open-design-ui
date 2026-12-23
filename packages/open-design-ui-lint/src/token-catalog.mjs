import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const NON_TEXT_INPUT_TYPES = new Set(['file', 'hidden', 'color', 'range', 'checkbox', 'radio', 'number']);

const BUILTIN_NATIVE_CONTROLS = {
  button: {
    tag: 'button',
    match: () => true,
    description: '<button>',
  },
  slider: {
    tag: 'input',
    match: (type) => type === 'range',
    description: '<input type="range">',
  },
  input: {
    tag: 'input',
    match: (type) => !type || !NON_TEXT_INPUT_TYPES.has(type),
    description: '<input>',
  },
  'input-number': {
    tag: 'input',
    match: (type) => type === 'number',
    description: '<input type="number">',
  },
  checkbox: {
    tag: 'input',
    match: (type) => type === 'checkbox',
    description: '<input type="checkbox">',
  },
  divider: {
    tag: 'hr',
    match: () => true,
    description: '<hr>',
  },
  select: {
    tag: 'select',
    match: () => true,
    description: '<select>',
  },
  textarea: {
    tag: 'textarea',
    match: () => true,
    description: '<textarea>',
  },
  dialog: {
    tag: 'dialog',
    match: () => true,
    description: '<dialog>',
  },
};

// Prefer canonical named tokens over step escape hatches when suggesting replacements.
const CANONICAL_SPACING = /^space-(\d+)$/;
const CANONICAL_TEXT = /^text-(xs|sm|md|body|heading|title|section|display)$/;
const CANONICAL_RADIUS = /^radius-(xs|sm|md|lg|xl|full)$/;

const DEFAULT_TAILWIND_TEXT_MAP = [
  ['text-2xs', 10],
  ['text-xs', 12],
  ['text-sm', 14],
  ['text-base', 16],
  ['text-lg', 18],
  ['text-xl', 20],
  ['text-2xl', 24],
];

const DEFAULT_TAILWIND_RADIUS_MAP = [
  ['rounded-sm', 4],
  ['rounded-md', 8],
  ['rounded-lg', 12],
  ['rounded-xl', 16],
  ['rounded-2xl', 20],
  ['rounded-full', 9999],
];

const TAILWIND_SPACING_STEPS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16];

export const PRIMITIVE_TOKEN_PATTERN = /^--(?:N\d+|B\d+|T\d+|r\d+|Spacing(?:-\d+)?|Tags\d+)$/;

const catalogCache = new Map();

export const CSS_NAMED_COLOR_RE = /^(?:aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|darkblue|darkcyan|darkgoldenrod|darkgray|darkgreen|darkgrey|darkkhaki|darkmagenta|darkolivegreen|darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategray|darkslategrey|darkturquoise|darkviolet|deeppink|deepskyblue|dimgray|dimgrey|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gray|green|greenyellow|grey|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|lightblue|lightcoral|lightcyan|lightgoldenrodyellow|lightgray|lightgreen|lightgrey|lightpink|lightsalmon|lightseagreen|lightskyblue|lightslategray|lightslategrey|lightsteelblue|lightyellow|lime|limegreen|linen|magenta|maroon|mediumaquamarine|mediumblue|mediumorchid|mediumpurple|mediumseagreen|mediumslateblue|mediumspringgreen|mediumturquoise|mediumvioletred|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategray|slategrey|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen)$/i;

/**
 * Detect CSS named colors while ignoring quoted strings, url(...), CSS custom properties,
 * and function names.
 */
export function hasNamedColorToken(value) {
  if (typeof value !== 'string') return false;
  const scrubbed = value
    .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, ' ')
    .replace(/\burl\s*\([^)]*\)/gi, ' ')
    .replace(/--[\w-]+/g, ' ');
  for (const match of scrubbed.matchAll(/(?<![a-zA-Z0-9_-])([a-zA-Z]+)(?![a-zA-Z0-9_-]|\s*\()/g)) {
    if (CSS_NAMED_COLOR_RE.test(match[1])) return true;
  }
  return false;
}

/**
 * Strip Tailwind variant prefixes (`hover:`, `sm:`, `[&>svg]:`) without splitting
 * colons inside `[...]` or `(...)` (for example `text-[length:13px]` or `text-[color:#fff]`).
 */
export function stripTailwindVariants(token) {
  let bracketDepth = 0;
  let parenDepth = 0;
  let lastTopColon = -1;
  for (let i = 0; i < token.length; i++) {
    const ch = token[i];
    if (ch === '[') bracketDepth++;
    else if (ch === ']' && bracketDepth > 0) bracketDepth--;
    else if (ch === '(') parenDepth++;
    else if (ch === ')' && parenDepth > 0) parenDepth--;
    else if (ch === ':' && bracketDepth === 0 && parenDepth === 0) lastTopColon = i;
  }
  return lastTopColon >= 0 ? token.slice(lastTopColon + 1) : token;
}

/**
 * Parse a Tailwind arbitrary value utility (supporting Tailwind v4 modifiers `/50`,
 * trailing important `!`, and type hints like `text-[length:13px]` / `text-[color:#fff]`).
 */
export function parseTailwindArbitraryClass(token) {
  const base = stripTailwindVariants(token);
  const match = base.match(/^(!?)(-?)([a-z][a-z0-9-]*?)-\[([^\]]+)\](?:\/[^\s!]+)?(!?)$/i);
  if (!match) return null;
  const rawInner = match[4];
  const hintMatch = rawInner.match(/^([a-z-]+):(.*)$/i);
  const typeHint = hintMatch && !/^https?$/i.test(hintMatch[1]) ? hintMatch[1].toLowerCase() : null;
  const value = typeHint ? hintMatch[2] : rawInner;
  return {
    raw: token,
    important: match[1] === '!' || match[5] === '!',
    negative: match[2] === '-',
    prefix: match[3],
    typeHint,
    rawInner,
    value,
  };
}

export function parsePxValue(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  const pxMatch = trimmed.match(/^(-?\d+(?:\.\d+)?)px$/i);
  if (pxMatch) return Number.parseFloat(pxMatch[1]);
  const remMatch = trimmed.match(/^(-?\d+(?:\.\d+)?)rem$/i);
  if (remMatch) return Number.parseFloat(remMatch[1]) * 16;
  return undefined;
}

function resolveCssPxValue(raw, varValues, depth = 0) {
  if (depth > 10 || raw === undefined || raw === null) return undefined;
  const direct = parsePxValue(raw);
  if (direct !== undefined) return direct;
  if (typeof raw !== 'string') return undefined;
  const varMatch = raw.trim().match(/^var\(\s*(--[\w-]+)\s*\)$/);
  if (!varMatch) return undefined;
  const next = varValues.get(varMatch[1]);
  return next !== undefined ? resolveCssPxValue(next, varValues, depth + 1) : undefined;
}

export function matchScopeGlob(relPath, pattern) {
  const normalized = String(relPath ?? '').split(path.sep).join('/').replace(/\\/g, '/');
  const normalizedPattern = String(pattern ?? '').replace(/\\/g, '/');
  const regexBody = normalizedPattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\?/g, '[^/]')
    .replace(/\*\*\//g, '__GLOBSTAR_SLASH__')
    .replace(/\/\*\*/g, '__SLASH_GLOBSTAR__')
    .replace(/\*\*/g, '__GLOBSTAR__')
    .replace(/\*/g, '[^/]*')
    .replace(/__GLOBSTAR_SLASH__/g, '(?:.*/)?')
    .replace(/__SLASH_GLOBSTAR__/g, '(?:/.*)?')
    .replace(/__GLOBSTAR__/g, '.*');
  return new RegExp(`^${regexBody}$`).test(normalized);
}

function collectCssCustomProperties(cssText, target) {
  for (const match of cssText.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) {
    target.add(match[1]);
  }
}

function resolveFilePath(filePath, resolvedRoot) {
  return path.isAbsolute(filePath) ? filePath : path.resolve(resolvedRoot, filePath);
}

export function resolvePackageAsset(specifier, resolvedRoot) {
  const attempts = [
    () => createRequire(path.join(resolvedRoot, 'package.json')).resolve(specifier),
    () => createRequire(import.meta.url).resolve(specifier),
  ];
  for (const attempt of attempts) {
    try {
      return attempt();
    } catch {
      // Try next resolver
    }
  }
  const localFallback = path.join(resolvedRoot, 'node_modules', specifier);
  if (existsSync(localFallback)) return localFallback;
  throw new Error(
    `Cannot resolve "${specifier}" from "${resolvedRoot}". Install "open-design-ui" or pass an explicit path via options.`,
  );
}

function ingestTokenJson(json, { varValues, primitiveTokens, sharedOdTokens, sharedMotionTokens, allCssTokens, extraTarget }) {
  if (!json || typeof json !== 'object') return;

  const recordVar = (cssVar, value, targets) => {
    for (const set of targets) set.add(cssVar);
    if (typeof value === 'string' && !varValues.has(cssVar)) {
      varValues.set(cssVar, value);
    }
  };

  const addGroup = (group, prefix, targets) => {
    if (!group || typeof group !== 'object') return;
    for (const [key, value] of Object.entries(group)) {
      const cssVar = key.startsWith('--') ? key : `${prefix}${key}`;
      recordVar(cssVar, value, targets);
    }
  };

  const addSemanticGroup = (group) => {
    if (!group || typeof group !== 'object') return;
    for (const [key, value] of Object.entries(group)) {
      if (key.startsWith('--')) {
        const targets = [allCssTokens, ...extra];
        if (key.startsWith('--od-')) targets.push(sharedOdTokens);
        if (key.startsWith('--motion-')) targets.push(sharedMotionTokens);
        recordVar(key, value, targets);
        continue;
      }
      recordVar(`--od-${key}`, value, [sharedOdTokens, allCssTokens, ...extra]);
      recordVar(`--motion-${key}`, value, [sharedMotionTokens, allCssTokens, ...extra]);
    }
  };

  const extra = extraTarget ? [extraTarget] : [];

  // Open Design primitives
  addGroup(json.primitives?.shared, '--', [primitiveTokens, allCssTokens, ...extra]);
  addGroup(json.primitives?.themes?.light, '--', [primitiveTokens, allCssTokens, ...extra]);
  addGroup(json.primitives?.themes?.dark, '--', [primitiveTokens, allCssTokens, ...extra]);

  // Canonical semantic `--od-*` tokens and transitional `--motion-*` / `--design-*` aliases
  addSemanticGroup(json.shared);
  addSemanticGroup(json.themes?.light);
  addSemanticGroup(json.themes?.dark);
  for (const role of json.surfaceRoles ?? []) {
    recordVar(`--design-${role}`, json.themes?.light?.[role], [allCssTokens, ...extra]);
  }

  // Tailwind v4 `@theme` and optional legacy `studio` / `tokens` bags
  for (const bag of [json.theme, json.studio, json.tokens]) {
    if (!bag || typeof bag !== 'object') continue;
    for (const [key, value] of Object.entries(bag)) {
      const cssVar = key.startsWith('--') ? key : `--${key}`;
      const targets = [allCssTokens, ...extra];
      if (cssVar.startsWith('--od-')) targets.push(sharedOdTokens);
      if (cssVar.startsWith('--motion-')) targets.push(sharedMotionTokens);
      recordVar(cssVar, value, targets);
    }
  }
}

function loadExtraTokenFiles(extraTokenFiles, resolvedRoot, state) {
  for (const entry of extraTokenFiles ?? []) {
    const absPath = resolveFilePath(entry, resolvedRoot);
    if (!existsSync(absPath)) {
      throw new Error(`Configured extraTokenFile not found: ${absPath}`);
    }
    if (absPath.endsWith('.json')) {
      const parsed = JSON.parse(readFileSync(absPath, 'utf8'));
      ingestTokenJson(parsed, { ...state, extraTarget: state.extraCssTokens });
    } else {
      const cssText = readFileSync(absPath, 'utf8');
      const found = new Set();
      collectCssCustomProperties(cssText, found);
      for (const cssVar of found) {
        state.allCssTokens.add(cssVar);
        state.extraCssTokens.add(cssVar);
        if (cssVar.startsWith('--od-')) state.sharedOdTokens.add(cssVar);
        if (cssVar.startsWith('--motion-')) state.sharedMotionTokens.add(cssVar);
      }
    }
  }
}

function loadDomainConfigs(resolvedRoot, domainsDirOption) {
  const domains = [];
  const tokenIndex = new Map();
  if (!domainsDirOption) return { domains, tokenIndex };

  const domainsDir = resolveFilePath(domainsDirOption, resolvedRoot);
  if (!existsSync(domainsDir)) return { domains, tokenIndex };

  const entries = readdirSync(domainsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const filePath = path.join(domainsDir, entry.name);
    const raw = JSON.parse(readFileSync(filePath, 'utf8'));
    const domain = String(raw.domain ?? path.basename(entry.name, '.json'));
    const prefix = String(raw.prefix ?? `--domain-${domain}-`);
    const scopes = Array.isArray(raw.scopes) ? raw.scopes.map(String) : [];
    const expiresAt = typeof raw.expiresAt === 'string' ? raw.expiresAt : undefined;
    const tokenNames = new Set();

    const addGroup = (group) => {
      if (!group || typeof group !== 'object') return;
      for (const key of Object.keys(group)) {
        const cssVar = key.startsWith('--') ? key : `${prefix}${key}`;
        tokenNames.add(cssVar);
      }
    };

    addGroup(raw.tokens);
    addGroup(raw.shared);
    addGroup(raw.themes?.light);
    addGroup(raw.themes?.dark);

    const relFile = path.relative(resolvedRoot, filePath).split(path.sep).join('/');
    const record = { domain, prefix, scopes, expiresAt, file: relFile, tokenNames };
    domains.push(record);
    for (const cssVar of tokenNames) {
      tokenIndex.set(cssVar, record);
    }
  }

  return { domains, tokenIndex };
}

function normalizeCatalogOptions(optionsOrRootDir) {
  if (typeof optionsOrRootDir === 'string') {
    return {
      rootDir: path.resolve(optionsOrRootDir),
      tokensFile: undefined,
      registryFile: undefined,
      extraTokenFiles: [],
      domainsDir: undefined,
    };
  }
  const opts = optionsOrRootDir ?? {};
  return {
    rootDir: path.resolve(opts.rootDir ?? process.cwd()),
    tokensFile: opts.tokensFile,
    registryFile: opts.registryFile,
    extraTokenFiles: Array.isArray(opts.extraTokenFiles) ? opts.extraTokenFiles : [],
    domainsDir: opts.domainsDir,
  };
}

export function loadTokenCatalog(optionsOrRootDir = {}) {
  const opts = normalizeCatalogOptions(optionsOrRootDir);
  const resolvedRoot = opts.rootDir;

  const tokensPath = opts.tokensFile
    ? resolveFilePath(opts.tokensFile, resolvedRoot)
    : resolvePackageAsset('open-design-ui/tokens.json', resolvedRoot);
  const registryPath = opts.registryFile
    ? resolveFilePath(opts.registryFile, resolvedRoot)
    : resolvePackageAsset('open-design-ui/registry.json', resolvedRoot);
  const resolvedExtras = opts.extraTokenFiles.map((file) => resolveFilePath(file, resolvedRoot));
  const resolvedDomainsDir = opts.domainsDir ? resolveFilePath(opts.domainsDir, resolvedRoot) : '';

  const cacheKey = JSON.stringify({
    resolvedRoot,
    tokensPath,
    registryPath,
    resolvedExtras,
    resolvedDomainsDir,
  });
  if (catalogCache.has(cacheKey)) return catalogCache.get(cacheKey);

  const tokensJson = JSON.parse(readFileSync(tokensPath, 'utf8'));
  const registryJson = JSON.parse(readFileSync(registryPath, 'utf8'));
  const { domains, tokenIndex: domainTokens } = loadDomainConfigs(resolvedRoot, opts.domainsDir);

  const varValues = new Map();
  const primitiveTokens = new Set();
  const sharedOdTokens = new Set();
  const sharedMotionTokens = new Set();
  const allCssTokens = new Set();
  const extraCssTokens = new Set();

  ingestTokenJson(tokensJson, { varValues, primitiveTokens, sharedOdTokens, sharedMotionTokens, allCssTokens });
  loadExtraTokenFiles(opts.extraTokenFiles, resolvedRoot, {
    varValues,
    primitiveTokens,
    sharedOdTokens,
    sharedMotionTokens,
    allCssTokens,
    extraCssTokens,
  });

  const spacing = [];
  const fontSize = [];
  const radius = [];

  for (const [name, value] of Object.entries(tokensJson.shared ?? {})) {
    const px = resolveCssPxValue(value, varValues);
    if (px === undefined) continue;
    if (CANONICAL_SPACING.test(name)) spacing.push({ token: `--od-${name}`, px });
    else if (CANONICAL_TEXT.test(name)) fontSize.push({ token: `--od-${name}`, px });
    else if (CANONICAL_RADIUS.test(name)) radius.push({ token: `--od-${name}`, px });
  }

  // Expose 20px primitive `--r5` alongside canonical `--od-radius-*` (4/8/12/16px) when present.
  const r5Px = resolveCssPxValue(tokensJson.primitives?.shared?.r5, varValues);
  if (r5Px !== undefined && !radius.some((entry) => entry.px === r5Px)) {
    radius.push({ token: '--r5', px: r5Px });
  }

  spacing.sort((a, b) => a.px - b.px);
  fontSize.sort((a, b) => a.px - b.px);
  radius.sort((a, b) => a.px - b.px);

  const themeBag = tokensJson.theme ?? tokensJson.studio ?? {};
  const tailwindText = [];
  for (const [key, value] of Object.entries(themeBag)) {
    if (!/^text-(?:2xs|xs|sm|base|lg|xl|2xl)$/.test(key)) continue;
    const px = resolveCssPxValue(value, varValues);
    if (px !== undefined) tailwindText.push({ cls: key, px });
  }
  tailwindText.sort((a, b) => a.px - b.px);

  const tailwindRadius = [];
  for (const [key, value] of Object.entries(themeBag)) {
    const match = key.match(/^radius-(sm|md|lg|xl|2xl)$/);
    if (!match) continue;
    const px = resolveCssPxValue(value, varValues);
    if (px !== undefined) tailwindRadius.push({ cls: `rounded-${match[1]}`, px });
  }
  const fullPx = resolveCssPxValue(tokensJson.shared?.['radius-full'] ?? tokensJson.primitives?.shared?.full, varValues);
  if (tailwindRadius.length > 0 && fullPx !== undefined) {
    tailwindRadius.push({ cls: 'rounded-full', px: fullPx });
  }
  tailwindRadius.sort((a, b) => a.px - b.px);

  const enforcedControls = [];
  for (const item of registryJson.items ?? []) {
    if (item.adoption?.mode !== 'enforced') continue;
    const matcher = BUILTIN_NATIVE_CONTROLS[item.name];
    if (!matcher) continue;
    enforcedControls.push({
      name: item.name,
      exportName: item.export,
      importPath: item.import,
      example: item.example,
      source: item.source,
      tag: matcher.tag,
      matchType: matcher.match,
      description: matcher.description,
    });
  }

  const catalog = {
    rootDir: resolvedRoot,
    tokensPath,
    registryPath,
    primitiveTokens,
    sharedOdTokens,
    sharedMotionTokens,
    allCssTokens,
    extraCssTokens,
    domains,
    domainTokens,
    domainPrefixes: [...new Set(['--domain-', ...domains.map((d) => d.prefix).filter(Boolean)])],
    scales: {
      spacing,
      fontSize,
      radius,
      tailwindText: tailwindText.length > 0
        ? tailwindText
        : DEFAULT_TAILWIND_TEXT_MAP.map(([cls, px]) => ({ cls, px })),
      tailwindRadius: tailwindRadius.length > 0
        ? tailwindRadius
        : DEFAULT_TAILWIND_RADIUS_MAP.map(([cls, px]) => ({ cls, px })),
    },
    registryItems: registryJson.items ?? [],
    enforcedControls,
  };
  catalogCache.set(cacheKey, catalog);
  return catalog;
}

export function clearTokenCatalogCache() {
  catalogCache.clear();
}

export function isDomainTokenName(tokenName, catalog) {
  if (typeof tokenName !== 'string' || !tokenName.startsWith('--')) return false;
  if (tokenName.startsWith('--domain-')) return true;
  if (catalog?.domainTokens?.has(tokenName)) return true;
  // Never misclassify built-in/shared/extra CSS tokens as undefined domain tokens
  // even when a domain config uses an overlapping prefix (e.g. `--od-brand-` or `--od-`).
  if (catalog?.allCssTokens?.has(tokenName)) return false;
  return (catalog?.domainPrefixes ?? []).some((prefix) => prefix && tokenName.startsWith(prefix));
}

export function validateDomainTokenUsage(tokenName, relPath, catalog) {
  if (!isDomainTokenName(tokenName, catalog)) return null;
  const owner = catalog.domainTokens.get(tokenName);
  if (!owner) {
    return `Undefined domain token "${tokenName}". Declare business-domain or campaign tokens in a scoped domain JSON file (configured via domainsDir) instead of inventing ad-hoc variables.`;
  }
  if (relPath && owner.scopes.length > 0 && !owner.scopes.some((pattern) => matchScopeGlob(relPath, pattern))) {
    return `Domain token "${tokenName}" belongs to "${owner.domain}" (${owner.file}) and cannot be used in "${relPath}". Allowed scopes: ${owner.scopes.join(', ')}.`;
  }
  return null;
}

function nearestEntries(entries, targetPx, limit = 2) {
  if (!entries.length) return [];
  const absPx = Math.abs(targetPx);
  const sorted = [...entries].sort((a, b) => {
    const diff = Math.abs(a.px - absPx) - Math.abs(b.px - absPx);
    return diff !== 0 ? diff : a.px - b.px;
  });
  const exact = sorted.find((entry) => entry.px === absPx);
  return exact ? [exact] : sorted.slice(0, limit);
}

export function suggestCssLength(family, rawValue, catalog) {
  const px = parsePxValue(rawValue);
  const entries = family === 'font-size'
    ? catalog.scales.fontSize
    : family === 'radius'
      ? catalog.scales.radius
      : catalog.scales.spacing;

  if (px === undefined || !entries.length) {
    if (family === 'font-size') return 'Use a typography token such as var(--od-text-sm) (12px) or var(--od-text-body) (14px).';
    if (family === 'radius') return 'Use a radius token such as var(--od-radius-sm) (4px), var(--od-radius-md) (8px), var(--od-radius-lg) (12px), or var(--od-radius-xl) (16px).';
    return 'Use a spacing token such as var(--od-space-8) (8px), var(--od-space-12) (12px), or var(--od-space-16) (16px).';
  }

  const maxScalePx = entries.at(-1)?.px ?? 0;
  if (family === 'spacing' && Math.abs(px) > maxScalePx) {
    return `Value exceeds the spacing scale (max ${maxScalePx}px). Use calc(var(--od-space-*) * N) or a scoped layout CSS custom property (e.g. --dock-clearance).`;
  }

  const sign = px < 0 ? 'calc(-1 * ' : '';
  const suffix = px < 0 ? ')' : '';
  const picks = nearestEntries(entries, px, 2)
    .map((entry) => `${sign}var(${entry.token})${suffix} (${entry.px}px)`);
  return `Use ${picks.join(' or ')}.`;
}

export function suggestTailwindArbitrary(utilityClass, catalog) {
  const parsed = parseTailwindArbitraryClass(utilityClass);
  if (!parsed) return 'Replace arbitrary Tailwind value with a theme utility defined in open-design-ui/theme.css.';

  const neg = parsed.negative ? '-' : '';
  const { prefix, value: inner, typeHint } = parsed;
  const px = parsePxValue(inner);

  if (prefix === 'text') {
    if (typeHint === 'length' || px !== undefined) {
      const textEntries = catalog?.scales?.tailwindText
        ?? DEFAULT_TAILWIND_TEXT_MAP.map(([cls, value]) => ({ cls, px: value }));
      const picks = nearestEntries(textEntries, px ?? 14, 2)
        .map((entry) => `${entry.cls} (${entry.px}px)`);
      return `Use ${picks.join(' or ')} instead of ${utilityClass}.`;
    }
    return `Use a semantic text color utility (text-text-0, text-text-body, text-text-2, text-text-muted, text-accent, text-danger) instead of ${utilityClass}.`;
  }

  if (prefix === 'bg' || prefix === 'from' || prefix === 'to' || prefix === 'via') {
    return `Use a semantic surface utility (bg-bg-0, bg-surface, bg-raised, bg-bg-2, bg-hover, bg-accent) instead of ${utilityClass}.`;
  }

  if (prefix.startsWith('border') || prefix === 'outline' || prefix === 'ring') {
    if (px !== undefined) {
      return `Use a standard width utility (${prefix}, ${prefix}-2) instead of ${utilityClass}.`;
    }
    return `Use a semantic border utility (border-border, border-border-strong, border-hairline, border-accent) instead of ${utilityClass}.`;
  }

  if (prefix.startsWith('rounded')) {
    const radiusEntries = catalog?.scales?.tailwindRadius
      ?? DEFAULT_TAILWIND_RADIUS_MAP.map(([cls, value]) => ({ cls, px: value }));
    if (px !== undefined) {
      const picks = nearestEntries(
        radiusEntries.map(({ cls, px: value }) => ({
          cls: prefix === 'rounded' ? cls : cls.replace('rounded', prefix),
          px: value,
        })),
        px,
        2,
      ).map((entry) => `${entry.cls} (${entry.px}px)`);
      return `Use ${picks.join(' or ')} instead of ${utilityClass}.`;
    }
    return `Use a radius scale utility (${radiusEntries.map((e) => e.cls).join(', ')}) instead of ${utilityClass}.`;
  }

  if (/^(?:p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y)$/.test(prefix)) {
    if (px !== undefined) {
      const picks = nearestEntries(
        TAILWIND_SPACING_STEPS.map((step) => ({ cls: `${neg}${prefix}-${step}`, px: step * 4 })),
        px,
        2,
      ).map((entry) => `${entry.cls} (${entry.px}px)`);
      return `Use ${picks.join(' or ')} instead of ${utilityClass}.`;
    }
    return `Use a spacing scale utility (${prefix}-1 through ${prefix}-12) instead of ${utilityClass}.`;
  }

  if (prefix === 'shadow') {
    return `Use a shared shadow utility (shadow-menu, shadow-popover) or var(--od-shadow-sm/md/lg) instead of ${utilityClass}.`;
  }

  if (/^(?:w|h|min-w|max-w|min-h|max-h|size)$/.test(prefix) && px !== undefined) {
    const absPx = Math.abs(px);
    let picks;
    if (absPx > 64) {
      const low = Math.floor(absPx / 4);
      const high = Math.ceil(absPx / 4);
      const steps = low === high ? [low] : [low, high];
      picks = steps.map((step) => `${prefix}-${step} (${step * 4}px)`);
    } else {
      picks = nearestEntries(
        TAILWIND_SPACING_STEPS.map((step) => ({ cls: `${prefix}-${step}`, px: step * 4 })),
        absPx,
        2,
      ).map((entry) => `${entry.cls} (${entry.px}px)`);
    }
    const controlHint = /^(?:h|min-h|max-h|size)$/.test(prefix) && absPx >= 20 && absPx <= 44
      ? ' (or h-ctl-lg for 32px controls)'
      : '';
    return `Use ${picks.join(' or ')}${controlHint} instead of ${utilityClass}.`;
  }

  return `Replace arbitrary utility ${utilityClass} with a standard Tailwind theme utility from open-design-ui/theme.css.`;
}

export function suggestColorTokens(target = 'css') {
  if (target === 'tailwind') {
    return 'Use existing semantic color utilities (bg-surface, bg-raised, bg-bg-2, text-text-0, text-text-body, text-text-muted, border-border, text-accent, text-danger). Do not invent one-off raw colors; for isolated campaign/domain visuals, declare scoped domain tokens via domainsDir.';
  }
  return 'Use existing semantic CSS tokens from open-design-ui/tokens.json (e.g. var(--od-panel), var(--od-raised), var(--od-inset), var(--od-text), var(--od-muted), var(--od-border), var(--od-accent)). Do not invent one-off raw colors; for isolated campaign/domain visuals, declare scoped domain tokens via domainsDir.';
}
