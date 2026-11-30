import type { OmniModule } from '../../core/types';

const emoji: OmniModule = {
  id: 'emoji',
  label: 'Emoji',
  icon: '😀',
  Popup: () => import('./Popup.svelte'),
  shortcut: {
    commandName: 'open-emoji',
    description: 'Open emoji picker',
    suggestedKey: 'Ctrl+Shift+L',
    onInvoke: (ctx) => ctx.openPopupFocusedOn('emoji'),
  },
};

export default emoji;
