# Phase 6.1 — Configurable Math Labs

Two new reusable labs use the existing iframe pipeline. No new dependencies or published posts.

```markdown
::lab{kind="linear-transform" lang="vi" a="1" b="0.5" c="0" d="1"}
::lab{kind="quadratic" lang="en" a="1" b="0" c="-1"}
```

All parameters are optional, numeric, between -2 and 2 inclusive in tenths. Unknown parameters for these two labs and invalid values in Markdown fail compilation. Direct URL query values are validated with per-field fallback. Reset restores authored values, not a universal default. Existing four lab kinds remain compatible. Linear metrics use exact integer tenths for rank and determinant. Quadratic roots count distinct real roots (including infinity for zero polynomial); degree is undefined for zero polynomial. Plot shows the window [-5,5] on both axes, so roots or vertex can lie outside it.

## Check

1. `node scripts/test-configurable-labs.mjs`
2. `pnpm check && pnpm build`
3. Open `/dev/` and select Configurable Math Labs; scroll to sections 6–7 of the interactive preview.
4. First matrix starts with determinant 1, second -1. Change the first; second stays unchanged. Select rank 1, reflection, reset, and set all entries to zero (rank 0).
5. Quadratic starts at x²−1 (delta 4, two roots). Set c=0 (one root), c=1 (no roots), a=0 (linear or constant), and reset. Set a=b=c=0 (infinitely many roots, degree undefined).
6. Check keyboard, phone layout, iframe resizing, and Open separately preserving initial parameters.

Limit: fixed coordinate window; predefined numeric models, no arbitrary expressions, no 3D engine changes. These components use SVG for mathematical precision rather than CGI. No changes to existing article source or production routing except four new embed routes.
