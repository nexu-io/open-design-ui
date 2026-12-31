// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, onTestFinished, vi } from 'vitest';
import { ComponentsPage } from '../src/components-page';

it('syncs Popover arrows and all four snippets without resetting the selected hint size', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  onTestFinished(() => {
    act(() => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  });

  act(() => root.render(<ComponentsPage activeId="popover" />));
  const toggle = host.querySelector<HTMLInputElement>('[role="switch"]')!;
  expect(toggle).not.toBeNull();
  const mini = () => host.querySelectorAll<HTMLInputElement>('[name="popover-hint-size"]')[1];
  function expectArrows(enabled: boolean) {
    expect(toggle.checked).toBe(enabled);
    const snippets = host.querySelectorAll('.sample-code pre code');
    expect(snippets).toHaveLength(4);
    for (const snippet of snippets) expect(snippet.textContent).toContain(`arrow = ${enabled}`);
  }

  expectArrows(true);
  act(() => mini().click());
  act(() => toggle.click());
  expectArrows(false);
  expect(mini().checked).toBe(true);

  const trigger = host.querySelector<HTMLButtonElement>('[data-example="popover-placements"] [data-slot="popover-trigger"]')!;
  act(() => trigger.click());
  expect(document.querySelector('[data-slot="popover"]')).not.toBeNull();
  expect(document.querySelector('[data-slot="popover-arrow"]')).toBeNull();

  act(() => toggle.click());
  expectArrows(true);
  expect(mini().checked).toBe(true);
  const details = host.querySelectorAll<HTMLButtonElement>('[data-example="popover-content"] .sample-stage button')[1];
  act(() => details.click());
  const panel = document.getElementById(details.getAttribute('aria-controls')!);
  expect(panel?.querySelector('[data-slot="popover-arrow"]')).toBeTruthy();

  act(() => root.render(<ComponentsPage activeId="tooltip" />));
  expect(host.querySelector('[role="switch"]')).toBeNull();
});
