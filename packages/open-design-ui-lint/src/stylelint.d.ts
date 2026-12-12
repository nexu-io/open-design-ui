import type { TokenCatalogOptions } from './token-catalog.js';

export interface CreateStylelintConfigOptions extends TokenCatalogOptions {
  ignoreFiles?: string[];
  ignoredCssFiles?: string[];
  tokenDefinitionFiles?: string[];
  allowTokenOverrides?: boolean;
  allowedColorMixPercents?: number[];
  declarationStrictValue?: boolean;
  rules?: Record<string, unknown>;
}

export interface BalancedCallMatch {
  full: string;
  args: string;
  start: number;
  end: number;
}

export declare function extractBalancedCalls(text: string, fnName: string): BalancedCallMatch[];
export declare const oduiStylelintPlugins: unknown[];
export declare function createStylelintConfig(options?: CreateStylelintConfigOptions): {
  ignoreFiles: string[];
  plugins: unknown[];
  rules: Record<string, unknown>;
};
export default oduiStylelintPlugins;
