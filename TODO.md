# TODO

## Tab order - [ ] Kevin: reload the extension, check the popup opens on ntfy, tabs in order ntfy, Emoji, PDF, Dark, Cookies - [x] 2026-12-14 Tabs reordered, ntfy is the default tab (feat/tab-order)

## Shortcut hints

- [ ] Kevin: reload the extension, check the bound key under the Dark, Cookies and Emoji tabs and the key legend at the bottom of the emoji picker
- [ ] **~** Tabs show the bound shortcut (`chrome.commands.getAll`), emoji picker shows its keys (feat/shortcut-hints)

## ntfy module

- [x] 2026-11-29 Kevin: pick the read/unread design: watermark per topic
- [ ] Kevin: reload the extension, open the ntfy tab twice, check the "N new" count and highlight on the 1st visit only
- [ ] **~** Unread messages: per-topic `lastRead` watermark, highlight and "N new" count (feat/shortcut-hints)
- [x] 2026-11-30 Toolbar icon count fixed: the service worker crashed at load (Svelte via the registry), popups now lazy-loaded (fix/sw-crash-badge)
- [x] 2026-11-30 Unread count on the toolbar icon (1 min alarm, `since=` poll) and on the ntfy tab label (feat/shortcut-hints)
- [x] 2026-11-30 Kevin: reload the extension, send a message to the topic, check the icon count within 1 min and the tab label count, both cleared once the ntfy tab is opened
- [ ] Kevin: open the ntfy tab, Settings, enter the self-hosted server URL and access token
- [x] 2026-11-23 ntfy tab lists a topic's messages, links clickable, attachments downloadable (feat/ntfy-module)

## PDF (article export) module

- [x] 2026-11-25 Kevin: reload the extension, export the Le Télégramme Beyou article, check the PDF (full subscriber text, photos)
- [x] 2026-11-25 Kevin: reload the extension, re-export the article, check the new sans-serif layout and the toolbar icon
- [x] 2026-11-25 Kevin: pick the icon: c-orbit kept
- [x] 2026-11-25 PDF tab exports the current page's article through the print dialog (feat/article-pdf)
- [x] 2026-11-25 Sans-serif (Inter) layout, cleaner extraction, extension icon (feat/article-pdf)

## Dependencies

- [x] 2026-11-25 typescript 7: svelte-check `--tsgo`, with TS 6 kept next to `@typescript/native` (TS 7)
- [x] 2026-11-25 Majors: @crxjs/vite-plugin 3, emojibase-data 18, happy-dom 21
- [x] 2026-11-25 Bump minor and patch dependencies; the 4 majors skipped again
- [x] 2026-11-23 Bump in-range and minor dependencies (#67)
