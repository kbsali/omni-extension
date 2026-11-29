import { readStorage } from '../../core/storage';
import type { OmniModule } from '../../core/types';
import Popup from './Popup.svelte';
import { countUnread } from './service';

const ntfy: OmniModule = {
  id: 'ntfy',
  label: 'ntfy',
  icon: '🔔',
  Popup,
  unread: async () => countUnread((await readStorage()).modules.ntfy),
};

export default ntfy;
