// The guide and the deprecated IconButton permalink use the original React app.
export function usesReactEntry(pathname: string) {
  return /\/(guide|components\/icon-button)\/?$/.test(pathname);
}
