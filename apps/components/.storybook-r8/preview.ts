import './r8-regular.css';
import '../src/tokens/tokens.css';
import { createElement as h } from 'react';
import type { Preview } from '@storybook/react';
import guestBase from '../../stays/src/index.css?inline';
import guestSite from '../../stays/src/pages/stay.css?inline';
import guestPages from '../../stays/src/pages/r6.css?inline';

const preview: Preview = {
  parameters: {
    layout: 'fullscreen', backgrounds: { disable: true },
    options: { storySort: { order: ['Guest site', ['Shared', 'Home', 'Listing Detail', 'Booking'], 'R8', ['Button', 'Listing Card']] } },
  },
  decorators: [(Story, context) => {
    if (!context.title.startsWith('Guest site/')) return h(Story);
    return h('div', { className: 'stay-app', 'data-guest-story': context.id },
      h('style', null, guestBase + '\n' + guestSite + '\n' + guestPages),
      h('main', { className: 'shell', style: { width: 'min(92%, 1280px)', maxWidth: context.parameters.guestWidth ?? 1280 } }, h(Story)));
  }],
};
export default preview;
