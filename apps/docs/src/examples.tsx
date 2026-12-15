import { dataAndNavigationDocs } from './examples/data-and-navigation';
import { generalAndFeedbackDocs } from './examples/general-and-feedback';
import { layoutAndOpenDesignDocs } from './examples/layout-and-opendesign';
import type { ComponentDocs } from './examples/types';

export type { ComponentDocs, ComponentExample, ExampleStageLayout } from './examples/types';

/**
 * Explicit registry-keyed map checked by `packages/open-design-ui/scripts/check.mjs`.
 * Every component renders real `open-design-ui/*` controls in the OpenDesign v33
 * example-card organization (Chinese section headings, per-card reset + TSX code).
 */
export const componentDocs: Record<string, ComponentDocs> = {
  button: generalAndFeedbackDocs.button,
  'icon-button': generalAndFeedbackDocs['icon-button'],
  slider: generalAndFeedbackDocs.slider,
  alert: generalAndFeedbackDocs.alert,
  avatar: dataAndNavigationDocs.avatar,
  badge: dataAndNavigationDocs.badge,
  divider: layoutAndOpenDesignDocs.divider,
  space: layoutAndOpenDesignDocs.space,
  typography: generalAndFeedbackDocs.typography,
  tabs: dataAndNavigationDocs.tabs,
  breadcrumb: dataAndNavigationDocs.breadcrumb,
  pagination: dataAndNavigationDocs.pagination,
  dropdown: dataAndNavigationDocs.dropdown,
  popover: dataAndNavigationDocs.popover,
  flex: layoutAndOpenDesignDocs.flex,
  grid: layoutAndOpenDesignDocs.grid,
  layout: layoutAndOpenDesignDocs.layout,
  masonry: layoutAndOpenDesignDocs.masonry,
  splitter: layoutAndOpenDesignDocs.splitter,
  menu: dataAndNavigationDocs.menu,
  blur: generalAndFeedbackDocs.blur,
  'dark-mode': layoutAndOpenDesignDocs['dark-mode'],
  'bend-slider': layoutAndOpenDesignDocs['bend-slider'],
};
