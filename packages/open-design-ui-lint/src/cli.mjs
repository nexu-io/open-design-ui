import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { ESLint } from 'eslint';
import tsParser from '@typescript-eslint/parser';
import postcss from 'postcss';
import tokenizeCss from 'postcss/lib/tokenize';
import stylelint from 'stylelint';
import { createEslintConfig } from './eslint.mjs';
import { createStylelintConfig } from './stylelint.mjs';
import { collectGitDiffScope, isDiagnosticInDiff, normalizeRelPath } from './git-diff.mjs';
import { matchScopeGlob } from './token-catalog.mjs';

const DEFAULT_INCLUDE = ['src'];

const DEFAULT_SKIPPED_PATH = /(?:^|\/)(?:__tests__|tests|fixtures|__fixtures__|node_modules|dist|build|coverage|__mocks__)(?:\/|$)|(?:\.test[^/]*|\.spec|TestHarness|TestMocks)\.[jt]sx?$|\/(?:test-setup)\.[^/]+$/;

const DEFAULT_ESLINT_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx'];
const DEFAULT_STYLELINT_EXTENSIONS = ['.css'];

const HOST_ESLINT_CONFIGS = [
  'eslint.config.js',
  'eslint.config.mjs',
  'eslint.config.cjs',
  'eslint.config.ts',
  'eslint.config.mts',
  'eslint.config.cts',
];

const HOST_STYLELINT_CONFIGS = [
  'stylelint.config.js',
  'stylelint.config.mjs',
  'stylelint.config.cjs',
  '.stylelintrc',
  '.stylelintrc.json',
  '.stylelintrc.js',
  '.stylelintrc.mjs',
  '.stylelintrc.cjs',
  '.stylelintrc.yml',
  '.stylelintrc.yaml',
];

const PROJECT_LINT_CONFIGS = [
  'odui-lint.config.mjs',
  'odui-lint.config.js',
  'odui-lint.config.json',
];

function normalizeDirPrefix(dir) {
  const cleaned = normalizeRelPath(dir).replace(/\/+$/, '');
  return cleaned === '.' ? '' : cleaned;
}

function matchesAnyInclude(file, includes) {
  if (!includes.length) return true;
  return includes.some((dir) => {
    const prefix = normalizeDirPrefix(dir);
    if (!prefix) return true;
    if (prefix.includes('*')) return matchScopeGlob(file, prefix);
    return file === prefix || file.startsWith(`${prefix}/`);
  });
}

function matchesAnyExclude(file, excludePatterns) {
  if (DEFAULT_SKIPPED_PATH.test(file)) return true;
  for (const pattern of excludePatterns ?? []) {
    if (pattern instanceof RegExp) {
      if (pattern.test(file)) return true;
    } else if (typeof pattern === 'string') {
      const normalized = normalizeRelPath(pattern);
      if (normalized.includes('*') ? matchScopeGlob(file, normalized) : file === normalized || file.startsWith(`${normalized}/`)) {
        return true;
      }
    }
  }
  return false;
}

export function createTargetMatchers({
  include = DEFAULT_INCLUDE,
  eslintInclude,
  stylelintInclude,
  ignoredCssFiles = [],
  excludePatterns = [],
  eslintExtensions = DEFAULT_ESLINT_EXTENSIONS,
  stylelintExtensions = DEFAULT_STYLELINT_EXTENSIONS,
} = {}) {
  const resolvedEslintInclude = eslintInclude ?? include;
  const resolvedStylelintInclude = stylelintInclude ?? include;
  const ignoredCssSet = new Set(ignoredCssFiles.map(normalizeRelPath));
  const ignoredCssGlobs = ignoredCssFiles.map(normalizeRelPath).filter((p) => p.includes('*'));

  const isEslintUiTarget = (relPath) => {
    const file = normalizeRelPath(relPath);
    if (matchesAnyExclude(file, excludePatterns)) return false;
    if (file.endsWith('.d.ts')) return false;
    if (!eslintExtensions.some((ext) => file.endsWith(ext))) return false;
    return matchesAnyInclude(file, resolvedEslintInclude);
  };

  const isStylelintUiTarget = (relPath) => {
    const file = normalizeRelPath(relPath);
    if (matchesAnyExclude(file, excludePatterns)) return false;
    if (ignoredCssSet.has(file) || ignoredCssGlobs.some((glob) => matchScopeGlob(file, glob))) return false;
    if (!stylelintExtensions.some((ext) => file.endsWith(ext))) return false;
    return matchesAnyInclude(file, resolvedStylelintInclude);
  };

  return {
    eslintInclude: resolvedEslintInclude,
    stylelintInclude: resolvedStylelintInclude,
    isEslintUiTarget,
    isStylelintUiTarget,
  };
}

