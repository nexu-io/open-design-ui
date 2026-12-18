import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { ControlledForm } from '../src/demos/controlled-form';
import { BasicMentions } from '../src/demos/mentions';

it.each(['', '/open-design-ui'])('renders demo images under the deployment base "%s"', (assetBase) => {
  const props = { assetBase };
  const mentions = renderToStaticMarkup(createElement<typeof props>(BasicMentions, props));
  const form = renderToStaticMarkup(createElement<typeof props>(ControlledForm, props));
  expect(mentions).toContain(`src="${assetBase}/assets/avatar-default.png"`);
  expect(form).toContain(`src="${assetBase}/assets/blur-photo.jpg"`);
});
