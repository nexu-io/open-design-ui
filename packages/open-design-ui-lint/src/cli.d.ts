import type { CreateEslintConfigOptions } from './eslint.js';
import type { CreateStylelintConfigOptions } from './stylelint.js';

export interface TargetMatcherOptions {
  include?: string[];
  eslintInclude?: string[];
  stylelintInclude?: string[];
  ignoredCssFiles?: string[];
  excludePatterns?: Array<string | RegExp>;
  eslintExtensions?: string[];
  stylelintExtensions?: string[];
}

export interface TargetMatchers {
  eslintInclude: string[];
  stylelintInclude: string[];
  isEslintUiTarget: (relPath: string) => boolean;
  isStylelintUiTarget: (relPath: string) => boolean;
}

export interface LintDisableHit {
  line: number;
  endLine: number;
  column: number;
  directive: string;
}

export interface LintFinding {
  file: string;
  line: number;
  column: number;
  endLine: number;
  severity: 'error' | 'warning';
  rule: string;
  engine: 'eslint' | 'stylelint';
  message: string;
}

export interface UiLintReport {
  ok: boolean;
  mode: string;
  checkedFiles: {
    eslint: string[];
    stylelint: string[];
    total: number;
  };
  errorCount: number;
  warningCount: number;
  skippedLegacyCount: number;
  findings: LintFinding[];
}

export interface RunUiLintOptions
  extends TargetMatcherOptions,
    Omit<CreateEslintConfigOptions, 'files' | 'ignores' | 'rules'>,
    Omit<CreateStylelintConfigOptions, 'ignoreFiles' | 'ignoredCssFiles' | 'rules'> {
  files?: string[];
  changed?: boolean;
  base?: string;
  head?: string;
  all?: boolean;
  fix?: boolean;
  configFile?: string | false;
  eslintConfigFile?: string;
  eslintConfig?: Array<Record<string, unknown>>;
  stylelintConfigFile?: string;
  stylelintConfig?: Record<string, unknown>;
}

export declare function createTargetMatchers(options?: TargetMatcherOptions): TargetMatchers;
export declare function scanLintDisableDirectives(source: string, kind: 'js' | 'css', filePath?: string): LintDisableHit[];
export declare function runUiLint(options?: RunUiLintOptions): Promise<UiLintReport>;
export declare function formatTextReport(
  report: UiLintReport,
  options?: { githubAnnotations?: boolean; commandHint?: string },
): string;
export declare function formatMarkdownReport(
  report: UiLintReport,
  options?: { commandHint?: string },
): string;
export declare function runCli(argv?: string[]): Promise<UiLintReport | null>;
