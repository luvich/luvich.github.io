# Phase 7.5.2A — Article Management

VS Code remains the main authoring tool. The repository is canonical; the browser editor is optional.

- Run `pnpm dev --host 127.0.0.1 --port 4321` and open `/dev/studio/`.
- The sidebar lists Markdown/MDX files. Compatible published `src/content/posts/studio/{vi,en}/<slug>.md` files can be opened as new linked browser drafts. Other files are listed with a copy-path action for VS Code. Existing browser drafts are not replaced.
- To update a linked article, save the current draft to disk, then explicitly confirm **Cập nhật bài viết**. A revision hash is checked against the actual Markdown before writing; if VS Code modified it, open the latest version as a separate draft and merge manually. Do not discard the previous browser draft.
- Keep the article slug and language fixed when editing; use VS Code for advanced frontmatter, custom covers, raw HTML, MDX, older formats and file moves. Unchanged frontmatter is preserved byte-for-byte; changed supported fields are merged through a YAML document, retaining other fields. YAML formatting may change when metadata changes.
- Each successful update creates a private previous-version Markdown file under `.luvich-studio-drafts/history/` (ignored by Git). The UI displays its path. No history or restore UI yet. Backups do not include image files; public assets are retained, and newly promoted assets are rolled back on ordinary write failure. Revision checks cannot provide an OS-level compare-and-swap against an external editor writing at the exact same instant; do not save the same file in both editors simultaneously.
- For VS Code, open the same Markdown file, save it, and read its actual page in the Astro dev server. Reopen from the Studio repository list before editing again. No automatic Git commit, push, or deploy.
- Do not publish personal or test images; use a disposable fixture. Remove test articles before release.

Test: `node scripts/test-studio-articles.mjs`, `node scripts/test-studio-publish.mjs`, `node scripts/test-studio-library.mjs`, `node scripts/test-studio-media.mjs`, `node scripts/test-studio.mjs`, `pnpm check`, `pnpm build`.
