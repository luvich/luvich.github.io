# Phase 6.2 — Interactive Charts

Use `::lab{kind="chart" lang="vi" mode="line" data="0:2,1:4,2:3" title="Ví dụ" xLabel="Bước" yLabel="Giá trị"}`.

Modes: line, bar, scatter. Data consists of 2–30 numeric x:y pairs separated by commas. Decimal point only, up to five integer digits and four fractional digits. Line and bar x values must be strictly increasing; scatter allows repeats. Bar charts include zero on the y-axis and use numeric x spacing. Labels are plain text, at most 80 characters. The selected point is highlighted; buttons and range control support keyboard and touch. The data table retains exact input numbers. Each internal iframe has independent state. Charts need JavaScript; this is not a plotting language or CSV importer.

Developer Hub > Interactive Charts > section 8 of the interactive preview. Three illustrative charts (not research data). No new posts or dependencies.

Tests: `node scripts/test-interactive-charts.mjs`, `node scripts/test-configurable-labs.mjs`, `pnpm check && pnpm build`. On older Node 22 versions, use `--experimental-strip-types` for the Node scripts.
