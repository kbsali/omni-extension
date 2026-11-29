import { readStorage } from '../../core/storage';
import { countUnread, setBadge } from './service';

const ALARM = 'ntfy-unread';

// ponytail: polls every minute; subscribe over a WebSocket instead if 1 min
// is too slow (the service worker then has to be kept awake).
// ponytail: a check that read lastRead just before the popup marked the topic
// read can set a stale count; the next check corrects it.
export async function refreshBadge(): Promise<void> {
  try {
    await setBadge(await countUnread((await readStorage()).modules.ntfy));
  } catch (err) {
    console.error('[omni/ntfy] unread check failed:', err);
  }
}

// Alarms can be cleared on a browser restart: create it again when missing.
export function wireUnreadBadge(): void {
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM) void refreshBadge();
  });
  void chrome.alarms.get(ALARM).then((alarm) => {
    if (!alarm) {
      void chrome.alarms.create(ALARM, { periodInMinutes: 1 });
      void refreshBadge();
    }
  });
}
