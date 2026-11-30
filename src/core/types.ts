import type { Component } from 'svelte';

import type { CookiesStorage } from '../modules/cookies/storage';
import type { EmojiStorage } from '../modules/emoji/storage';
import type { NtfyStorage } from '../modules/ntfy/storage';

export type Mode = 'dark' | 'light' | 'default';

export interface DarkStorage {
  defaultMode: 'dark' | 'light';
  brightness: number; // 0.5..1.0
  sites: Record<string, Mode>; // eTLD+1 → explicit override
}

export interface OmniStorage {
  version: 1;
  modules: {
    dark: DarkStorage;
    cookies: CookiesStorage;
    emoji: EmojiStorage;
    ntfy: NtfyStorage;
  };
}

export interface ShortcutCtx {
  getStorage: () => Promise<OmniStorage>;
  writeStorage: (next: OmniStorage) => Promise<void>;
  getActiveTab: () => Promise<chrome.tabs.Tab | undefined>;
  openPopupFocusedOn: (moduleId: string) => Promise<void>;
}

export interface OmniShortcut {
  commandName: string;
  description: string;
  suggestedKey: string;
  onInvoke: (ctx: ShortcutCtx) => Promise<void> | void;
}

export interface OmniModule {
  id: string;
  label: string;
  icon: string;
  // Lazy: the service worker imports the registry too, and evaluating Svelte
  // there throws (`window is not defined`), killing every listener.
  Popup: () => Promise<{ default: Component }>;
  shortcut?: OmniShortcut;
  // Count shown on the module's tab until the tab is opened.
  unread?: () => Promise<number>;
}
