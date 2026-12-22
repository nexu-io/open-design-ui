// @vitest-environment happy-dom
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, onTestFinished, vi } from 'vitest';
import { TreeFolder, TreeItem, TreeSection, TreeView } from '../src/components/ui/animated-file-tree';

function mount(content: ReactElement) {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  onTestFinished(() => {
    act(() => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  });
  const render = (element: ReactElement) => { act(() => root.render(element)); };
  render(content);
  return { host, render };
}

function button(label: string, scope: ParentNode = document) {
  const match = [...scope.querySelectorAll('button')].find(node => node.textContent?.trim() === label);
  if (!match) throw new Error(`Missing tree button "${label}"`);
  return match;
}

function click(target: HTMLButtonElement) {
  act(() => target.click());
}

function press(key: string) {
  act(() => {
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  });
}

function expectExpanded(target: HTMLButtonElement, expanded: boolean) {
  const panel = document.getElementById(target.getAttribute('aria-controls')!);
  expect(target.getAttribute('aria-expanded')).toBe(String(expanded));
  expect(panel).not.toBeNull();
  expect(panel!.getAttribute('aria-hidden')).toBe(String(!expanded));
  expect(panel!.hasAttribute('inert')).toBe(!expanded);
}

const files = (
  <TreeSection title="Base">
    <TreeItem id="avatar" label="Avatar" />
    <TreeFolder id="buttons" label="Buttons">
      <TreeItem id="button" label="Button" />
      <TreeItem id="icon" label="Icon Button" />
    </TreeFolder>
    <TreeItem id="disabled" label="Disabled" disabled />
    <TreeFolder id="locked" label="Locked" disabled>
      <TreeItem id="hidden" label="Hidden" />
    </TreeFolder>
    <TreeItem id="badge" label="Badge" />
  </TreeSection>
);

it('preserves nested selection across folder and section toggles', () => {
  const onSelect = vi.fn();
  mount(<TreeView aria-label="Files" defaultSelectedId="avatar" onSelect={onSelect}>{files}</TreeView>);
  const folder = button('Buttons');
  const section = button('Base');
  expectExpanded(folder, false);
  click(folder);
  expectExpanded(folder, true);
  click(button('Icon Button'));
  expect(button('Avatar').getAttribute('aria-selected')).toBe('false');
  click(folder);
  expectExpanded(folder, false);
  click(section);
  expectExpanded(section, false);
  click(section);
  expectExpanded(section, true);
  expectExpanded(folder, false);
  click(folder);
  expect(button('Icon Button').getAttribute('aria-selected')).toBe('true');
  expect(onSelect).toHaveBeenCalledExactlyOnceWith('icon');
});

it('waits for a controlled selection update and ignores disabled items and folders', () => {
  const onSelect = vi.fn();
  const tree = (selectedId: string) => (
    <TreeView aria-label="Files" variant="pill" selectedId={selectedId} onSelect={onSelect}>{files}</TreeView>
  );
  const view = mount(tree('avatar'));
  click(button('Disabled'));
  click(button('Locked'));
  expectExpanded(button('Locked'), false);
  expect(onSelect).not.toHaveBeenCalled();
  click(button('Badge'));
  expect(onSelect).toHaveBeenCalledExactlyOnceWith('badge');
  expect(button('Avatar').getAttribute('aria-selected')).toBe('true');
  expect(button('Badge').getAttribute('aria-selected')).toBe('false');
  view.render(tree('badge'));
  expect(button('Avatar').getAttribute('aria-selected')).toBe('false');
  expect(button('Badge').getAttribute('aria-selected')).toBe('true');
});

it('navigates only visible enabled rows without changing selection', () => {
  mount(<TreeView aria-label="Files" defaultSelectedId="avatar">{files}</TreeView>);
  const folder = button('Buttons');
  act(() => folder.focus());
  press('ArrowDown');
  expect(document.activeElement).toBe(button('Badge'));
  press('ArrowUp');
  expect(document.activeElement).toBe(folder);
  press('ArrowRight');
  expectExpanded(folder, true);
  press('ArrowDown');
  expect(document.activeElement).toBe(button('Button'));
  press('ArrowUp');
  expect(document.activeElement).toBe(folder);
  press('ArrowLeft');
  expectExpanded(folder, false);
  expect(button('Avatar').getAttribute('aria-selected')).toBe('true');
});

it('isolates selection and disclosure IDs when two trees use the same item IDs', () => {
  const { host } = mount(
    <>
      <TreeView aria-label="First" defaultSelectedId="avatar">{files}</TreeView>
      <TreeView aria-label="Second" defaultSelectedId="avatar">{files}</TreeView>
    </>
  );
  const [first, second] = host.querySelectorAll('[role="tree"]');
  const folder = button('Buttons', first);
  const other = button('Buttons', second);
  expect(folder.getAttribute('aria-controls')).not.toBe(other.getAttribute('aria-controls'));
  click(folder);
  click(button('Icon Button', first));
  expectExpanded(folder, true);
  expectExpanded(other, false);
  expect(button('Icon Button', first).getAttribute('aria-selected')).toBe('true');
  expect(button('Avatar', second).getAttribute('aria-selected')).toBe('true');
});
