import { extendedDocs } from './examples/extended';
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
  'cascader': extendedDocs['cascader'],
  'checkbox': extendedDocs['checkbox'],
  'radio': extendedDocs['radio'],
  'switch': extendedDocs['switch'],
  'rate': extendedDocs['rate'],
  'select': extendedDocs['select'],
  'date-picker': extendedDocs['date-picker'],
  'time-picker': extendedDocs['time-picker'],
  'upload': extendedDocs['upload'],
  'color-picker': extendedDocs['color-picker'],
  'input': extendedDocs['input'],
  'prompt-input': extendedDocs['prompt-input'],
  mentions: extendedDocs.mentions,
  'input-number': extendedDocs['input-number'],
  'form': extendedDocs['form'],
  'canvas-dock': extendedDocs['canvas-dock'],
  'rail-recent-menu': extendedDocs['rail-recent-menu'],
  'tabs-sliding': extendedDocs['tabs-sliding'],
  'thinking-status': extendedDocs['thinking-status'],
  'task-progress': extendedDocs['task-progress'],
  button: generalAndFeedbackDocs.button,
  'icon-button': generalAndFeedbackDocs['icon-button'],
  slider: generalAndFeedbackDocs.slider,
  alert: generalAndFeedbackDocs.alert,
  modal: generalAndFeedbackDocs.modal,
  skeleton: generalAndFeedbackDocs.skeleton,
  avatar: dataAndNavigationDocs.avatar,
  badge: dataAndNavigationDocs.badge,
  card: dataAndNavigationDocs.card,
  divider: layoutAndOpenDesignDocs.divider,
  space: layoutAndOpenDesignDocs.space,
  typography: generalAndFeedbackDocs.typography,
  tabs: dataAndNavigationDocs.tabs,
  anchor: dataAndNavigationDocs.anchor,
  breadcrumb: dataAndNavigationDocs.breadcrumb,
  pagination: dataAndNavigationDocs.pagination,
  dropdown: dataAndNavigationDocs.dropdown,
  'context-menu': dataAndNavigationDocs['context-menu'],
  popover: dataAndNavigationDocs.popover,
  tooltip: dataAndNavigationDocs.tooltip,
  tree: dataAndNavigationDocs.tree,
  image: dataAndNavigationDocs.image,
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
