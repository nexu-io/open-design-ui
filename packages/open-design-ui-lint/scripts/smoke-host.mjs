import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const lintPkgRoot = fileURLToPath(new URL('../', import.meta.url));
const repoRoot = path.resolve(lintPkgRoot, '../..');
const uiPkgRoot = path.join(repoRoot, 'packages/open-design-ui');

async function runAllowFail(cmd, args, opts) {
  try {
    const res = await run(cmd, args, opts);
    return { code: 0, stdout: res.stdout, stderr: res.stderr };
  } catch (err) {
    return {
      code: typeof err.code === 'number' ? err.code : 1,
      stdout: err.stdout ?? '',
      stderr: err.stderr ?? '',
    };
  }
}

function parsePackResult(stdout) {
  const parsed = JSON.parse(stdout);
  if (Array.isArray(parsed)) return parsed[0];
  if (parsed && typeof parsed.filename === 'string' && Array.isArray(parsed.files)) return parsed;
  const entry = Object.values(parsed ?? {}).find(
    (item) => item && typeof item.filename === 'string' && Array.isArray(item.files),
  );
  if (!entry) throw new Error(`Unexpected npm pack --json output: ${stdout.slice(0, 300)}`);
  return entry;
}

const tempDir = await mkdtemp(path.join(tmpdir(), 'odui-lint-host-smoke-'));
try {
  // 1. Pack BOTH `open-design-ui` and `open-design-ui-lint` tarballs without mutating the workspace
  const { stdout: uiPackOut } = await run('npm', ['pack', '--json', '--pack-destination', tempDir], {
    cwd: uiPkgRoot,
  });
  const { filename: uiTarballName } = parsePackResult(uiPackOut);
  const uiTarball = path.join(tempDir, uiTarballName);

  const { stdout: lintPackOut } = await run('npm', ['pack', '--json', '--pack-destination', tempDir], {
    cwd: lintPkgRoot,
  });
  const { filename: lintTarballName, files: lintFiles } = parsePackResult(lintPackOut);
  const lintTarball = path.join(tempDir, lintTarballName);

  // Verify `open-design-ui-lint` tarball hygiene
  const lintFilePaths = lintFiles.map((f) => f.path);
  for (const forbidden of ['tests/', 'scripts/']) {
    assert.ok(
      !lintFilePaths.some((p) => p.startsWith(forbidden)),
      `open-design-ui-lint tarball must not ship ${forbidden}, found: ${lintFilePaths.join(', ')}`,
    );
  }
  for (const required of [
    'LICENSE',
    'README.md',
    'bin/odui-lint.mjs',
    'src/index.mjs',
    'src/index.d.ts',
    'src/eslint.mjs',
    'src/stylelint.mjs',
    'src/cli.mjs',
    'src/token-catalog.mjs',
    'src/git-diff.mjs',
    'src/tailwind-entry.css',
  ]) {
    assert.ok(lintFilePaths.includes(required), `open-design-ui-lint tarball missing ${required}`);
  }

  // 2. Create a clean external host project installing ONLY `open-design-ui` + `open-design-ui-lint`
  const hostDir = path.join(tempDir, 'external-host');
  await mkdir(path.join(hostDir, 'src'), { recursive: true });
  await writeFile(
    path.join(hostDir, 'package.json'),
    JSON.stringify(
      {
        name: 'external-odui-host',
        private: true,
        type: 'module',
        dependencies: {
          'open-design-ui': `file:${uiTarball}`,
        },
        devDependencies: {
          'open-design-ui-lint': `file:${lintTarball}`,
        },
      },
      null,
      2,
    ),
  );

  await run('npm', ['install', '--no-audit', '--no-fund', '--prefer-offline'], { cwd: hostDir });

  const eslintBin = path.join(hostDir, 'node_modules/.bin/eslint');
  const stylelintBin = path.join(hostDir, 'node_modules/.bin/stylelint');
  const oduiLintBin = path.join(hostDir, 'node_modules/.bin/odui-lint');

  // 3. Configure host eslint.config.mjs and stylelint.config.mjs using exported preset factories
  await writeFile(
    path.join(hostDir, 'eslint.config.mjs'),
    `import { createEslintConfig } from 'open-design-ui-lint/eslint';

export default createEslintConfig();
`,
  );
  await writeFile(
    path.join(hostDir, 'stylelint.config.mjs'),
    `import { createStylelintConfig } from 'open-design-ui-lint/stylelint';

export default createStylelintConfig();
`,
  );

  // Baseline files containing untouched legacy debt
  const appTsx = path.join(hostDir, 'src/App.tsx');
  const appCss = path.join(hostDir, 'src/App.css');
  await writeFile(
    appTsx,
    [
      "import { Button } from 'open-design-ui/button';",
      'export function LegacyApp() {',
      '  return <button type="button" className="p-[13px]">Legacy</button>;',
      '}',
      'export function CleanApp() {',
      '  return <Button type="button" variant="primary" className="rounded-lg p-3">Save</Button>;',
      '}',
      '',
    ].join('\n'),
  );
  await writeFile(
    appCss,
    [
      '.legacy {',
      '  color: #123456;',
      '  border-radius: 8px;',
      '}',
      '',
    ].join('\n'),
  );

  // Verify direct `eslint` and `stylelint` binaries catch the legacy violations cleanly
  const directEslint = await runAllowFail(eslintBin, ['src/App.tsx'], { cwd: hostDir });
  assert.notEqual(directEslint.code, 0, 'Expected direct eslint to report violations on LegacyApp');
  assert.match(directEslint.stdout, /odui\/no-native-control/);
  assert.match(directEslint.stdout, /odui\/no-arbitrary-tw/);

  const directStylelint = await runAllowFail(stylelintBin, ['src/App.css'], { cwd: hostDir });
  assert.notEqual(directStylelint.code, 0, 'Expected direct stylelint to report violations on App.css');
  assert.match(directStylelint.stdout + directStylelint.stderr, /odui\/no-raw-length/);
  assert.match(directStylelint.stdout + directStylelint.stderr, /var\(--motion-radius-md\) \(8px\)/);

  // 4. Initialize git repo and test `odui-lint --changed` diff-only behavior
  await run('git', ['init', '-q', '-b', 'main'], { cwd: hostDir });
  await run('git', ['config', 'user.email', 'smoke@example.com'], { cwd: hostDir });
  await run('git', ['config', 'user.name', 'Smoke'], { cwd: hostDir });
  await run('git', ['add', '.'], { cwd: hostDir });
  await run('git', ['commit', '-q', '-m', 'Baseline with legacy debt'], { cwd: hostDir });

  // 4a. Append compliant code — untouched legacy lines must be skipped -> exit 0
  await writeFile(
    appTsx,
    `${await readFile(appTsx, 'utf8')}export const GoodCard = () => <div className="bg-surface text-text-body rounded-xl p-4" />;\n`,
  );
  await writeFile(
    appCss,
    `${await readFile(appCss, 'utf8')}.clean {\n  color: var(--N11);\n  background: var(--motion-panel);\n  border-radius: var(--r5);\n  padding: var(--Spacing-4);\n}\n`,
  );

  const cleanCli = await runAllowFail(oduiLintBin, ['--changed', '--format', 'json'], { cwd: hostDir });
  assert.equal(cleanCli.code, 0, `Expected clean diff to pass:\n${cleanCli.stdout}\n${cleanCli.stderr}`);
  const cleanJson = JSON.parse(cleanCli.stdout);
  assert.equal(cleanJson.ok, true);
  assert.equal(cleanJson.errorCount, 0);
  assert.ok(cleanJson.skippedLegacyCount >= 4, `Expected skipped legacy findings >= 4, got ${cleanJson.skippedLegacyCount}`);

  // 4b. Add a new violation + eslint-disable bypass attempt -> must fail with exit 1
  await writeFile(
    appTsx,
    `${await readFile(appTsx, 'utf8')}// eslint-disable-next-line odui/no-raw-color\nexport const BadCard = () => <div className="bg-[#ff0000] rounded-[14px]" />;\n`,
  );

  const dirtyCli = await runAllowFail(oduiLintBin, ['--changed', '--format', 'json'], { cwd: hostDir });
  assert.notEqual(dirtyCli.code, 0, 'Expected dirty diff with eslint-disable to fail');
  const dirtyJson = JSON.parse(dirtyCli.stdout);
  assert.equal(dirtyJson.ok, false);
  assert.ok(dirtyJson.findings.some((f) => f.rule === 'odui/no-lint-disable'));
  assert.ok(dirtyJson.findings.some((f) => f.rule === 'odui/no-arbitrary-tw' && f.message.includes('rounded-lg (12px)')));

  // 4c. Remove eslint/stylelint config files and verify zero-config `odui-lint --changed` still works!
  await rm(path.join(hostDir, 'eslint.config.mjs'));
  await rm(path.join(hostDir, 'stylelint.config.mjs'));
  const zeroConfigCli = await runAllowFail(oduiLintBin, ['--changed', '--format', 'json'], { cwd: hostDir });
  assert.notEqual(zeroConfigCli.code, 0, 'Expected zero-config odui-lint --changed to fail on dirty diff');
  const zeroConfigJson = JSON.parse(zeroConfigCli.stdout);
  assert.ok(zeroConfigJson.findings.some((f) => f.rule === 'odui/no-lint-disable'));
  assert.ok(zeroConfigJson.findings.some((f) => f.rule === 'odui/no-arbitrary-tw'));

  console.log(
    `External host smoke check passed: ${lintTarballName} (${lintFilePaths.length} files, direct eslint + stylelint + odui-lint --changed + zero-config OK).`,
  );
} finally {
  await rm(tempDir, { recursive: true, force: true });
}
