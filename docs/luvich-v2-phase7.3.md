# Phase 7.3 — Local draft library

- The old `luvich:studio:draft:v1` value is copied into `luvich:studio:library:v1` on first successful save; the old key is not deleted or changed. Use the same browser and origin (`http://127.0.0.1:4321`) as before.
- The sidebar filters drafts by title, slug, description, translation key, language and existing series. New draft preserves the current one. Deletion requires confirmation and cannot remove the last draft.
- The translation button creates a blank opposite-language draft sharing the translation key, category, series, order, planned date and cover. It does not translate text. Duplicate translation keys are flagged, not silently paired.
- JSON backup includes the draft records, not the media binaries; restore UI is not included. Individual Markdown exports still have `draft: true`. Media files remain in the private local store. No repository write or publication.
- The library has a limit of 100 drafts, subject to browser storage quota. When saving fails, switching and deletion stop; export the current Markdown or JSON backup. Concurrent tab changes are detected before writing (not a transactional multi-tab lock); use one editing tab.
- The metadata panel collapses; editor/preview modes and focus mode reduce scrolling. The split editor stays sticky on wide screens, and panels stack on small screens.

## Validation

Run `node scripts/test-studio-library.mjs`, `node scripts/test-studio.mjs`, `node scripts/test-studio-media.mjs`, `node scripts/test-developer-hub.mjs`, `pnpm check` and `pnpm build`. Then start `pnpm dev --host 127.0.0.1`. Verify migration with the current draft, independent drafts, refresh, translation link, media and JSON download on Safari. Do not clear browser storage. The existing browser-origin data is not synchronized across devices.
