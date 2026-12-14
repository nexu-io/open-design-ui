export const INSPECTOR_STYLES = `
.odui-inspector {
  position: fixed;
  inset: var(--motion-space-16) var(--motion-space-16) auto auto;
  z-index: 2147483647;
  margin: 0;
  padding: var(--motion-space-4);
  width: max-content;
  max-width: calc(100vw - var(--motion-space-8));
  max-height: calc(100dvh - var(--motion-space-8));
  overflow: auto;
  box-sizing: border-box;
  background: var(--motion-panel);
  color: var(--motion-text);
  border: 1px solid var(--motion-border-strong);
  border-radius: var(--motion-radius-md);
  box-shadow: var(--motion-shadow-md);
  font: var(--motion-text-sm)/var(--motion-leading-body) var(--motion-font-sans, sans-serif);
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
  gap: var(--motion-space-8);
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
  color: var(--motion-text);
  font: inherit;
  line-height: inherit;
  appearance: none;
}
.odui-inspector-launcher {
  display: inline-flex;
  align-items: center;
  height: var(--motion-space-28);
  padding: 0 var(--motion-space-8);
  border-radius: var(--motion-radius-sm);
  color: var(--motion-strong);
  font-weight: var(--motion-weight-medium);
  touch-action: none;
  cursor: grab;
  user-select: none;
  white-space: nowrap;
}
.odui-inspector-launcher:hover {
  background: var(--motion-hover);
}
.odui-inspector-launcher:active {
  cursor: grabbing;
}
.odui-inspector-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--motion-space-24);
  height: var(--motion-space-24);
  padding: 0;
  border-radius: var(--motion-radius-sm);
  color: var(--motion-muted);
  cursor: pointer;
  user-select: none;
}
.odui-inspector-close:hover {
  background: var(--motion-hover);
  color: var(--motion-strong);
}
.odui-inspector-launcher:focus-visible,
.odui-inspector-close:focus-visible,
.odui-inspector-row:focus-visible {
  outline: 2px solid var(--motion-accent);
  outline-offset: 1px;
}
.odui-inspector-panel {
  margin-top: var(--motion-space-4);
  padding: var(--motion-space-8);
  border-top: 1px solid var(--motion-border);
  display: flex;
  flex-direction: column;
  gap: var(--motion-space-2);
}
.odui-inspector-hint {
  margin: 0 0 var(--motion-space-6);
  color: var(--motion-muted);
}
.odui-inspector-row {
  width: 100%;
  padding: var(--motion-space-4) var(--motion-space-8);
  border-radius: var(--motion-radius-sm);
  text-align: left;
  cursor: pointer;
}
.odui-inspector-row:hover,
.odui-inspector-row[aria-pressed="true"] {
  background: var(--motion-accent-soft);
  color: var(--motion-strong);
}
.odui-inspector-row[data-native="true"]:hover,
.odui-inspector-row[data-native="true"][aria-pressed="true"] {
  background: var(--motion-warning-soft);
}
.odui-swatch {
  width: 1em;
  height: 1em;
  flex: none;
  border: 2px solid var(--motion-accent);
  border-radius: var(--motion-radius-sm);
}
.odui-swatch.native {
  border-style: dashed;
  border-color: var(--motion-warning);
}
.odui-inspector-row[aria-pressed="true"] .odui-swatch {
  background: var(--motion-accent);
}
.odui-inspector-row[aria-pressed="true"] .odui-swatch.native {
  background: var(--motion-warning);
}
.odui-count {
  margin-inline-start: auto;
  padding-inline-start: var(--motion-space-12);
  color: var(--motion-muted);
  font-variant-numeric: tabular-nums;
}
`.trim();
