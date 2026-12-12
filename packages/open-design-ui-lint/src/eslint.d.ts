import type { TokenCatalogOptions } from './token-catalog.js';

export interface CreateEslintConfigOptions extends TokenCatalogOptions {
  files?: string[];
  ignores?: string[];
  disallowedControlImports?: string[];
  ignoreNativeControlPaths?: string[];
  libraryPaths?: string[];
  allowedLibraryEntries?: string[];
  packageName?: string;
  tailwindcss?: boolean | {
    entryPoint?: string;
    cwd?: string;
    rules?: Record<string, unknown>;
  };
  tailwindEntryPoint?: string;
  rules?: Record<string, unknown>;
}

export declare const oduiEslintPlugin: {
  meta: { name: string; version: string };
  rules: Record<string, unknown>;
};

export declare function createEslintConfig(options?: CreateEslintConfigOptions): Array<Record<string, unknown>>;
export default oduiEslintPlugin;
