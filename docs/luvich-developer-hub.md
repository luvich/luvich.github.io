# Phase 5.6 — Reading Polish & Developer Hub

Run `pnpm dev --host 0.0.0.0` and open `/dev/` on the port Astro prints. A Dev link is shown in the Garden desktop and mobile navigation only in development. The route is injected only for Astro's `dev` command; it lives outside `src/pages` and must not appear in production builds. This is a development convenience, not authentication; a LAN-accessible dev server is accessible to peers on that network.

The hub links to VI/EN worlds, preview fixtures and existing archived articles. Checklist marks are manual and local to the browser, not automated test results. No new articles are created. The existing fixture routes remain unchanged.

Reader improvements: focus mode pauses hidden atmosphere animations, mobile reading percent remains visible, sticky toolbar size drives heading anchor offset, larger mobile TOC links, and print hides site chrome.

Verification: `pnpm check && pnpm build`, `test ! -e dist/dev/index.html && echo "Developer Hub excluded"`. In dev, open `/dev/` and test links and checklist persistence. Use a fresh tab or explicit link to test reading resume rather than browser Back. Test iPhone and Safari separately.
