import type { NtfyStorage } from './storage';

export interface NtfyAttachment {
  name: string;
  url: string;
  type?: string;
  size?: number;
  expires?: number; // unix seconds
}

export interface NtfyMessage {
  id: string;
  time: number; // unix seconds
  event: string;
  title?: string;
  message?: string;
  click?: string;
  attachment?: NtfyAttachment;
}

export type TextPart = { text: string } | { url: string };

const URL_RE = /https?:\/\/[^\s<>"']+[^\s<>"'.,;:!?)\]]/g;

function authHeaders(token: string): HeadersInit {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

type Topic = Pick<NtfyStorage, 'server' | 'topic'>;
type Connection = Topic & Pick<NtfyStorage, 'token'>;

const serverBase = (server: string): string =>
  server.trim().replace(/\/+$/, '');

// since: unix seconds; 0 asks for everything the server still caches.
export function topicUrl({ server, topic }: Topic, since = 0): string {
  return `${serverBase(server)}/${encodeURIComponent(topic.trim())}/json?poll=1&since=${since || 'all'}`;
}

// Key of a topic in NtfyStorage.lastRead.
export function readKey({ server, topic }: Topic): string {
  return `${serverBase(server)}|${topic.trim()}`;
}

// Moves the topic's watermark to its newest message, never backwards (the
// server may already have dropped what was seen).
// ponytail: time is in seconds, so a message sent in the same second as the
// newest one seen counts as read; store the id too if that ever shows.
export function markRead(
  lastRead: NtfyStorage['lastRead'],
  key: string,
  messages: readonly NtfyMessage[]
): NtfyStorage['lastRead'] {
  const newest = Math.max(lastRead[key] ?? 0, ...messages.map((m) => m.time));
  return { ...lastRead, [key]: newest };
}

// The poll endpoint answers with one JSON object per line; keepalive and
// open events are dropped. Newest first.
export function parseMessages(body: string): NtfyMessage[] {
  return body
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => JSON.parse(line) as NtfyMessage)
    .filter((m) => m.event === 'message')
    .sort((a, b) => b.time - a.time);
}

export async function fetchMessages(
  settings: Connection,
  fetchFn: typeof fetch = fetch,
  since = 0
): Promise<NtfyMessage[]> {
  const res = await fetchFn(topicUrl(settings, since), {
    headers: authHeaders(settings.token),
  });
  if (!res.ok) throw new Error(`ntfy answered ${res.status} ${res.statusText}`);
  return parseMessages(await res.text());
}

// Fetching the file and saving a blob URL makes the browser download it
// instead of opening it, and sends the token for a protected server.
export async function downloadAttachment(
  att: NtfyAttachment,
  token: string,
  fetchFn: typeof fetch = fetch
): Promise<void> {
  const res = await fetchFn(att.url, { headers: authHeaders(token) });
  if (!res.ok) throw new Error(`download failed: ${res.status}`);
  const href = URL.createObjectURL(await res.blob());
  const a = document.createElement('a');
  a.href = href;
  a.download = att.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 10_000);
}

// Asks only for what came after the watermark, then filters again: the
// server's `since` bound may be inclusive.
export async function countUnread(
  settings: NtfyStorage,
  fetchFn: typeof fetch = fetch
): Promise<number> {
  const since = settings.lastRead[readKey(settings)] ?? 0;
  const messages = await fetchMessages(settings, fetchFn, since);
  return messages.filter((m) => m.time > since).length;
}

export function badgeText(count: number): string {
  if (count <= 0) return '';
  return count > 99 ? '99+' : String(count);
}

export async function setBadge(count: number): Promise<void> {
  await chrome.action.setBadgeBackgroundColor({ color: '#e4205f' });
  await chrome.action.setBadgeText({ text: badgeText(count) });
}

export function splitLinks(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;
  for (const match of text.matchAll(URL_RE)) {
    const start = match.index;
    if (start > last) parts.push({ text: text.slice(last, start) });
    parts.push({ url: match[0] });
    last = start + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

export function formatSize(bytes?: number): string {
  if (bytes === undefined) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function isExpired(att: NtfyAttachment, nowMs = Date.now()): boolean {
  return att.expires !== undefined && att.expires * 1000 < nowMs;
}
