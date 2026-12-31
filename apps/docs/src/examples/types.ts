import type { ReactNode } from 'react';
import type { IconName } from '../icons';

export type ExampleStageLayout = 'center' | 'block' | 'bleed';

export interface ComponentExample {
  id?: string;
  title: string;
  description?: string | readonly string[];
  code: string;
  /** Additional source files needed to run a composed demo outside the catalogue. */
  files?: readonly { name: string; code: string }[];
  Demo: (props: { assetBase?: string; arrow?: boolean }) => ReactNode;
  /** 'center' = centered flex stage; 'block' = full-width padded stage; 'bleed' = tight-padded full-width stage for photographic media. */
  stage?: ExampleStageLayout;
}

export interface ComponentDocs {
  icon: IconName;
  label: string;
  tag?: string;
  summary: string;
  usage?: readonly string[];
  Preview: () => ReactNode;
  code: string;
  exampleImport?: { path: string; names: string; install?: string };
  migration: string;
  examples: readonly ComponentExample[];
  props: readonly (readonly [name: string, type: string, defaultValue: string, description: string])[];
  guidance: readonly string[];
}
