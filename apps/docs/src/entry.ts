import { usesReactEntry } from './route-entry';

if (usesReactEntry(location.pathname)) {
  void import('./main');
} else {
  void import('./catalog-main');
}
