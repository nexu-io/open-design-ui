export interface TokenCatalogOptions {
  rootDir?: string;
  tokensFile?: string;
  registryFile?: string;
  extraTokenFiles?: string[];
  domainsDir?: string;
}

export interface TokenScaleEntry {
  token: string;
  px: number;
}

export interface TailwindScaleEntry {
  cls: string;
  px: number;
}

export interface DomainConfigRecord {
  domain: string;
  prefix: string;
  scopes: string[];
  expiresAt?: string;
  file: string;
  tokenNames: Set<string>;
}

export interface EnforcedControlRecord {
  name: string;
  exportName: string;
  importPath: string;
  example: string;
  source: string;
  tag: string;
  matchType: (type: string) => boolean;
  description: string;
}

export interface TokenCatalog {
  rootDir: string;
  tokensPath: string;
  registryPath: string;
  primitiveTokens: Set<string>;
  sharedOdTokens: Set<string>;
  /** @deprecated Prefer `sharedOdTokens`; retained for transitional `--motion-*` alias validation. */
  sharedMotionTokens: Set<string>;
  allCssTokens: Set<string>;
  extraCssTokens: Set<string>;
  domains: DomainConfigRecord[];
  domainTokens: Map<string, DomainConfigRecord>;
  domainPrefixes: string[];
  scales: {
    spacing: TokenScaleEntry[];
    fontSize: TokenScaleEntry[];
    radius: TokenScaleEntry[];
    tailwindText: TailwindScaleEntry[];
    tailwindRadius: TailwindScaleEntry[];
  };
  registryItems: Array<Record<string, unknown>>;
  enforcedControls: EnforcedControlRecord[];
}

export interface ParsedTailwindArbitrary {
  raw: string;
  important: boolean;
  negative: boolean;
  prefix: string;
  typeHint: string | null;
  rawInner: string;
  value: string;
}

export declare const CSS_NAMED_COLOR_RE: RegExp;
export declare const PRIMITIVE_TOKEN_PATTERN: RegExp;
export declare function hasNamedColorToken(value: unknown): boolean;
export declare function isDomainTokenName(tokenName: string, catalog?: TokenCatalog): boolean;
export declare function stripTailwindVariants(token: string): string;
export declare function parseTailwindArbitraryClass(token: string): ParsedTailwindArbitrary | null;
export declare function parsePxValue(raw: unknown): number | undefined;
export declare function matchScopeGlob(relPath: string, pattern: string): boolean;
export declare function resolvePackageAsset(specifier: string, resolvedRoot: string): string;
export declare function loadTokenCatalog(optionsOrRootDir?: string | TokenCatalogOptions): TokenCatalog;
export declare function clearTokenCatalogCache(): void;
export declare function validateDomainTokenUsage(tokenName: string, relPath: string, catalog: TokenCatalog): string | null;
export declare function suggestCssLength(family: 'spacing' | 'font-size' | 'radius', rawValue: string, catalog: TokenCatalog): string;
export declare function suggestTailwindArbitrary(utilityClass: string, catalog?: TokenCatalog): string;
export declare function suggestColorTokens(target?: 'css' | 'tailwind'): string;
