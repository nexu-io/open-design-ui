export interface GitDiffScopeOptions {
  base?: string;
  head?: string;
  includeUntracked?: boolean;
}

export interface GitDiffScope {
  changedLinesByFile: Map<string, Set<number> | 'all'>;
  addedFiles: Set<string>;
  changedFiles: string[];
}

export declare function normalizeRelPath(filePath: string): string;
export declare function parseUnifiedDiff(diffText: string): Map<string, Set<number>>;
export declare function collectGitDiffScope(rootDir: string, options?: GitDiffScopeOptions): GitDiffScope;
export declare function isDiagnosticInDiff(
  changedLines: Set<number> | 'all' | undefined,
  line: number,
  endLine?: number,
): boolean;
