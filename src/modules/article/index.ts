import type { OmniModule } from '../../core/types';

const article: OmniModule = {
  id: 'article',
  label: 'PDF',
  icon: '📄',
  Popup: () => import('./Popup.svelte'),
};

export default article;
