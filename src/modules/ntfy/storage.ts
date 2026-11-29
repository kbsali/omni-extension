export interface NtfyStorage {
  server: string;
  topic: string;
  token: string; // ntfy access token (tk_...), empty for a public topic
  // "<server>|<topic>" -> time (unix seconds) of the newest message seen
  lastRead: Record<string, number>;
}

export const NTFY_DEFAULTS: NtfyStorage = {
  server: 'https://ntfy.sh',
  topic: 'kbsali-all',
  token: '',
  lastRead: {},
};
