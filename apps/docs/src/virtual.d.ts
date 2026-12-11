declare module 'virtual:odui-icon-catalog' {
  export interface IconCatalogEntry {
    export: string;
    name: string;
    category: string;
    style: 'line' | 'fill' | 'solid';
    source: 'remix' | 'custom';
  }
  export interface IconCatalogManifest {
    source: string;
    version: string;
    license: string;
    count: number;
    categories: string[];
    icons: IconCatalogEntry[];
  }
  export type IconGlyphNodes = ReadonlyArray<readonly [string, Readonly<Record<string, string | number>>]>;
  export type IconGlyphData =
    | string
    | IconGlyphNodes
    | { viewBox: string; content: string | IconGlyphNodes };

  export const manifest: IconCatalogManifest;
  export const glyphs: Record<string, IconGlyphData>;
}
