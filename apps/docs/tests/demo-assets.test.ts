import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { ControlledForm } from '../src/demos/controlled-form';
import { BasicMentions, memberAvatars } from '../src/demos/mentions';
import { PrimaryRail } from '../src/demos/primary-rail';
import { Gallery, Review } from '../src/showcase-collection';
import { Studio } from '../src/showcase-studio';

it.each(['', '/open-design-ui'])('renders demo images under the deployment base "%s"', (assetBase) => {
  const props = { assetBase };
  const mentions = renderToStaticMarkup(createElement<typeof props>(BasicMentions, props));
  const rail = renderToStaticMarkup(createElement<typeof props>(PrimaryRail, props));
  const form = renderToStaticMarkup(createElement<typeof props>(ControlledForm, props));
  expect(mentions).toContain(`src="${assetBase}${memberAvatars.Alex}"`);
  expect(rail).toContain(`src="${assetBase}/assets/avatars/avatar-11.svg"`);
  expect(form).toContain(`src="${assetBase}/assets/blur-photo.jpg"`);
});

it('uses the same member avatars in Mentions and the showcase scenes', () => {
  const studio = renderToStaticMarkup(createElement(Studio, { mode: 'light', onTheme: () => {} }));
  const gallery = renderToStaticMarkup(createElement(Gallery));
  const review = renderToStaticMarkup(createElement(Review));
  expect(studio).toContain(`src="${memberAvatars.Mia}"`);
  expect(gallery).toContain(`src="${memberAvatars.Mia}"`);
  expect(review).toContain(`src="${memberAvatars.Alex}"`);
});
