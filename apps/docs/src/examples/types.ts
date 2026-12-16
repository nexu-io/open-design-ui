import type { ReactNode } from 'react';
import type { IconName } from '../icons';

export type ExampleStageLayout = 'center' | 'block' | 'bleed';

export interface ComponentExample {
  id?: string;
  /** Stable section ID in the migrated catalogue, independent of title and order. */
  catalogId?: string;
  title: string;
  description?: string;
  code: string;
  Demo: (props: { assetBase?: string }) => ReactNode;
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
  migration: string;
  examples: readonly ComponentExample[];
  props: readonly (readonly [name: string, type: string, defaultValue: string, description: string])[];
  guidance: readonly string[];
}
