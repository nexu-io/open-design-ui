import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { ESLint } from 'eslint';
import stylelint from 'stylelint';
import { createEslintConfig, oduiEslintPlugin } from '../src/eslint.mjs';
import { createStylelintConfig } from '../src/stylelint.mjs';
import { clearTokenCatalogCache, loadTokenCatalog, matchScopeGlob } from '../src/token-catalog.mjs';
import { collectGitDiffScope, isDiagnosticInDiff, parseUnifiedDiff } from '../src/git-diff.mjs';
import {
  createTargetMatchers,
  formatMarkdownReport,
  formatTextReport,
  runCli,
  runUiLint,
  scanLintDisableDirectives,
} from '../src/cli.mjs';

function createTempProject(t) {
  const dir = mkdtempSync(path.join(tmpdir(), 'odui-lint-test-'));
  t.after(() => {
    clearTokenCatalogCache();
    rmSync(dir, { recursive: true, force: true });
  });
  writeFileSync(
    path.join(dir, 'package.json'),
    JSON.stringify({ name: 'temp-host', private: true, type: 'module' }, null, 2),
  );
  return dir;
}

function initGit(dir, branch = 'main') {
  const git = (args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' });
  git(['init', '-q', '-b', branch]);
  git(['config', 'user.email', 'test@example.com']);
  git(['config', 'user.name', 'Test']);
  return git;
}

test('loadTokenCatalog reads open-design-ui/tokens.json & registry.json primitives dynamically with 8/12/16/20px radius scale', () => {
  clearTokenCatalogCache();
  const catalog = loadTokenCatalog();
  const rawTokens = JSON.parse(readFileSync(catalog.tokensPath, 'utf8'));
  const expectedPrimitives = new Set([
    ...Object.keys(rawTokens.primitives.shared),
    ...Object.keys(rawTokens.primitives.themes.light),
    ...Object.keys(rawTokens.primitives.themes.dark),
  ]);

  assert.ok(expectedPrimitives.size > 0);
  assert.equal(catalog.primitiveTokens.size, expectedPrimitives.size);
  for (const prim of ['--N0', '--N11', '--B5', '--T0', '--T10', '--r1', '--r2', '--r3', '--r4', '--r5', '--full', '--Spacing', '--Spacing-11', '--Error', '--Link', '--Tags1']) {
    assert.ok(catalog.primitiveTokens.has(prim), `Missing primitive ${prim}`);
  }
  for (const role of ['shell', 'bg', 'card', 'raised']) {
    assert.ok(catalog.sharedOdTokens.has(`--od-${role}`));
    assert.ok(catalog.allCssTokens.has(`--design-${role}`));
    assert.ok(catalog.sharedMotionTokens.has(`--motion-${role}`));
  }
  for (const role of ['panel', 'text', 'floating-surface', 'dialog-scrim', 'radius-md', 'space-12']) {
    assert.ok(catalog.sharedOdTokens.has(`--od-${role}`), `Missing canonical token --od-${role}`);
    assert.ok(catalog.sharedMotionTokens.has(`--motion-${role}`), `Missing legacy motion alias --motion-${role}`);
  }

  // Verify updated Open Design radius scale (4 / 8 / 12 / 16 / 20 / 9999px)
  const radiusByPx = new Map(catalog.scales.radius.map((entry) => [entry.px, entry.token]));
  assert.equal(radiusByPx.get(4), '--od-radius-sm');
  assert.equal(radiusByPx.get(8), '--od-radius-md');
  assert.equal(radiusByPx.get(12), '--od-radius-lg');
  assert.equal(radiusByPx.get(16), '--od-radius-xl');
  assert.equal(radiusByPx.get(20), '--r5');

  const twRadiusByClass = new Map(catalog.scales.tailwindRadius.map((entry) => [entry.cls, entry.px]));
  assert.equal(twRadiusByClass.get('rounded-sm'), 4);
  assert.equal(twRadiusByClass.get('rounded-md'), 8);
  assert.equal(twRadiusByClass.get('rounded-lg'), 12);
  assert.equal(twRadiusByClass.get('rounded-xl'), 16);
  assert.equal(twRadiusByClass.get('rounded-2xl'), 20);

  // Verify enforced controls from open-design-ui/registry.json
  const enforcedNames = new Set(catalog.enforcedControls.map((c) => c.name));
  assert.ok(enforcedNames.has('button'));
  assert.ok(enforcedNames.has('slider'));
  assert.equal(enforcedNames.has('icon-button'), false);
});

test('parseUnifiedDiff tracks added/modified lines and ignores pure deletion hunks', () => {
  const diff = [
    'diff --git a/src/A.tsx b/src/A.tsx',
    '--- a/src/A.tsx',
    '+++ b/src/A.tsx',
    '@@ -4,2 +4,0 @@',
    '-old1',
    '-old2',
    '@@ -10 +8,3 @@',
    '+new8',
    '+new9',
    '+new10',
    '@@ -25 +26 @@',
    '+single26',
  ].join('\n');

  const parsed = parseUnifiedDiff(diff);
  const lines = parsed.get('src/A.tsx');
  assert.deepEqual([...lines].sort((a, b) => a - b), [8, 9, 10, 26]);
  assert.equal(isDiagnosticInDiff(lines, 7, 7), false);
  assert.equal(isDiagnosticInDiff(lines, 7, 8), true);
  assert.equal(isDiagnosticInDiff(lines, 26, 26), true);
  assert.equal(isDiagnosticInDiff('all', 999, 999), true);
});

test('createTargetMatchers defaults to src/ and supports custom include & ignoredCssFiles', () => {
  const defaults = createTargetMatchers();
  assert.equal(defaults.isEslintUiTarget('src/App.tsx'), true);
  assert.equal(defaults.isEslintUiTarget('src/App.test.tsx'), false);
  assert.equal(defaults.isEslintUiTarget('other/App.tsx'), false);
  assert.equal(defaults.isStylelintUiTarget('src/App.css'), true);
  assert.equal(defaults.isStylelintUiTarget('dist/App.css'), false);

  const custom = createTargetMatchers({
    eslintInclude: ['studio/src'],
    stylelintInclude: ['studio/src', 'web'],
    ignoredCssFiles: ['studio/src/styles/theme.css'],
  });
  assert.equal(custom.isEslintUiTarget('studio/src/App.tsx'), true);
  assert.equal(custom.isEslintUiTarget('web/App.tsx'), false);
  assert.equal(custom.isStylelintUiTarget('web/landing.css'), true);
  assert.equal(custom.isStylelintUiTarget('studio/src/styles/theme.css'), false);
});

test('ESLint preset catches UI drift with updated Open Design token hints and allows valid patterns', async (t) => {
  const dir = createTempProject(t);
  const eslint = new ESLint({
    cwd: dir,
    overrideConfigFile: true,
    overrideConfig: createEslintConfig({
      rootDir: dir,
      disallowedControlImports: ['src/components/legacy/Button'],
    }),
  });

  const [bad] = await eslint.lintText(
    `
import { Button } from '../components/legacy/Button';
import { Slider } from 'open-design-ui/dist/slider.js';
export function Bad({ pct }: { pct: number }) {
  return (
    <div
      className="p-[13px] text-[13px] rounded-[14px] rounded-[20px] bg-[#123456] p-2 p-4 flex flex"
      style={{ padding: 13, color: '#fff', width: \`\${pct}%\` }}
    >
      <button onClick={() => {}}>Legacy</button>
      <input type="range" />
      <input type="file" />
      <svg><path fill="#ff0000" /></svg>
    </div>
  );
}
`,
    { filePath: path.join(dir, 'src/features/BadDemo.tsx') },
  );

  const rules = new Set(bad.messages.map((m) => m.ruleId));
  assert.ok(rules.has('odui/component-import-boundary'));
  assert.ok(rules.has('odui/no-raw-color'));
  assert.ok(rules.has('odui/no-arbitrary-tw'));
  assert.ok(rules.has('odui/no-static-inline-style'));
  assert.ok(rules.has('odui/no-native-control'));
  assert.ok(rules.has('better-tailwindcss/no-conflicting-classes'));
  assert.ok(rules.has('better-tailwindcss/no-duplicate-classes'));

  // Both legacy disallowed control import AND deep internal package import must be caught.
  assert.equal(bad.messages.filter((m) => m.ruleId === 'odui/component-import-boundary').length, 2);

  // Dynamic inline width, <input type="file">, and <svg> artwork should not trigger errors.
  assert.equal(bad.messages.some((m) => m.message.includes('width')), false);
  assert.equal(bad.messages.some((m) => m.message.includes('file')), false);
  assert.equal(bad.messages.some((m) => m.message.includes('#ff0000')), false);

  // Zero hardcoded opengame paths in diagnostics.
  assert.equal(bad.messages.some((m) => m.message.includes('packages/design-system')), false);

  // Actionable token hints reflect the 8/12/16/20px Open Design scale.
  assert.ok(bad.messages.some((m) => m.ruleId === 'odui/no-arbitrary-tw' && m.message.includes('p-3 (12px)')));
  assert.ok(bad.messages.some((m) => m.ruleId === 'odui/no-arbitrary-tw' && m.message.includes('rounded-lg (12px) or rounded-xl (16px)')));
  assert.ok(bad.messages.some((m) => m.ruleId === 'odui/no-arbitrary-tw' && m.message.includes('rounded-2xl (20px)')));
  assert.ok(bad.messages.some((m) => m.ruleId === 'odui/no-native-control' && m.message.includes('open-design-ui/button')));

  const [good] = await eslint.lintText(
    `
import { Button } from 'open-design-ui/button';
export function Good({ width }: { width: number }) {
  return (
    <div
      className="flex gap-2 p-3 text-xs rounded-lg bg-surface text-text-body grid-cols-[1fr_auto] h-(--od-control)"
      style={{ width: \`\${width}px\`, padding: 0 }}
    >
      <Button type="button" variant="primary" onClick={() => {}}>Save</Button>
    </div>
  );
}
`,
    { filePath: path.join(dir, 'src/features/GoodDemo.tsx') },
  );
  assert.deepEqual(good.messages, []);
});

test('Stylelint preset enforces tokens, primitives, !important, updated lengths, and canonical color-mix without duplicates', async (t) => {
  const dir = createTempProject(t);
  const config = createStylelintConfig({ rootDir: dir });

  const res = await stylelint.lint({
    cwd: dir,
    config,
    codeFilename: path.join(dir, 'src/features/StyleDemo.css'),
    code: `
.bad {
  color: #123456;
  background-color: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 13px 0;
  border-radius: 8px;
  font-size: 13px;
  background: color-mix(in srgb, var(--od-accent) 17%, transparent);
  color: var(--od-nonexistent);
  display: block !important;
  --od-panel: #fff;
  color: var(--N99);
  --N0: #000;
  color: var(--motion-nonexistent);
  color: var(--design-nonexistent);
  --motion-panel: #fff;
}
.good {
  color: var(--od-text);
  background: color-mix(in srgb, var(--od-text) 10%, transparent);
  padding: var(--od-space-12) 0;
  border-radius: var(--od-radius-md);
  font-size: var(--od-text-md);
  border: 1px solid var(--od-border);
  background-color: var(--N1);
  border-top-left-radius: var(--r5);
  font-size: var(--T2);
  margin-top: var(--Spacing-4);
  background: var(--od-floating-surface);
  color: var(--motion-text);
  background: var(--design-card);
}
`,
  });

  const warnings = res.results[0].warnings;
  const byLine = new Map();
  for (const w of warnings) {
    byLine.set(w.line, [...(byLine.get(w.line) ?? []), w]);
    assert.equal(w.text.includes('packages/design-system'), false, `Unexpected legacy path in: ${w.text}`);
  }

  // Zero duplicate color errors on lines 3-5.
  assert.equal(byLine.get(3)?.length, 1);
  assert.equal(byLine.get(3)?.[0].rule, 'scale-unlimited/declaration-strict-value');
  assert.equal(byLine.get(4)?.length, 1);
  assert.equal(byLine.get(4)?.[0].rule, 'odui/no-raw-color');
  assert.equal(byLine.get(5)?.length, 1);
  assert.equal(byLine.get(5)?.[0].rule, 'odui/no-raw-color');
  assert.ok(byLine.get(6)?.some((w) => w.rule === 'odui/no-raw-length' && w.text.includes('var(--od-space-12)')));
  assert.ok(byLine.get(7)?.some((w) => w.rule === 'odui/no-raw-length' && w.text.includes('var(--od-radius-md) (8px)')));
  assert.ok(byLine.get(8)?.some((w) => w.rule === 'odui/no-raw-length' && w.text.includes('var(--od-text-md) (13px)')));
  assert.ok(byLine.get(9)?.some((w) => w.rule === 'odui/no-arbitrary-color-mix' && w.text.includes('17%')));
  assert.ok(byLine.get(10)?.some((w) => w.rule === 'odui/valid-design-token' && w.text.includes('--od-nonexistent')));
  assert.ok(byLine.get(11)?.some((w) => w.rule === 'declaration-no-important'));
  assert.ok(byLine.get(12)?.some((w) => w.rule === 'odui/valid-design-token' && w.text.includes('--od-panel')));
  assert.ok(byLine.get(13)?.some((w) => w.rule === 'odui/valid-design-token' && w.text.includes('--N99')));
  assert.ok(byLine.get(14)?.some((w) => w.rule === 'odui/valid-design-token' && w.text.includes('--N0')));
  assert.ok(byLine.get(15)?.some((w) => w.rule === 'odui/valid-design-token' && w.text.includes('--motion-nonexistent')));
  assert.ok(byLine.get(16)?.some((w) => w.rule === 'odui/valid-design-token' && w.text.includes('--design-nonexistent')));
  assert.ok(byLine.get(17)?.some((w) => w.rule === 'odui/valid-design-token' && w.text.includes('--motion-panel')));

  // Lines 19-33 (.good using canonical --od-* tokens, primitives, transitional --motion-*/--design-* aliases, and 10% color-mix) produce 0 warnings.
  for (let line = 19; line <= 33; line++) {
    assert.equal(byLine.has(line), false, `Unexpected warning on valid CSS line ${line}: ${JSON.stringify(byLine.get(line))}`);
  }
});

test('newly added primitives in tokensFile are dynamically accepted by loadTokenCatalog and Stylelint', async (t) => {
  const dir = createTempProject(t);
  const baseCatalog = loadTokenCatalog();
  const extendedTokens = JSON.parse(readFileSync(baseCatalog.tokensPath, 'utf8'));
  extendedTokens.primitives.shared.B999 = '#072108';
  extendedTokens.primitives.themes.light.Tags999 = '#FF4D94';
  extendedTokens.primitives.themes.dark.Tags999 = 'rgb(255 77 148 / 0.65)';

  const customTokensPath = path.join(dir, 'tokens.extended.json');
  writeFileSync(customTokensPath, JSON.stringify(extendedTokens, null, 2));

  clearTokenCatalogCache();
  const extendedCatalog = loadTokenCatalog({ rootDir: dir, tokensFile: customTokensPath });
  assert.equal(extendedCatalog.primitiveTokens.size, baseCatalog.primitiveTokens.size + 2);
  assert.ok(extendedCatalog.primitiveTokens.has('--B999'));
  assert.ok(extendedCatalog.primitiveTokens.has('--Tags999'));

  const stylelintConfig = createStylelintConfig({ rootDir: dir, tokensFile: customTokensPath });
  const res = await stylelint.lint({
    cwd: dir,
    config: stylelintConfig,
    codeFilename: path.join(dir, 'src/features/ExtendedTokens.css'),
    code: `.badge {\n  color: var(--B999);\n  background: var(--Tags999);\n}\n`,
  });
  assert.deepEqual(res.results[0].warnings, []);
});

test('custom registryFile, extraTokenFiles, and domainsDir overlays work dynamically', async (t) => {
  const dir = createTempProject(t);
  const registryPath = path.join(dir, 'custom-registry.json');
  writeFileSync(
    registryPath,
    JSON.stringify({
      name: 'open-design-ui',
      items: [
        {
          name: 'select',
          export: 'Select',
          import: 'open-design-ui/select',
          example: '<Select value={v} onChange={setV} />',
          source: 'src/select.tsx',
          adoption: { mode: 'enforced' },
        },
      ],
    }),
  );

  const extraCssPath = path.join(dir, 'src/styles/app-tokens.css');
  mkdirSync(path.dirname(extraCssPath), { recursive: true });
  writeFileSync(extraCssPath, ':root {\n  --od-app-hero-bg: #101010;\n  --motion-app-hero-bg: #101010;\n  --app-sidebar-w: 240px;\n}\n');

  const domainsDir = path.join(dir, 'src/styles/domains');
  mkdirSync(domainsDir, { recursive: true });
  writeFileSync(
    path.join(domainsDir, 'arcade.json'),
    JSON.stringify({
      domain: 'arcade',
      prefix: '--domain-arcade-',
      scopes: ['src/campaigns/arcade/*'],
      tokens: { neon: '#7353ff' },
    }),
  );

  clearTokenCatalogCache();

  const styleCfg = createStylelintConfig({
    rootDir: dir,
    registryFile: registryPath,
    extraTokenFiles: ['src/styles/app-tokens.css'],
    domainsDir: 'src/styles/domains',
  });

  // Extra private token + in-scope domain token are allowed.
  const inScope = await stylelint.lint({
    cwd: dir,
    config: styleCfg,
    codeFilename: path.join(dir, 'src/campaigns/arcade/Hero.css'),
    code: '.hero {\n  color: var(--domain-arcade-neon);\n  background: var(--od-app-hero-bg);\n  border-color: var(--motion-app-hero-bg);\n}\n',
  });
  assert.deepEqual(inScope.results[0].warnings, []);

  // Out-of-scope domain token AND attempting to override an extra token are rejected.
  const outOfScope = await stylelint.lint({
    cwd: dir,
    config: styleCfg,
    codeFilename: path.join(dir, 'src/features/Settings.css'),
    code: '.settings {\n  color: var(--domain-arcade-neon);\n  --app-sidebar-w: 300px;\n}\n',
  });
  assert.equal(outOfScope.results[0].warnings.length, 2);
  assert.match(outOfScope.results[0].warnings[0].text, /cannot be used/);
  assert.match(outOfScope.results[0].warnings[1].text, /--app-sidebar-w/);

  // ESLint automatically enforces <select> from registryFile and checks out-of-scope domain tokens.
  const eslint = new ESLint({
    cwd: dir,
    overrideConfigFile: true,
    overrideConfig: createEslintConfig({
      rootDir: dir,
      registryFile: registryPath,
      domainsDir: 'src/styles/domains',
      tailwindcss: false,
    }),
  });

  const [res] = await eslint.lintText(
    `export const View = () => <div className="bg-[var(--domain-arcade-neon)]"><select /></div>;\n`,
    { filePath: path.join(dir, 'src/features/Other.tsx') },
  );
  assert.ok(res.messages.some((m) => m.ruleId === 'odui/no-native-control' && m.message.includes('open-design-ui/select')));
  assert.ok(res.messages.some((m) => m.ruleId === 'odui/no-arbitrary-tw' && m.message.includes('cannot be used')));
});

test('runUiLint zero-config enforces new lines only and ignores legacy debt outside the diff', async (t) => {
  const dir = createTempProject(t);
  mkdirSync(path.join(dir, 'src/features'), { recursive: true });
  const cssFile = path.join(dir, 'src/features/Legacy.css');
  writeFileSync(
    cssFile,
    [
      '.legacy-one {',
      '  color: #111111;',
      '  padding: 13px;',
      '}',
      '',
      '.legacy-two {',
      '  margin: 7px;',
      '}',
      '',
    ].join('\n'),
  );

  const git = initGit(dir);
  git(['add', '.']);
  git(['commit', '-q', '-m', 'Initial legacy baseline']);

  // Append a new clean rule — untouched legacy lines must be skipped (zero-config, no eslint/stylelint config files).
  writeFileSync(
    cssFile,
    [
      '.legacy-one {',
      '  color: #111111;',
      '  padding: 13px;',
      '}',
      '',
      '.legacy-two {',
      '  margin: 7px;',
      '}',
      '',
      '.new-clean {',
      '  padding: var(--od-space-12);',
      '}',
      '',
    ].join('\n'),
  );

  const cleanReport = await runUiLint({ rootDir: dir, changed: true });
  assert.equal(cleanReport.ok, true);
  assert.equal(cleanReport.errorCount, 0);
  assert.equal(cleanReport.skippedLegacyCount, 3);

  // Now introduce one new violation on a changed line — only that line must fail.
  writeFileSync(
    cssFile,
    [
      '.legacy-one {',
      '  color: #111111;',
      '  padding: 13px;',
      '}',
      '',
      '.legacy-two {',
      '  margin: 7px;',
      '}',
      '',
      '.new-dirty {',
      '  padding: 15px !important;',
      '}',
      '',
    ].join('\n'),
  );

  const dirtyReport = await runUiLint({ rootDir: dir, changed: true });
  assert.equal(dirtyReport.ok, false);
  assert.equal(dirtyReport.errorCount, 2);
  assert.equal(dirtyReport.skippedLegacyCount, 3);
  assert.ok(dirtyReport.findings.every((f) => f.line === 11));
  assert.match(formatTextReport(dirtyReport, { githubAnnotations: true }), /::error file=src\/features\/Legacy\.css,line=11/);
  assert.match(formatMarkdownReport(dirtyReport), /Legacy findings outside diff skipped: 3/);
});

test('regression: nested color-mix stays linear-time and catches depth-2 off-scale opacity + hex/named colors in CSS functions and shorthands', async (t) => {
  const dir = createTempProject(t);
  const start = performance.now();
  const res = await stylelint.lint({
    cwd: dir,
    config: createStylelintConfig({ rootDir: dir }),
    codeFilename: path.join(dir, 'src/features/NestedColorMix.css'),
    code: `
.nested-mix {
  background: color-mix(in srgb, var(--creation-very-long-local-token-name, var(--od-accent)) 13%, var(--od-bg));
  color: light-dark(#202124, #eeeef2);
  background-color: color-mix(in srgb, #123456 10%, transparent);
  color: var(--od-text, red);
  background: white;
  border: 1px solid red;
}
`,
  });
  const elapsedMs = performance.now() - start;
  assert.ok(elapsedMs < 2000, `Expected linear-time Stylelint check, took ${elapsedMs}ms`);

  const byLine = new Map();
  for (const w of res.results[0].warnings) {
    byLine.set(w.line, [...(byLine.get(w.line) ?? []), w]);
  }
  assert.ok(byLine.get(3)?.some((w) => w.rule === 'odui/no-arbitrary-color-mix' && w.text.includes('13%')));
  assert.ok(byLine.get(4)?.some((w) => w.rule === 'odui/no-raw-color'));
  assert.ok(byLine.get(5)?.some((w) => w.rule === 'odui/no-raw-color'));
  assert.ok(byLine.get(6)?.some((w) => w.rule === 'odui/no-raw-color'));
  assert.ok(byLine.get(7)?.some((w) => w.rule === 'odui/no-raw-color'));
  assert.ok(byLine.get(8)?.some((w) => w.rule === 'odui/no-raw-color'));
});

test('regression: Tailwind v4 modifiers/hints, standalone nested cn(), 0px inline combo, and multi-line legacy button edits', async (t) => {
  const dir = createTempProject(t);
  const eslint = new ESLint({
    cwd: dir,
    overrideConfigFile: true,
    overrideConfig: createEslintConfig({ rootDir: dir }),
  });
  const [tw] = await eslint.lintText(
    `
const helper = cn('bg-[#123456]/50 text-[length:13px] text-[color:#ff0000] p-[13px]! text-[13px]/5 bg-(--domain-nope-x)/50', cn('m-[13px]'));
export const Demo = () => (
  <div className={helper} style={{ padding: '0px var(--od-space-12)' }} />
);
`,
    { filePath: path.join(dir, 'src/features/TwV4Edge.tsx') },
  );

  assert.ok(tw.messages.some((m) => m.ruleId === 'odui/no-raw-color' && m.message.includes('bg-[#123456]/50')));
  assert.ok(tw.messages.some((m) => m.ruleId === 'odui/no-raw-color' && m.message.includes('text-[color:#ff0000]')));
  assert.ok(tw.messages.some((m) => m.ruleId === 'odui/no-arbitrary-tw' && m.message.includes('text-[length:13px]')));
  assert.ok(tw.messages.some((m) => m.ruleId === 'odui/no-arbitrary-tw' && m.message.includes('p-[13px]!')));
  assert.ok(tw.messages.some((m) => m.ruleId === 'odui/no-arbitrary-tw' && m.message.includes('text-[13px]/5')));
  assert.ok(tw.messages.some((m) => m.ruleId === 'odui/no-arbitrary-tw' && m.message.includes('--domain-nope-x')));
  assert.equal(tw.messages.filter((m) => m.message.includes('m-[13px]')).length, 1);
  assert.equal(tw.messages.some((m) => m.ruleId === 'odui/no-static-inline-style'), false);

  // Diff-only git tests: (a) editing onClick on a multi-line legacy <button> does not fail,
  // (b) merge-base prevents false positives when main advances, (c) diff.noprefix=true works,
  // (d) --fix only touches changed lines, (e) fatal parse errors never pass silently.
  mkdirSync(path.join(dir, 'src/features'), { recursive: true });
  const tsxFile = path.join(dir, 'src/features/LegacyBtn.tsx');
  writeFileSync(
    tsxFile,
    [
      'export function LegacyBtn({ onClick }: { onClick: () => void }) {',
      '  return (',
      '    <button',
      '      type="button"',
      '      className="flex flex"',
      '      onClick={onClick}',
      '    >',
      '      Click',
      '    </button>',
      '  );',
      '}',
      '',
    ].join('\n'),
  );

  const git = initGit(dir);
  git(['config', 'diff.noprefix', 'true']);
  git(['add', '.']);
  git(['commit', '-q', '-m', 'Initial commit']);

  git(['checkout', '-q', '-b', 'feature']);
  git(['checkout', '-q', 'main']);
  writeFileSync(path.join(dir, 'src/features/UpstreamOnly.css'), '.up { color: #ff0000; }\n');
  git(['add', '.']);
  git(['commit', '-q', '-m', 'Advance main']);
  git(['checkout', '-q', 'feature']);

  writeFileSync(
    tsxFile,
    [
      'export function LegacyBtn({ onClick }: { onClick: () => void }) {',
      '  return (',
      '    <button',
      '      type="button"',
      '      className="flex flex"',
      '      onClick={() => onClick()}',
      '    >',
      '      Click',
      '    </button>',
      '  );',
      '}',
      '',
    ].join('\n'),
  );

  const attrEditReport = await runUiLint({ rootDir: dir, base: 'main' });
  assert.equal(attrEditReport.ok, true, `Unexpected findings: ${JSON.stringify(attrEditReport.findings)}`);
  assert.equal(attrEditReport.checkedFiles.stylelint.length, 0);

  // `--fix` in diff-only mode autofixes changed line (`gap-2 gap-2`) without touching legacy `flex flex`.
  writeFileSync(
    tsxFile,
    [
      'export function LegacyBtn({ onClick }: { onClick: () => void }) {',
      '  return (',
      '    <button',
      '      type="button"',
      '      className="flex flex"',
      '      onClick={() => onClick()}',
      '    >',
      '      <span className="gap-2 gap-2">Click</span>',
      '    </button>',
      '  );',
      '}',
      '',
    ].join('\n'),
  );
  await runUiLint({ rootDir: dir, changed: true, fix: true });
  const afterFix = readFileSync(tsxFile, 'utf8');
  assert.match(afterFix, /className="flex flex"/);
  assert.match(afterFix, /<span className="gap-2\s*">Click<\/span>/);

  // Fatal syntax error in modified TSX fails unconditionally.
  writeFileSync(tsxFile, 'export function Broken( { return <div />; }\n');
  const parseErrReport = await runUiLint({ rootDir: dir, changed: true });
  assert.equal(parseErrReport.ok, false);
  assert.ok(parseErrReport.findings.some((f) => f.rule === 'parse-error'));
});

test('odui/no-lint-disable blocks new eslint-disable and stylelint-disable directives without false positives', async (t) => {
  const jsHits = scanLintDisableDirectives(
    [
      'export function Demo() {',
      '  const msg = "eslint-disable-next-line should be ignored in strings";',
      '  return <p>Don\'t miss comments after apostrophes</p>;',
      '}',
      '/* eslint-disable */',
      '// eslint-disable-next-line odui/no-raw-color',
      '/* eslint odui/no-raw-color: "off" */',
      '/* eslint odui/no-raw-color: "warn" */',
      '/* eslint odui/no-raw-color: [1] */',
      '/* eslint better-tailwindcss/no-duplicate-classes: "error", odui/no-raw-color: "warn" */',
      '// eslint rule note: plain line comment should not trigger',
    ].join('\n'),
    'js',
  );
  assert.deepEqual(jsHits.map((h) => h.line), [5, 6, 7, 8, 9, 10]);

  const cssHits = scanLintDisableDirectives(
    [
      '.a { content: "stylelint-disable"; }',
      '/* stylelint-disable */',
      '/* stylelint-disable-next-line odui/no-raw-length */',
      '.b { padding: 10px; /* stylelint-disable-line */ }',
    ].join('\n'),
    'css',
  );
  assert.deepEqual(cssHits.map((h) => h.line), [2, 3, 4]);

  const dir = createTempProject(t);
  mkdirSync(path.join(dir, 'src/features'), { recursive: true });
  const tsxFile = path.join(dir, 'src/features/DisableTest.tsx');
  const cssFile = path.join(dir, 'src/features/DisableTest.css');

  writeFileSync(
    tsxFile,
    [
      'export function Legacy() {',
      '  // eslint-disable-next-line odui/no-raw-color',
      '  return <div style={{ color: "#111" }}>Don\'t touch</div>;',
      '}',
      '',
    ].join('\n'),
  );
  writeFileSync(
    cssFile,
    [
      '/* stylelint-disable-next-line odui/no-raw-length */',
      '.legacy { padding: 13px; }',
      '',
    ].join('\n'),
  );

  const git = initGit(dir);
  git(['add', '.']);
  git(['commit', '-q', '-m', 'Baseline with legacy disable']);

  writeFileSync(
    tsxFile,
    [
      'export function Legacy() {',
      '  // eslint-disable-next-line odui/no-raw-color',
      '  return <div style={{ color: "#111" }}>Don\'t touch</div>;',
      '}',
      'export function Sneaky() {',
      '  /* eslint-disable odui/no-raw-color */',
      '  return <div style={{ color: "#222" }} />;',
      '}',
      '',
    ].join('\n'),
  );
  writeFileSync(
    cssFile,
    [
      '/* stylelint-disable-next-line odui/no-raw-length */',
      '.legacy { padding: 13px; }',
      '/* stylelint-disable-next-line odui/no-raw-length */',
      '.sneaky { padding: 15px; }',
      '',
    ].join('\n'),
  );

  const report = await runUiLint({ rootDir: dir, changed: true });
  assert.equal(report.ok, false);
  const disableFindings = report.findings.filter((f) => f.rule === 'odui/no-lint-disable');
  assert.equal(disableFindings.length, 2);
  assert.deepEqual(
    disableFindings.map((f) => `${f.file}:${f.line}`),
    ['src/features/DisableTest.css:3', 'src/features/DisableTest.tsx:6'],
  );
  assert.equal(report.skippedLegacyCount, 2);
});

test('regression: named colors in inline shorthands/fallbacks and arbitrary sizing/border-width utilities are caught', async (t) => {
  const dir = createTempProject(t);
  const eslint = new ESLint({
    cwd: dir,
    overrideConfigFile: true,
    overrideConfig: createEslintConfig({ rootDir: dir }),
  });
  const [res] = await eslint.lintText(
    `
export function ReviewFixes() {
  return (
    <>
      <div
        className="bg-[var(--x,red)] w-[13px] h-[38px] min-w-[20px] max-w-[340px] min-h-[30px] max-h-[42px] size-[18px] border-[1.5px] outline-[2px] ring-[3px]"
        style={{ border: '1px solid white', outline: '1px solid red', color: 'var(--x, red)' }}
      />
      <section className="max-w-[min(420px,calc(100vw-48px))] max-h-[40vh]" />
    </>
  );
}
`,
    { filePath: path.join(dir, 'src/features/ReviewFixes.tsx') },
  );

  assert.ok(res.messages.some((m) => m.ruleId === 'odui/no-raw-color' && m.message.includes('bg-[var(--x,red)]')));
  assert.ok(res.messages.some((m) => m.ruleId === 'odui/no-raw-color' && m.message.includes('border: 1px solid white')));
  assert.ok(res.messages.some((m) => m.ruleId === 'odui/no-raw-color' && m.message.includes('outline: 1px solid red')));
  assert.ok(res.messages.some((m) => m.ruleId === 'odui/no-raw-color' && m.message.includes('color: var(--x, red)')));

  for (const token of ['w-[13px]', 'h-[38px]', 'min-w-[20px]', 'max-w-[340px]', 'min-h-[30px]', 'max-h-[42px]', 'size-[18px]', 'border-[1.5px]', 'outline-[2px]', 'ring-[3px]']) {
    assert.ok(
      res.messages.some((m) => m.ruleId === 'odui/no-arbitrary-tw' && m.message.includes(token)),
      `Expected odui/no-arbitrary-tw to report ${token}`,
    );
  }
  assert.ok(res.messages.some((m) => m.ruleId === 'odui/no-arbitrary-tw' && m.message.includes('h-9 (36px) or h-10 (40px)')));
  assert.ok(res.messages.some((m) => m.ruleId === 'odui/no-arbitrary-tw' && m.message.includes('max-w-85 (340px)')));

  assert.equal(res.messages.some((m) => m.message.includes('min(420px')), false);
  assert.equal(res.messages.some((m) => m.message.includes('40vh')), false);
});

test('regression: CSS syntax errors fail unconditionally, pure file renames skip legacy debt, and inline gradient/image colors are caught', async (t) => {
  const dir = createTempProject(t);
  const eslint = new ESLint({
    cwd: dir,
    overrideConfigFile: true,
    overrideConfig: createEslintConfig({ rootDir: dir, tailwindcss: false }),
  });
  const [grad] = await eslint.lintText(
    `
export function Gradients() {
  return (
    <>
      <div
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,.12), transparent)',
          borderImageSource: 'linear-gradient(#111, #222)',
          borderImage: 'linear-gradient(red, blue) 1',
          textDecoration: 'underline red',
        }}
      />
      <div style={{ backgroundImage: 'url(https://cdn.example.com/white-hero#abc)' }} />
    </>
  );
}
`,
    { filePath: path.join(dir, 'src/features/Gradients.tsx') },
  );
  assert.ok(grad.messages.some((m) => m.ruleId === 'odui/no-raw-color' && m.message.includes('backgroundImage')));
  assert.ok(grad.messages.some((m) => m.ruleId === 'odui/no-raw-color' && m.message.includes('borderImageSource')));
  assert.ok(grad.messages.some((m) => m.ruleId === 'odui/no-raw-color' && m.message.includes('borderImage:')));
  assert.ok(grad.messages.some((m) => m.ruleId === 'odui/no-raw-color' && m.message.includes('textDecoration')));
  assert.equal(grad.messages.some((m) => m.message.includes('cdn.example.com')), false);

  // Pure git mv of a legacy dirty CSS file reports 0 new errors.
  mkdirSync(path.join(dir, 'src/features'), { recursive: true });
  const oldCss = path.join(dir, 'src/features/OldLegacy.css');
  const movedCss = path.join(dir, 'src/features/MovedLegacy.css');
  const legacyContent = ['.legacy {', '  color: #111111;', '  padding: 13px;', '}', ''].join('\n');
  writeFileSync(oldCss, legacyContent);

  const git = initGit(dir);
  git(['add', '.']);
  git(['commit', '-q', '-m', 'Baseline legacy stylesheet']);

  git(['mv', 'src/features/OldLegacy.css', 'src/features/MovedLegacy.css']);
  const pureRenameReport = await runUiLint({ rootDir: dir, changed: true });
  assert.equal(pureRenameReport.ok, true, `Pure rename should not fail: ${JSON.stringify(pureRenameReport.findings)}`);
  assert.equal(pureRenameReport.checkedFiles.stylelint.length, 0);

  // Broken CSS syntax in modified stylesheet fails unconditionally.
  writeFileSync(movedCss, `${legacyContent}\n.broken { color:\n`);
  const syntaxReport = await runUiLint({ rootDir: dir, changed: true });
  assert.equal(syntaxReport.ok, false);
  assert.ok(syntaxReport.findings.some((f) => f.rule === 'CssSyntaxError'));
});

test('odui-lint.config.json configures include directories and ignoredCssFiles cleanly', async (t) => {
  const dir = createTempProject(t);
  writeFileSync(
    path.join(dir, 'odui-lint.config.json'),
    JSON.stringify({
      include: ['app'],
      ignoredCssFiles: ['app/tokens.css'],
    }),
  );
  mkdirSync(path.join(dir, 'app'), { recursive: true });
  writeFileSync(path.join(dir, 'app/tokens.css'), ':root { color: #123456; }\n');
  writeFileSync(path.join(dir, 'app/Page.css'), '.page { padding: 13px; }\n');

  const report = await runUiLint({ rootDir: dir, all: true });
  assert.equal(report.ok, false);
  assert.deepEqual(report.checkedFiles.stylelint, ['app/Page.css']);
  assert.ok(report.findings.some((f) => f.file === 'app/Page.css' && f.rule === 'odui/no-raw-length'));
  assert.ok(oduiEslintPlugin.rules['no-raw-color']);
});

test('review regression: monorepo subdirectory --changed, merge-base with --base+--head, and git ref validation', async (t) => {
  const dir = createTempProject(t);
  const subApp = path.join(dir, 'apps/web');
  mkdirSync(path.join(subApp, 'src'), { recursive: true });
  const appCss = path.join(subApp, 'src/App.css');
  writeFileSync(appCss, '.ok { padding: var(--od-space-8); }\n');

  const git = initGit(dir);
  git(['add', '.']);
  git(['commit', '-q', '-m', 'Initial monorepo baseline']);

  // Branch off main, advance main with legacy debt, then commit a clean change on feature.
  git(['checkout', '-q', '-b', 'feature']);
  git(['checkout', '-q', 'main']);
  writeFileSync(path.join(subApp, 'src/MainOnly.css'), '.main { color: #ff0000; }\n');
  git(['add', '.']);
  git(['commit', '-q', '-m', 'Advance main']);

  git(['checkout', '-q', 'feature']);
  writeFileSync(appCss, '.ok { padding: var(--od-space-8); }\n.clean { color: var(--od-text); }\n');
  git(['add', '.']);
  git(['commit', '-q', '-m', 'Feature clean commit']);

  // `--base main --head HEAD` must use merge-base so main's MainOnly.css does not cause false positives.
  const ciReport = await runUiLint({ rootDir: subApp, base: 'main', head: 'HEAD' });
  assert.equal(ciReport.ok, true, `Expected clean CI diff, got: ${JSON.stringify(ciReport.findings)}`);
  assert.deepEqual(ciReport.checkedFiles.stylelint, ['src/App.css']);

  // Tracked modification inside monorepo subdirectory must be detected and fail (not silently dropped).
  writeFileSync(appCss, '.ok { padding: var(--od-space-8); }\n.dirty { padding: 13px; }\n');
  const subReport = await runUiLint({ rootDir: subApp, changed: true });
  assert.equal(subReport.ok, false);
  assert.deepEqual(subReport.checkedFiles.stylelint, ['src/App.css']);
  assert.ok(subReport.findings.some((f) => f.rule === 'odui/no-raw-length'));

  // Leading `-` refs must be rejected to prevent git flag injection.
  assert.throws(() => collectGitDiffScope(dir, { base: '--output=/tmp/evil' }), /cannot start with "-"/);
  await assert.rejects(() => runUiLint({ rootDir: subApp, head: 'HEAD' }), /requires "--base"/);
});

test('review regression: no-lint-disable catches generics in .ts and inline CSS comments in declarations/selectors', () => {
  // `.ts` file with generic arrow function (`<T>`) + eslint-disable must not fail JSX parsing.
  const tsHits = scanLintDisableDirectives(
    [
      'export const id = <T>(x: T) => x;',
      '/* eslint-disable odui/no-raw-color */',
      'export const cls = "bg-[#123456]";',
    ].join('\n'),
    'js',
    'src/utils/id.ts',
  );
  assert.deepEqual(tsHits.map((h) => h.line), [2]);

  // Inline CSS comments inside selectors and declaration values must be caught while strings stay ignored.
  const cssHits = scanLintDisableDirectives(
    [
      '.a /* stylelint-disable-next-line odui/no-raw-color */ {',
      '  content: "stylelint-disable-line";',
      '  color: /* stylelint-disable-line */ #ff0000;',
      '}',
    ].join('\n'),
    'css',
    'src/App.css',
  );
  assert.deepEqual(cssHits.map((h) => h.line), [1, 3]);
});

test('review regression: Stylelint extraTokenFiles self-lint, url/string hex exemption, and named colors inside CSS functions', async (t) => {
  const dir = createTempProject(t);
  mkdirSync(path.join(dir, 'src/styles'), { recursive: true });
  const extraPath = path.join(dir, 'src/styles/app-tokens.css');
  writeFileSync(extraPath, ':root {\n  --od-app-accent: var(--B5);\n  --app-gap: var(--Spacing-4);\n}\n');

  const styleCfg = createStylelintConfig({
    rootDir: dir,
    extraTokenFiles: ['src/styles/app-tokens.css'],
  });

  // 1. Linting extraTokenFiles itself must NOT report self-override violations.
  const selfLint = await stylelint.lint({
    cwd: dir,
    config: styleCfg,
    files: [extraPath],
  });
  assert.deepEqual(selfLint.results[0].warnings, []);

  // 2. url(...#hash) & quoted "#123456" must pass; named colors inside color-mix()/light-dark() on longhand color props must fail.
  const res = await stylelint.lint({
    cwd: dir,
    config: styleCfg,
    codeFilename: path.join(dir, 'src/App.css'),
    code: [
      '.ok {',
      '  background-image: url(https://cdn.example.com/white-hero#abc);',
      '  clip-path: url(#fade);',
      '  content: "#123456";',
      '}',
      '.bad {',
      '  color: color-mix(in srgb, var(--od-text) 10%, white);',
      '  color: light-dark(white, black);',
      '}',
    ].join('\n'),
  });

  const byLine = new Map();
  for (const w of res.results[0].warnings) {
    byLine.set(w.line, [...(byLine.get(w.line) ?? []), w]);
  }
  for (const okLine of [2, 3, 4]) {
    assert.equal(byLine.has(okLine), false, `Unexpected false positive on line ${okLine}: ${JSON.stringify(byLine.get(okLine))}`);
  }
  assert.ok(byLine.get(7)?.some((w) => w.rule === 'odui/no-raw-color'));
  assert.ok(byLine.get(8)?.some((w) => w.rule === 'odui/no-raw-color'));
});

test('review regression: matchScopeGlob zero-dir **/, custom domain prefix & var fallback, single eslintExtension, and CLI config preservation', async (t) => {
  // 1. matchScopeGlob handles zero-directory **/, Windows backslashes, and ?
  assert.equal(matchScopeGlob('src/campaigns/Hero.css', 'src/campaigns/**/*.css'), true);
  assert.equal(matchScopeGlob('src/campaigns/a/b/Hero.css', 'src/campaigns/**/*.css'), true);
  assert.equal(matchScopeGlob('tokens.css', '**/tokens.css'), true);
  assert.equal(matchScopeGlob('src/campaigns/Hero.css', 'src\\campaigns\\*.css'), true);
  assert.equal(matchScopeGlob('src/a1c.css', 'src/a?c.css'), true);
  assert.equal(matchScopeGlob('src/a12c.css', 'src/a?c.css'), false);

  // 2. Domain tokens with custom prefix AND var(..., fallback) in Tailwind arbitrary classes are enforced.
  const dir = createTempProject(t);
  mkdirSync(path.join(dir, 'src/domains'), { recursive: true });
  writeFileSync(
    path.join(dir, 'src/domains/promo.json'),
    JSON.stringify({
      domain: 'promo',
      prefix: '--promo-',
      scopes: ['src/promo/**/*.tsx', 'src/promo/**/*.css'],
      tokens: { glow: '#ff00ff' },
    }),
  );
  clearTokenCatalogCache();

  const eslint = new ESLint({
    cwd: dir,
    overrideConfigFile: true,
    overrideConfig: createEslintConfig({
      rootDir: dir,
      domainsDir: 'src/domains',
      tailwindcss: false,
    }),
  });
  const [tw] = await eslint.lintText(
    `export const X = () => <div className="bg-[var(--domain-nope-x,transparent)] text-[var(--promo-glow,var(--od-text))] bg-(--promo-glow)" />;\n`,
    { filePath: path.join(dir, 'src/other/Page.tsx') },
  );
  assert.ok(tw.messages.some((m) => m.ruleId === 'odui/no-arbitrary-tw' && m.message.includes('--domain-nope-x')));
  assert.ok(tw.messages.some((m) => m.ruleId === 'odui/no-arbitrary-tw' && m.message.includes('--promo-glow') && m.message.includes('cannot be used')));
  assert.equal(tw.messages.filter((m) => m.message.includes('--promo-glow')).length, 2);

  // 3. Single-element eslintExtensions works in zero-config mode, and runCli respects odui-lint.config.json `all: true`.
  mkdirSync(path.join(dir, 'src'), { recursive: true });
  writeFileSync(path.join(dir, 'src/Single.tsx'), 'export const S = () => <div className="p-[13px]" />;\n');
  writeFileSync(
    path.join(dir, 'odui-lint.config.json'),
    JSON.stringify({ all: true, eslintExtensions: ['.tsx'] }),
  );

  const prevExitCode = process.exitCode;
  const origLog = console.log;
  console.log = () => {};
  try {
    const cliReport = await runCli(['--root', dir, '--format', 'json']);
    assert.equal(cliReport.ok, false);
    assert.equal(cliReport.mode, 'all');
    assert.ok(cliReport.findings.some((f) => f.file === 'src/Single.tsx' && f.rule === 'odui/no-arbitrary-tw'));
  } finally {
    console.log = origLog;
    process.exitCode = prevExitCode;
  }
});

test('review regression: overlapping domain prefix does not false-positive built-in --od-* / --design-* tokens and pre-prefixed JSON extras stay partitioned', async (t) => {
  const dir = createTempProject(t);
  mkdirSync(path.join(dir, 'src/domains'), { recursive: true });
  writeFileSync(
    path.join(dir, 'src/domains/od-brand-campaign.json'),
    JSON.stringify({
      domain: 'od-brand-campaign',
      prefix: '--od-brand-',
      scopes: ['src/campaigns/*'],
      tokens: { glow: '#00ff88' },
    }),
  );
  const extraJsonPath = path.join(dir, 'extra-tokens.json');
  writeFileSync(
    extraJsonPath,
    JSON.stringify({
      shared: {
        '--od-custom-only': '#111111',
        '--motion-legacy-only': '#222222',
      },
    }),
  );
  clearTokenCatalogCache();

  const catalog = loadTokenCatalog({
    rootDir: dir,
    domainsDir: 'src/domains',
    extraTokenFiles: ['extra-tokens.json'],
  });
  assert.ok(catalog.sharedOdTokens.has('--od-custom-only'));
  assert.equal(catalog.sharedMotionTokens.has('--od-custom-only'), false);
  assert.ok(catalog.sharedMotionTokens.has('--motion-legacy-only'));
  assert.equal(catalog.sharedOdTokens.has('--motion-legacy-only'), false);

  const styleCfg = createStylelintConfig({
    rootDir: dir,
    domainsDir: 'src/domains',
    extraTokenFiles: ['extra-tokens.json'],
  });
  const okCss = await stylelint.lint({
    cwd: dir,
    config: styleCfg,
    codeFilename: path.join(dir, 'src/features/Card.css'),
    code: [
      '.card {',
      '  background: var(--od-brand-soft);',
      '  border-color: var(--od-brand-border);',
      '  color: var(--od-text);',
      '  box-shadow: var(--od-shadow-sm);',
      '}',
    ].join('\n'),
  });
  assert.deepEqual(okCss.results[0].warnings, []);

  const badCss = await stylelint.lint({
    cwd: dir,
    config: styleCfg,
    codeFilename: path.join(dir, 'src/features/Card.css'),
    code: '.card {\n  color: var(--od-brand-glow);\n  background: var(--od-brand-unknown);\n}\n',
  });
  assert.equal(badCss.results[0].warnings.length, 2);
  assert.match(badCss.results[0].warnings[0].text, /cannot be used/);
  assert.match(badCss.results[0].warnings[1].text, /Undefined domain token/);

  const eslint = new ESLint({
    cwd: dir,
    overrideConfigFile: true,
    overrideConfig: createEslintConfig({
      rootDir: dir,
      domainsDir: 'src/domains',
      tailwindcss: false,
    }),
  });
  const [okTsx] = await eslint.lintText(
    `export const Card = () => <div className="bg-(--od-brand-soft) border-(--od-brand-border)" />;\n`,
    { filePath: path.join(dir, 'src/features/Card.tsx') },
  );
  assert.deepEqual(okTsx.messages, []);
});

test('no-native-control routes <input type="number"> to input-number instead of input and supports <hr> for divider', async (t) => {
  const dir = createTempProject(t);
  const inputOnlyRegistry = path.join(dir, 'input-only-registry.json');
  writeFileSync(
    inputOnlyRegistry,
    JSON.stringify({
      name: 'open-design-ui',
      items: [
        {
          name: 'input',
          export: 'Input',
          import: 'open-design-ui/input',
          example: '<Input />',
          source: 'src/input.tsx',
          adoption: { mode: 'enforced' },
        },
      ],
    }),
  );

  clearTokenCatalogCache();
  const inputOnlyEslint = new ESLint({
    cwd: dir,
    overrideConfigFile: true,
    overrideConfig: createEslintConfig({
      rootDir: dir,
      registryFile: inputOnlyRegistry,
      tailwindcss: false,
    }),
  });

  const [inputOnlyRes] = await inputOnlyEslint.lintText(
    `export const Fields = () => <div><input type="text" /><input type="number" /><hr /></div>;\n`,
    { filePath: path.join(dir, 'src/features/Fields.tsx') },
  );
  const inputViolations = inputOnlyRes.messages.filter((m) => m.ruleId === 'odui/no-native-control');
  assert.equal(inputViolations.length, 1);
  assert.match(inputViolations[0].message, /open-design-ui\/input/);

  const fullRegistry = path.join(dir, 'number-and-divider-registry.json');
  writeFileSync(
    fullRegistry,
    JSON.stringify({
      name: 'open-design-ui',
      items: [
        {
          name: 'input',
          export: 'Input',
          import: 'open-design-ui/input',
          example: '<Input />',
          source: 'src/input.tsx',
          adoption: { mode: 'enforced' },
        },
        {
          name: 'input-number',
          export: 'InputNumber',
          import: 'open-design-ui/input-number',
          example: '<InputNumber />',
          source: 'src/input-number.tsx',
          adoption: { mode: 'enforced' },
        },
        {
          name: 'divider',
          export: 'Divider',
          import: 'open-design-ui/divider',
          example: '<Divider />',
          source: 'src/divider.tsx',
          adoption: { mode: 'enforced' },
        },
      ],
    }),
  );

  clearTokenCatalogCache();
  const fullEslint = new ESLint({
    cwd: dir,
    overrideConfigFile: true,
    overrideConfig: createEslintConfig({
      rootDir: dir,
      registryFile: fullRegistry,
      tailwindcss: false,
    }),
  });

  const [fullRes] = await fullEslint.lintText(
    `export const Fields = () => <div><input type="text" /><input type="number" /><hr /></div>;\n`,
    { filePath: path.join(dir, 'src/features/Fields.tsx') },
  );
  const fullViolations = fullRes.messages.filter((m) => m.ruleId === 'odui/no-native-control');
  assert.equal(fullViolations.length, 3);
  assert.ok(fullViolations.some((m) => m.message.includes('open-design-ui/input') && !m.message.includes('input-number')));
  assert.ok(fullViolations.some((m) => m.message.includes('open-design-ui/input-number')));
  assert.ok(fullViolations.some((m) => m.message.includes('open-design-ui/divider')));
});
