import type { OmniModule } from '../../core/types';

const cookies: OmniModule = {
  id: 'cookies',
  label: 'Cookies',
  icon: '🍪',
  Popup: () => import('./Popup.svelte'),
  shortcut: {
    commandName: 'open-cookies',
    description: 'Open cookies editor',
    suggestedKey: 'Ctrl+Shift+Comma',
    onInvoke: (ctx) => ctx.openPopupFocusedOn('cookies'),
  },
};

export default cookies;
