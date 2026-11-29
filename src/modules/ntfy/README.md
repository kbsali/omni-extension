# ntfy Module

Lists the messages of an ntfy topic (`kbsali-all` by default) from a
self-hosted or public ntfy server.

- URLs in a message body are links; a message `click` URL shows as "Open link".
- An attachment shows as a "Download" button, or as "expired" once the server
  dropped it.
- Refresh re-polls the list.
- Messages newer than the last visit are unread: a pink edge, and an "N new"
  count next to the topic. Showing the list marks them read for the next
  visit; they stay highlighted until the popup closes.
- The unread count also shows on the toolbar icon, checked every minute by
  the background (`chrome.alarms`), and on the "ntfy" tab label, fetched when
  the popup opens. Opening the ntfy tab clears both.

## Storage shape

`ntfy: { server, topic, token, lastRead }` under the root `omni` key in
`chrome.storage.sync`. `token` is an ntfy access token (`tk_...`), empty for a
public topic. `lastRead` maps `<server>|<topic>` to the time (unix seconds)
of the newest message seen. It syncs with the other settings to every browser signed in to
the same Chrome profile.

## Flow

```mermaid
sequenceDiagram
  participant P as Popup
  participant S as ntfy server
  P->>S: GET /<topic>/json?poll=1&since=all (Bearer token)
  S-->>P: 1 JSON object per line
  Note over P: keep event "message", newest first
  Note over P: unread = time > lastRead[server|topic]
  Note over P: save lastRead = newest time, right away, clear the icon count
  P->>S: GET attachment URL (Bearer token), on Download
  S-->>P: file bytes
  Note over P: blob URL + a[download] saves the file
```

Toolbar icon count:

```mermaid
sequenceDiagram
  participant B as Background
  participant S as ntfy server
  Note over B: alarm "ntfy-unread", every minute
  B->>S: GET /<topic>/json?poll=1&since=<lastRead> (Bearer token)
  S-->>B: messages after the watermark
  Note over B: count time > lastRead, set the icon badge (99+ max)
```

## Known limitations

- Shows what the server still caches (`cache-duration`, 12 h by default).
- No live subscription: the icon count lags new messages by up to 1 minute.
- No publishing.
- Read state is a watermark per topic: no marking one message read or unread.
  A message sent in the same second as the newest one seen counts as read.
- Only `http(s)` `click` URLs are shown.