function walkUiFiles(rootDir, directories, predicate, excludePatterns) {
  const results = [];
  const seen = new Set();

  function visit(relDir) {
    const absDir = relDir ? path.join(rootDir, relDir) : rootDir;
    if (!existsSync(absDir)) return;
    for (const entry of readdirSync(absDir, { withFileTypes: true })) {
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.name === '.git' || matchesAnyExclude(rel, excludePatterns)) continue;
      if (entry.isDirectory()) {
        visit(rel);
      } else if (entry.isFile() && predicate(rel) && !seen.has(rel)) {
        seen.add(rel);
        results.push(rel);
      }
    }
  }

  for (const dir of directories) {
    const prefix = normalizeDirPrefix(dir);
    visit(prefix.includes('*') ? '' : prefix);
  }
  return results.sort();
}

function cleanStylelintText(text, rule) {
  const suffix = ` (${rule})`;
  return text.endsWith(suffix) ? text.slice(0, -suffix.length) : text;
}

const ESLINT_DISABLE_DIRECTIVE_RE = /^\s*eslint-disable(?:-next-line|-line)?\b/;
const ESLINT_INLINE_CONFIG_RE = /^\s*eslint\s+[\s\S]*?:/;
const STYLELINT_DISABLE_DIRECTIVE_RE = /^\s*stylelint-disable(?:-next-line|-line)?\b/;

/**
 * Extract real JS/TSX or CSS comments using `@typescript-eslint/parser` and PostCSS's tokenizer
 * so that JSX apostrophes (`<p>Don't</p>`), regex literals, TypeScript generics in `.ts` files,
 * and strings never fool the scanner, while inline CSS comments inside selectors/declarations
 * (`color: /* stylelint-disable-line *\/ #f00;`) are caught reliably.
 */
export function scanLintDisableDirectives(source, kind, filePath = '') {
  const hits = [];

  if (kind === 'css') {
    try {
      const input = new postcss.Input(source);
      const tokenizer = tokenizeCss(input, { ignoreErrors: true });
      while (!tokenizer.endOfFile()) {
        const token = tokenizer.nextToken();
        if (token[0] !== 'comment') continue;
        const body = token[1].slice(2, token[1].endsWith('*/') ? -2 : undefined);
        const match = body.match(STYLELINT_DISABLE_DIRECTIVE_RE);
        if (!match) continue;
        const startPos = input.fromOffset(token[2]);
        const endPos = input.fromOffset(token[3] ?? token[2]);
        hits.push({
          line: startPos?.line ?? 1,
          endLine: endPos?.line ?? startPos?.line ?? 1,
          column: startPos?.col ?? 1,
          directive: match[0].trim(),
        });
      }
    } catch {
      // Syntax errors are already reported unconditionally by Stylelint (`CssSyntaxError`).
    }
    return hits;
  }

  const isPlainTs = Boolean(filePath) && /\.[cm]?ts$/i.test(filePath);
  const parseModes = isPlainTs ? [false] : (filePath ? [true] : [true, false]);

  for (const jsx of parseModes) {
    try {
      const ast = tsParser.parse(source, {
        comment: true,
        loc: true,
        filePath: filePath || undefined,
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx },
      });
      for (const comment of ast.comments ?? []) {
        const disableMatch = comment.value.match(ESLINT_DISABLE_DIRECTIVE_RE);
        // Block-only inline ESLint rule config comments (`/* eslint rule: "warn" | [1] | "off" | 0 */`)
        // can silently downgrade errors to warnings or disable rules; plain `// eslint ...` line comments are prose.
        const configMatch = !disableMatch && comment.type === 'Block'
          ? comment.value.match(ESLINT_INLINE_CONFIG_RE)
          : null;
        const match = disableMatch ?? configMatch;
        if (!match) continue;
        hits.push({
          line: comment.loc?.start?.line ?? 1,
          endLine: comment.loc?.end?.line ?? comment.loc?.start?.line ?? 1,
          column: (comment.loc?.start?.column ?? 0) + 1,
          directive: configMatch ? comment.value.trim().replace(/\s+/g, ' ') : match[0].trim(),
        });
      }
      break;
    } catch {
      // Retry next mode (e.g. non-JSX TS when called without filePath); parse errors are reported by ESLint.
    }
  }

  return hits;
}

