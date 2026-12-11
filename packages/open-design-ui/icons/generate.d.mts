export interface IconManifestEntry {
  export: string;
  name: string;
  category: string;
  style: 'line' | 'fill' | 'solid';
  source: 'remix' | 'custom';
}

export interface IconManifest {
  source: 'remixicon';
  version: string;
  license: string;
  count: number;
  categories: string[];
  icons: IconManifestEntry[];
}

export interface GenerateIconsOptions {
  checkOnly?: boolean;
  generatedOnly?: boolean;
  ensureGenerated?: boolean;
}

export function parseIconSvg(
  rawSvg: string,
  fileLabel: string,
): {
  viewBox: string;
  content: string | [string, Record<string, string>][];
};

export interface IconRecord extends IconManifestEntry {
  viewBox: string;
  content: string | [string, Record<string, string>][];
}

export function collectIcons(packageRoot?: string): Promise<{
  manifest: IconManifest;
  records: IconRecord[];
}>;

export function generateIcons(options?: boolean | GenerateIconsOptions): Promise<IconManifest>;
