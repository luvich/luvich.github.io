# Phase 6.5 — Component Library

Open `/dev/` → Component Library, or `/dev/components/` while running Astro dev. Both routes are registered only in dev. No articles are created or published.

The catalog lists 10 labs, 11 mathematics blocks and 6 literary blocks. Search or filter the catalog; select VI/EN, change lab fields, press Update Preview, then copy Markdown. Lab preview and Markdown compilation use the same validators. The four fixed labs have no author parameters. Original/translation entries provide a full parallel-reading template. Text blocks link to existing preview pages rather than dynamically rendering user-authored Markdown. The library does not write files or upload images.

The iframe repair observes the embedded main element directly in the same-origin child document, preserves fallback height while figure images load, and hides Astro's dev toolbar on embed routes. Verify both comparison figures in section 10 of `/garden/interactive-preview/`, including 200% zoom and reset. Check on Safari and phone, and ensure controls are not clipped. Open separately is still available.

Run `node scripts/test-component-library.mjs`, `node scripts/test-developer-hub.mjs`, `pnpm check`, `pnpm build`. Ensure `dist/dev/index.html` and `dist/dev/components/index.html` are absent. The tests require Node with TypeScript stripping (Node 25, or Node 22 with `--experimental-strip-types`).
