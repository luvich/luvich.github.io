# Luvich 2.0 — official website migration

- `/` is the Vietnamese home; `/en/` is the English home.
- Existing `/posts/.../` URLs now render GardenReader, preserving the original pathname for RSS and Giscus comments.
- `/garden/` is the compatible Vietnamese home alias, canonical `/`, noindex.
- Existing `/garden/read/.../` and `/en/read/.../` are reading aliases, canonical to the original article and noindex. Only actual paired translations receive article hreflang.
- `/garden/{section}/` and `/en/{section}/` are official bilingual sections. Search, Lab embeds and development previews remain noindex. Dev routes are not emitted.
- Legacy archive, about, topic and numbered pagination routes are retained for compatibility.
- Studio remains local. The release guard still forbids authoring-only bundles.

Run all test scripts, `pnpm check`, `pnpm build`, and `node scripts/audit-production.mjs --strict`. Preview locally before merging or pushing. Check Giscus comments on the original article pathname after deployment. The old UI is recoverable through the `v2.0.0-rc.1` Git tag.