function escapeAnnotationData(text) {
  return String(text).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
}

function escapeAnnotationProperty(text) {
  return escapeAnnotationData(text).replace(/:/g, '%3A').replace(/,/g, '%2C');
}

function hasHostEslintConfig(rootDir) {
  return HOST_ESLINT_CONFIGS.some((name) => existsSync(path.join(rootDir, name)));
}

function hasHostStylelintConfig(rootDir) {
  if (HOST_STYLELINT_CONFIGS.some((name) => existsSync(path.join(rootDir, name)))) {
    return true;
  }
  const pkgPath = path.join(rootDir, 'package.json');
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
      if (pkg.stylelint) return true;
    } catch {
      // Ignore invalid package.json
    }
  }
  return false;
}

async function loadProjectLintConfig(rootDir, explicitConfigPath) {
  const candidates = explicitConfigPath
    ? [path.isAbsolute(explicitConfigPath) ? explicitConfigPath : path.resolve(rootDir, explicitConfigPath)]
    : PROJECT_LINT_CONFIGS.map((name) => path.join(rootDir, name));

  for (const filePath of candidates) {
    if (!existsSync(filePath)) {
      if (explicitConfigPath) throw new Error(`Config file not found: ${filePath}`);
      continue;
    }
    if (filePath.endsWith('.json')) {
      return JSON.parse(readFileSync(filePath, 'utf8'));
    }
    const mod = await import(pathToFileURL(filePath).href);
    return mod.default ?? mod;
  }
  return {};
}

