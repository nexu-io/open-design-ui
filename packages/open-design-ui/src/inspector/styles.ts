export const INSPECTOR_STYLES = `
.odui-inspector {
  position: fixed;
  inset: var(--od-space-16) var(--od-space-16) auto auto;
  z-index: 2147483647;
  margin: 0;
  padding: var(--od-space-4);
  width: max-content;
  max-width: calc(100vw - var(--od-space-8));
  max-height: calc(100dvh - var(--od-space-8));
  overflow: auto;
  box-sizing: border-box;
  background: var(--od-panel);
  color: var(--od-text);
  border: 1px solid var(--od-border-strong);
  border-radius: var(--od-radius-md);
  box-shadow: var(--od-shadow-md);
  font: var(--od-text-sm)/var(--od-leading-body) var(--od-font-sans, sans-serif);
}
.odui-inspector *,
.odui-inspector *::before,
.odui-inspector *::after {
  box-sizing: border-box;
}
.odui-inspector-bar,
.odui-inspector-row {
  display: flex;
  align-items: center;
  gap: var(--od-space-8);
}
.odui-inspector-bar {
  justify-content: space-between;
}
.odui-inspector-launcher,
.odui-inspector-close,
.odui-inspector-row {
  margin: 0;
  border: 0;
  background: transparent;
  color: var(--od-text);
  font: inherit;
  line-height: inherit;
  appearance: none;
}
.odui-inspector-launcher {
  display: inline-flex;
  align-items: center;
  height: var(--od-space-28);
  padding: 0 var(--od-space-8);
  border-radius: var(--od-radius-sm);
  color: var(--od-strong);
  font-weight: var(--od-weight-medium);
  touch-action: none;
  cursor: grab;
  user-select: none;
  white-space: nowrap;
}
.odui-inspector-launcher:hover {
  background: var(--od-hover);
}
.odui-inspector-launcher:active {
  cursor: grabbing;
}
.odui-inspector-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--od-space-24);
  height: var(--od-space-24);
  padding: 0;
  border-radius: var(--od-radius-sm);
  color: var(--od-muted);
  cursor: pointer;
  user-select: none;
}
.odui-inspector-close:hover {
  background: var(--od-hover);
  color: var(--od-strong);
}
.odui-inspector-launcher:focus-visible,
.odui-inspector-close:focus-visible,
.odui-inspector-row:focus-visible {
  outline: 2px solid var(--od-accent);
  outline-offset: 1px;
}
.odui-inspector-panel {
  margin-top: var(--od-space-4);
  padding: var(--od-space-8);
  border-top: 1px solid var(--od-border);
  display: flex;
  flex-direction: column;
  gap: var(--od-space-2);
}
.odui-inspector-hint {
  margin: 0 0 var(--od-space-6);
  color: var(--od-muted);
}
.odui-inspector-row {
  width: 100%;
  padding: var(--od-space-4) var(--od-space-8);
  border-radius: var(--od-radius-sm);
  text-align: left;
  cursor: pointer;
}
.odui-inspector-row:hover,
.odui-inspector-row[aria-pressed="true"] {
  background: var(--od-accent-soft);
  color: var(--od-strong);
}
.odui-inspector-row[data-native="true"]:hover,
.odui-inspector-row[data-native="true"][aria-pressed="true"] {
  background: var(--od-warning-soft);
}
.odui-swatch {
  width: 1em;
  height: 1em;
  flex: none;
  border: 2px solid var(--od-accent);
  border-radius: var(--od-radius-sm);
}
.odui-swatch.native {
  border-style: dashed;
  border-color: var(--od-warning);
}
.odui-inspector-row[aria-pressed="true"] .odui-swatch {
  background: var(--od-accent);
}
.odui-inspector-row[aria-pressed="true"] .odui-swatch.native {
  background: var(--od-warning);
}
.odui-count {
  margin-inline-start: auto;
  padding-inline-start: var(--od-space-12);
  color: var(--od-muted);
  font-variant-numeric: tabular-nums;
}
`.trim();
