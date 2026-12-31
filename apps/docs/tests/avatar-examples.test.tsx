// @vitest-environment happy-dom
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, onTestFinished, vi } from 'vitest';
import { AvatarBasicDemo } from '../src/demos/avatar-basic-demo';
import { AvatarGroupDemo } from '../src/demos/avatar-group-demo';
import { AvatarSizesDemo } from '../src/demos/avatar-sizes-demo';
import { AvatarTriggerDemo } from '../src/demos/avatar-trigger-demo';

it('displays the full SVG set under the deployment base, including the collapsed members', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  onTestFinished(() => {
    act(() => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  });

  const assetBase = '/open-design-ui';
  act(() => root.render(
    <>
      <AvatarBasicDemo assetBase={assetBase} />
      <AvatarSizesDemo assetBase={assetBase} />
      <AvatarGroupDemo assetBase={assetBase} />
      <AvatarTriggerDemo assetBase={assetBase} />
    </>,
  ));
  const more = host.querySelector<HTMLButtonElement>('[data-slot="avatar-overflow"]')!;
  act(() => more.click());
  expect(host.querySelectorAll('[data-slot="avatar-overflow-menu"] img')).toHaveLength(2);

  const files = readdirSync(join(import.meta.dirname, '../public/assets/avatars'))
    .filter(file => file.endsWith('.svg'));
  const images = Array.from(host.querySelectorAll('img'), img => img.getAttribute('src'));
  expect(images.sort()).toEqual(files.map(file => `${assetBase}/assets/avatars/${file}`).sort());
});
