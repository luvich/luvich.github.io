# Phase 5.5 — Reading navigation

- Series articles use the same ordered, translation-deduplicated chapter list as the series index. Drafts and archived articles are excluded from active series navigation.
- Related articles stay within the same world and archive status; category and shared tags influence ordering. Previous/next chapters and other translations of the current article are excluded.
- The reader stores a relative scroll fraction and timestamp under `luvich:reader:position:v1:<slug>` after scrolling inside the article. A partial position (5% to below 98%) is offered on a subsequent visit; the reader must explicitly choose Resume. Positions are approximate, especially after edits or viewport/font changes. Hash links take precedence. No cross-device sync.
- Series pages offer a link to the most recently partially read, unmarked chapter among the displayed editions. Mark-as-read remains manual and translation-key based; resetting the series checkmarks does not erase scroll bookmarks.
- A storage failure does not prevent reading. No article is added or edited by this change.

## Manual acceptance

1. Open an archived long article in `/garden/read/`, scroll to 30–60%, reload or leave and reopen it. Choose Resume; verify approximately the same content is reached. Dismiss should not move the viewport.
2. Open its end: related archived articles are listed, with no duplicate/current article. Check VI/EN and mobile.
3. On a local temporary test series with multiple published entries, verify previous/next, correct chapter ordering, language preference, and resume from the series index. Do not commit temporary posts. The actual new series are currently empty, so their chapter navigation remains hidden.
4. `pnpm check && pnpm build`; run the pure helper regression with `node --experimental-strip-types scripts/test-reading-navigation.mjs` (Node 22.6+).