export async function runUiLint(options = {}) {
  const resolvedRoot = path.resolve(options.rootDir ?? process.cwd());
  const projectConfig = options.configFile !== false
    ? await loadProjectLintConfig(resolvedRoot, typeof options.configFile === 'string' ? options.configFile : undefined)
    : {};

  const definedOptions = Object.fromEntries(
    Object.entries(options).filter(([, value]) => value !== undefined),
  );
  const merged = { ...projectConfig, ...definedOptions };
  const {
    files = [],
    changed = false,
    base,
    head,
    all = false,
    fix = false,
    include = DEFAULT_INCLUDE,
    eslintInclude,
    stylelintInclude,
    ignoredCssFiles = [],
    excludePatterns = [],
    eslintExtensions,
    stylelintExtensions,
    eslintConfigFile,
    eslintConfig,
    stylelintConfigFile,
    stylelintConfig,
    tokensFile,
    registryFile,
    extraTokenFiles,
    domainsDir,
    disallowedControlImports,
    ignoreNativeControlPaths,
    libraryPaths,
    allowedLibraryEntries,
    packageName,
    tailwindcss,
    tailwindEntryPoint,
    tokenDefinitionFiles,
    allowTokenOverrides,
    allowedColorMixPercents,
    declarationStrictValue,
  } = merged;

  if (head && !base) {
    throw new Error('Option "--head" requires "--base" to be specified.');
  }

  const matchers = createTargetMatchers({
    include,
    eslintInclude,
    stylelintInclude,
    ignoredCssFiles,
    excludePatterns,
    eslintExtensions,
    stylelintExtensions,
  });

  let candidateFiles = [];
  let changedLinesByFile = null;
  let mode = 'files';

  if (all) {
    mode = 'all';
    candidateFiles = [
      ...walkUiFiles(resolvedRoot, matchers.eslintInclude, matchers.isEslintUiTarget, excludePatterns),
      ...walkUiFiles(resolvedRoot, matchers.stylelintInclude, matchers.isStylelintUiTarget, excludePatterns),
    ];
  } else if (base || changed) {
    mode = base ? `diff(${base}${head ? `..${head}` : ''})` : 'diff(HEAD)';
    const diff = collectGitDiffScope(resolvedRoot, { base, head, includeUntracked: !head });
    changedLinesByFile = diff.changedLinesByFile;
    if (files.length > 0) {
      const explicitSet = new Set(
        files.map((file) => normalizeRelPath(path.isAbsolute(file) ? path.relative(resolvedRoot, file) : file)),
      );
      candidateFiles = diff.changedFiles.filter((file) => explicitSet.has(file));
    } else {
      candidateFiles = diff.changedFiles;
    }
  } else if (files.length > 0) {
    mode = 'files';
    candidateFiles = [
      ...new Set(
        files.map((file) => normalizeRelPath(path.isAbsolute(file) ? path.relative(resolvedRoot, file) : file)),
      ),
    ].sort();
  } else {
    // Default to --changed when invoked without arguments so local runs stay fast and diff-scoped.
    mode = 'diff(HEAD)';
    const diff = collectGitDiffScope(resolvedRoot, { includeUntracked: true });
    changedLinesByFile = diff.changedLinesByFile;
    candidateFiles = diff.changedFiles;
  }

  const existingFiles = candidateFiles.filter((rel) => existsSync(path.join(resolvedRoot, rel)));
  const eslintFiles = existingFiles.filter(matchers.isEslintUiTarget);
  const stylelintFiles = existingFiles.filter(matchers.isStylelintUiTarget);

  const findings = [];
  let skippedLegacyCount = 0;

  if (eslintFiles.length > 0) {
    let eslintOptsBase;
    if (eslintConfig) {
      eslintOptsBase = { overrideConfigFile: true, overrideConfig: eslintConfig };
    } else if (eslintConfigFile) {
      eslintOptsBase = {
        overrideConfigFile: path.isAbsolute(eslintConfigFile)
          ? eslintConfigFile
          : path.resolve(resolvedRoot, eslintConfigFile),
      };
    } else if (hasHostEslintConfig(resolvedRoot)) {
      eslintOptsBase = {};
    } else {
      // Zero-config fallback: auto-wire `createEslintConfig` so external hosts only need `open-design-ui` + `open-design-ui-lint`.
      const extGlobs = (eslintExtensions ?? DEFAULT_ESLINT_EXTENSIONS).map((ext) => `**/*.${ext.replace(/^\./, '')}`);
      eslintOptsBase = {
        overrideConfigFile: true,
        overrideConfig: createEslintConfig({
          rootDir: resolvedRoot,
          files: extGlobs,
          tokensFile,
          registryFile,
          extraTokenFiles,
          domainsDir,
          disallowedControlImports,
          ignoreNativeControlPaths,
          libraryPaths,
          allowedLibraryEntries,
          packageName,
          tailwindcss,
          tailwindEntryPoint,
        }),
      };
    }

    const results = [];
    if (fix && changedLinesByFile) {
      // Scope ESLint autofixes strictly to changed lines so diff-only `--fix` never mutates untouched legacy code.
      for (const file of eslintFiles) {
        const changedLines = changedLinesByFile.get(file);
        const scopedEslint = new ESLint({
          cwd: resolvedRoot,
          fix: (msg) => isDiagnosticInDiff(changedLines, msg.line, msg.endLine),
          ...eslintOptsBase,
        });
        const fileResults = await scopedEslint.lintFiles([path.join(resolvedRoot, file)]);
        await ESLint.outputFixes(fileResults);
        results.push(...fileResults);
      }
    } else {
      const eslint = new ESLint({
        cwd: resolvedRoot,
        fix,
        ...eslintOptsBase,
      });
      const absPaths = eslintFiles.map((file) => path.join(resolvedRoot, file));
      const batchResults = await eslint.lintFiles(absPaths);
      if (fix) await ESLint.outputFixes(batchResults);
      results.push(...batchResults);
    }

    for (const result of results) {
      const rel = normalizeRelPath(path.relative(resolvedRoot, result.filePath));
      const changedLines = changedLinesByFile ? changedLinesByFile.get(rel) : 'all';
      for (const msg of result.messages) {
        if (!msg.ruleId && !msg.fatal) continue;
        const line = msg.line ?? 1;
        const endLine = msg.endLine ?? line;
        // Always surface fatal parse errors so broken files cannot silently skip linting.
        if (!msg.fatal && changedLinesByFile && !isDiagnosticInDiff(changedLines, line, endLine)) {
          skippedLegacyCount++;
          continue;
        }
        findings.push({
          file: rel,
          line,
          column: msg.column ?? 1,
          endLine,
          severity: msg.fatal || msg.severity === 2 ? 'error' : 'warning',
          rule: msg.ruleId ?? 'parse-error',
          engine: 'eslint',
          message: msg.message,
        });
      }
    }
  }

  if (stylelintFiles.length > 0) {
    let stylelintConfigOpts;
    if (stylelintConfig) {
      stylelintConfigOpts = { config: stylelintConfig };
    } else if (stylelintConfigFile) {
      stylelintConfigOpts = {
        configFile: path.isAbsolute(stylelintConfigFile)
          ? stylelintConfigFile
          : path.resolve(resolvedRoot, stylelintConfigFile),
      };
    } else if (hasHostStylelintConfig(resolvedRoot)) {
      stylelintConfigOpts = {};
    } else {
      stylelintConfigOpts = {
        config: createStylelintConfig({
          rootDir: resolvedRoot,
          ignoredCssFiles,
          tokensFile,
          registryFile,
          extraTokenFiles,
          domainsDir,
          tokenDefinitionFiles,
          allowTokenOverrides,
          allowedColorMixPercents,
          ...(declarationStrictValue !== undefined ? { declarationStrictValue } : {}),
        }),
      };
    }

    const absPaths = stylelintFiles.map((file) => path.join(resolvedRoot, file));
    const { results } = await stylelint.lint({
      cwd: resolvedRoot,
      files: absPaths,
      allowEmptyInput: true,
      ...stylelintConfigOpts,
    });

    for (const result of results) {
      if (!result.source) continue;
      const rel = normalizeRelPath(path.relative(resolvedRoot, result.source));
      const changedLines = changedLinesByFile ? changedLinesByFile.get(rel) : 'all';
      const initialFindingsCount = findings.length;

      for (const parseError of result.parseErrors ?? []) {
        const line = parseError.line ?? 1;
        const endLine = parseError.endLine ?? line;
        findings.push({
          file: rel,
          line,
          column: parseError.column ?? 1,
          endLine,
          severity: 'error',
          rule: 'CssSyntaxError',
          engine: 'stylelint',
          message: parseError.text ?? parseError.reason ?? parseError.message ?? 'CSS parse error',
        });
      }

      for (const optionWarning of result.invalidOptionWarnings ?? []) {
        findings.push({
          file: rel,
          line: 1,
          column: 1,
          endLine: 1,
          severity: 'error',
          rule: 'stylelint-config-error',
          engine: 'stylelint',
          message: optionWarning.text ?? 'Invalid Stylelint configuration option',
        });
      }

      for (const warning of result.warnings ?? []) {
        const line = warning.line ?? 1;
        const endLine = warning.endLine ?? line;
        const isSyntaxError = warning.rule === 'CssSyntaxError';
        if (!isSyntaxError && changedLinesByFile && !isDiagnosticInDiff(changedLines, line, endLine)) {
          skippedLegacyCount++;
          continue;
        }
        findings.push({
          file: rel,
          line,
          column: warning.column ?? 1,
          endLine,
          severity: isSyntaxError || warning.severity !== 'warning' ? 'error' : 'warning',
          rule: warning.rule,
          engine: 'stylelint',
          message: cleanStylelintText(warning.text, warning.rule),
        });
      }

      const hasFileError = findings.slice(initialFindingsCount).some((f) => f.severity === 'error');
      const hadErrorWarnings = (result.warnings ?? []).some((w) => w.severity !== 'warning');
      if (result.errored && !hasFileError && !hadErrorWarnings) {
        findings.push({
          file: rel,
          line: 1,
          column: 1,
          endLine: 1,
          severity: 'error',
          rule: 'CssSyntaxError',
          engine: 'stylelint',
          message: 'Stylelint failed to parse or lint this stylesheet cleanly.',
        });
      }
    }
  }

  // Block newly added/modified eslint-disable / stylelint-disable comments so agents cannot silently bypass UI lint.
  for (const { files: targetFiles, kind, engine } of [
    { files: eslintFiles, kind: 'js', engine: 'eslint' },
    { files: stylelintFiles, kind: 'css', engine: 'stylelint' },
  ]) {
    for (const rel of targetFiles) {
      const changedLines = changedLinesByFile ? changedLinesByFile.get(rel) : 'all';
      const source = readFileSync(path.join(resolvedRoot, rel), 'utf8');
      for (const hit of scanLintDisableDirectives(source, kind, rel)) {
        if (changedLinesByFile && !isDiagnosticInDiff(changedLines, hit.line, hit.endLine)) {
          skippedLegacyCount++;
          continue;
        }
        findings.push({
          file: rel,
          line: hit.line,
          column: hit.column,
          endLine: hit.endLine,
          severity: 'error',
          rule: 'odui/no-lint-disable',
          engine,
          message: `Lint suppression or inline rule-override directive "${hit.directive}" is not allowed in new UI code. Fix the underlying token or component issue instead of disabling or downgrading the rule.`,
        });
      }
    }
  }

  findings.sort((a, b) =>
    a.file.localeCompare(b.file) || a.line - b.line || a.column - b.column || a.rule.localeCompare(b.rule));

  const errors = findings.filter((item) => item.severity === 'error');
  const warnings = findings.filter((item) => item.severity === 'warning');

  return {
    ok: errors.length === 0,
    mode,
    checkedFiles: {
      eslint: eslintFiles,
      stylelint: stylelintFiles,
      total: eslintFiles.length + stylelintFiles.length,
    },
    errorCount: errors.length,
    warningCount: warnings.length,
    skippedLegacyCount,
    findings,
  };
}

