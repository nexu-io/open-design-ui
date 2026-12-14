export interface DesignTokens {
  surfaceRoles?: string[];
  borderRoles?: string[];
  primitives?: {
    shared: Record<string, string>;
    themes: {
      light: Record<string, string>;
      dark: Record<string, string>;
    };
  };
  shared: Record<string, string>;
  themes: {
    light: Record<string, string>;
    dark: Record<string, string>;
  };
  theme: Record<string, string>;
}

export function renderDesignTokens(tokens: DesignTokens): {
  'src/tokens.css': string;
  'src/theme.css': string;
};

export function generateTokens(checkOnly?: boolean): Promise<DesignTokens>;
