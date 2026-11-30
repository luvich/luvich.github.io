# Phase 7.5.2C — Component Gallery

Existing dev-only route `/dev/components/` is upgraded; no public route is added. The gallery derives its 27 entries and snippets from the existing registry. Search is accent-insensitive and matches both VI/EN names and IDs. The locale selector controls inserted content, not the Studio interface. Labs use their actual embed routes; math and literature blocks use the sanitized Studio Markdown preview endpoint. The standalone page is for copy/paste into VS Code. From Studio, **Chọn từ Gallery** opens a modal and inserts the validated snippet at the end of the current selection, preserving selected text. The receiver checks origin, frame identity, active draft and snapshot; no direct repository writes or publishing occur. The existing explicit update flow and revision checks are unchanged.

## Manual checks

1. Run `pnpm dev --host 127.0.0.1 --port 4321`. Use the same address and port as before to preserve browser-local drafts.
2. Open `/dev/components/`. Search `dinh ly`, then `tensor`; switch filters. Select a theorem and change VI/EN; its actual preview should appear.
3. Select `linear-transform`, change a/b, apply, copy the Markdown and paste into VS Code. Enter a value outside [-2,2], apply: preview and copy/insert must be unavailable. Reset.
4. In `/dev/studio/`, select a private test draft or make one. Place the cursor between two paragraphs, open Gallery, select a lab and insert. Both paragraphs must remain and the new component should appear in the Studio preview. Close Gallery without inserting to test cancellation.
5. Open an existing Studio-managed article; confirm repository content remains unchanged until explicit update. Retest VS Code changes and revision conflict protection.
6. Run `node scripts/test-studio-gallery.mjs`, existing Studio tests, `pnpm check`, `pnpm build`; ensure `/dev/` is not emitted.

The original/translation tiles deliberately use the existing paired-reading template. Figures still require existing local public image paths. Gallery changes no draft or post files during patch application.