export function formatTextReport(report, { githubAnnotations = false, commandHint = 'npx odui-lint --changed' } = {}) {
  const lines = [];

  if (report.checkedFiles.total === 0) {
    lines.push(`UI lint passed (${report.mode}): no UI files changed.`);
    return lines.join('\n');
  }

  for (const item of report.findings) {
    lines.push(`${item.file}:${item.line}:${item.column} [${item.rule}] (${item.severity})`);
    lines.push(`  ${item.message}`);
    if (githubAnnotations) {
      const level = item.severity === 'error' ? 'error' : 'warning';
      lines.push(`::${level} file=${escapeAnnotationProperty(item.file)},line=${item.line},col=${item.column},title=${escapeAnnotationProperty(item.rule)}::${escapeAnnotationData(item.message)}`);
    }
  }

  if (report.findings.length > 0) lines.push('');

  const legacyNote = report.skippedLegacyCount > 0
    ? ` (${report.skippedLegacyCount} legacy findings outside diff skipped)`
    : '';
  const status = report.ok ? 'UI lint passed' : 'UI lint failed';
  lines.push(
    `${status} (${report.mode}): ${report.errorCount} error(s), ${report.warningCount} warning(s) across ${report.checkedFiles.total} UI file(s)${legacyNote}.`,
  );
  if (!report.ok) {
    lines.push(`Fix the reported lines and re-run: ${commandHint}`);
  }
  return lines.join('\n');
}

