# Phase 7.5.3 — Article history

For Studio-managed Markdown articles, use Bài viết → Mở trong Studio → Lịch sử & bản sao. Manual snapshots copy the current disk revision, not unsaved editor text. Every successful Studio update snapshots the previous article. Versions are stored under `.luvich-studio-drafts/history/<lang>/<slug>/` and excluded from Git. Existing flat UUID backups remain untouched, but are not indexed since they have no reliable article association. VS Code saves are not automatically snapshotted: take a manual snapshot before substantial edits or use Git history.

Opening a historical version creates a separate browser draft bound to the current disk revision. It does not write the article. Check the contents, save the draft to disk, and explicitly update the article to restore supported body and metadata fields; unknown frontmatter follows the current article, not the historical version. Download the original Markdown for exact source including unknown metadata. A subsequent external edit blocks the update through the existing revision check. Assets are referenced, not independently backed up; keep a separate backup of the repository and private media. No commits or pushes are performed.

Tests: `node scripts/test-studio-history.mjs`, plus previous Studio checks and `pnpm check && pnpm build`.
