# Phase 7.5.2B — Hybrid Authoring

VS Code is the primary editor; Markdown in `src/content/posts/` is the website source. Studio remains a local visual assistant. Browser drafts are private working copies, not canonical articles. The local publishing API is unchanged except for returning paths/reader links through the existing same-origin loopback POST gate.

- Studio has separate Bản nháp and Bài viết panels, repository search, VS Code links and copy-path fallback. Safari may ask to open VS Code. Legacy/MDX remain VS Code-only.
- Open a repository article to edit a linked working copy. The state checks on focus, every 10 seconds while visible, and manually. An external revision change blocks Studio update; the server checks again before writing. Opening the latest disk copy retains the older browser draft, and reuses an identical linked copy where possible. No automatic merging. A simultaneous write in another process between final hash check and rename is not excluded by this mechanism.
- Select a template before + Mới. Use Sao chép cú pháp for the selected component; the full gallery is a later phase. VS Code workspace snippets: `luvich-linear`, `luvich-geometry`, `luvich-definition`, `luvich-math` (if suggestions aren't shown, use Insert Snippet from the command palette).
- Local update requires saving the current draft to disk first; then explicit confirmation. It preserves prior article backup. No Git commit/push, deployment or deletion is automatic.

## Manual acceptance

1. Open `/dev/studio/` at 127.0.0.1:4321. Switch to Bài viết, search Test Publishing. Open in Studio. Confirm the VS Code text is present and the mode says repository. Check VS Code link and reader link.
2. Add a test sentence in Studio. Save private draft to disk, then update article. Check reader and VS Code. Verify backup path displayed.
3. Edit the same file in VS Code and save. Return to Studio and click Kiểm tra thay đổi. Confirm the warning and disabled update button. Open latest disk copy. Confirm old draft retained and new content visible.
4. Create a separate template draft. Copy component syntax, paste into a scratch Markdown file in VS Code. Do not publish scratch content or personal photos.
5. Run `pnpm check && pnpm build` and ensure development endpoints/drafts are not shipped. This patch was built against a reconstructed source subset; full project and browser acceptance are on the actual Mac.