export function formatMarkdownReport(report, { commandHint = 'npx odui-lint --changed' } = {}) {
  const lines = [
    '# UI lint report',
    '',
    `- Mode: \`${report.mode}\``,
    `- Checked UI files: ${report.checkedFiles.total} (${report.checkedFiles.eslint.length} JS/TS, ${report.checkedFiles.stylelint.length} CSS)`,
    `- New errors: **${report.errorCount}**`,
    `- New warnings: **${report.warningCount}**`,
    `- Legacy findings outside diff skipped: ${report.skippedLegacyCount}`,
    '',
  ];

  if (report.findings.length === 0) {
    lines.push('No new UI style or component violations found.');
    return lines.join('\n');
  }

  lines.push('## Findings', '');
  const limit = 50;
  for (const item of report.findings.slice(0, limit)) {
    lines.push(`- \`${item.file}:${item.line}\` **\`${item.rule}\`** — ${item.message}`);
  }
  if (report.findings.length > limit) {
    lines.push(`- ...and ${report.findings.length - limit} more findings in \`report.json\`.`);
  }
  lines.push('', `Run \`${commandHint}\` locally to verify fixes.`);
  return lines.join('\n');
}

const HELP_TEXT = `Usage: odui-lint [options] [files...]

Diff-only ESLint + Stylelint runner backed by open-design-ui tokens and registry.

Options:
  --changed                   Lint working tree changes vs HEAD (default when no mode/files given)
  --base <ref>                Compare against git ref (merge-base when --head omitted)
  --head <ref>                End git ref for CI range diff (requires --base)
  --all                       Lint all matching UI files under include directories
  --fix                       Autofix ESLint issues (strictly scoped to changed lines in diff mode)
  --format <text|json|markdown>  Output format (default: text)
  --out <dir>                 Write report.json and report.md into <dir>
  --github-annotations        Emit GitHub Actions ::error / ::warning annotations
  --config <path>             Path to odui-lint.config.{mjs,js,json}
  --eslint-config <path>      Explicit ESLint config file path
  --stylelint-config <path>   Explicit Stylelint config file path
  --root <dir>                Project root directory (default: cwd)
  --include <dir>             UI source directory to include (repeatable, default: src)
  -h, --help                  Show this help message
`;

export async function runCli(argv = process.argv.slice(2)) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      changed: { type: 'boolean' },
      base: { type: 'string' },
      head: { type: 'string' },
      all: { type: 'boolean' },
      fix: { type: 'boolean' },
      format: { type: 'string', default: 'text' },
      out: { type: 'string' },
      'github-annotations': { type: 'boolean', default: process.env.GITHUB_ACTIONS === 'true' },
      config: { type: 'string' },
      'eslint-config': { type: 'string' },
      'stylelint-config': { type: 'string' },
      root: { type: 'string' },
      include: { type: 'string', multiple: true },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help) {
    console.log(HELP_TEXT.trimEnd());
    return null;
  }

  const report = await runUiLint({
    rootDir: values.root ?? process.cwd(),
    ...(positionals.length > 0 ? { files: positionals } : {}),
    ...(values.changed !== undefined ? { changed: values.changed } : {}),
    ...(values.base !== undefined ? { base: values.base } : {}),
    ...(values.head !== undefined ? { head: values.head } : {}),
    ...(values.all !== undefined ? { all: values.all } : {}),
    ...(values.fix !== undefined ? { fix: values.fix } : {}),
    ...(values.config ? { configFile: values.config } : {}),
    ...(values['eslint-config'] ? { eslintConfigFile: values['eslint-config'] } : {}),
    ...(values['stylelint-config'] ? { stylelintConfigFile: values['stylelint-config'] } : {}),
    ...(values.include?.length ? { include: values.include } : {}),
  });

  if (values.out) {
    mkdirSync(values.out, { recursive: true });
    writeFileSync(path.join(values.out, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
    writeFileSync(path.join(values.out, 'report.md'), `${formatMarkdownReport(report)}\n`);
  }

  if (values.format === 'json') {
    console.log(JSON.stringify(report, null, 2));
  } else if (values.format === 'markdown') {
    console.log(formatMarkdownReport(report));
  } else {
    console.log(formatTextReport(report, { githubAnnotations: values['github-annotations'] }));
  }

  if (!report.ok) process.exitCode = 1;
  return report;
}
