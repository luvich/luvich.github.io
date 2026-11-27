# Luvich 2.0 — Phase 2 foundation / preview

## Run locally (macOS)

Use Node 22 and pnpm 10.29.2 (the version in the original package.json).

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:4321/garden/` for Vietnamese and `/en/` for English. `/` and all original URLs still use the original layout. The original navbar links to the preview using V2 ↗. The new layout does not use Swup; links between the old and new layouts use full page navigation. The preview routes are noindex while the original site remains authoritative. Do not publish before local verification.

```sh
pnpm check
pnpm build
pnpm preview
```

## Changes

- `src/styles/garden.css`: new layout design tokens, responsive Bento layout, focus styles, reduced-motion support, dark mode.
- `src/layouts/GardenLayout.astro`: standalone shared header/footer and VI/EN selector; system-aware initial theme and shared `theme` preference with the old layout.
- `src/i18n/garden.ts`: two typed dictionaries, locale paths, original article language fallback.
- `src/components/garden/GardenHome.astro`: bilingual preview, animated SVG motif, working shear experiment, real latest-post links from the content collection. Research and Playground are explicitly placeholders, not dead links.
- `src/pages/garden/index.astro`, `src/pages/en/index.astro`: preview routes.
- `public/favicon/lens.svg`: new favicon for preview.
- `src/components/Navbar.astro`: small link to preview (no Swup interception).
- `src/content/config.ts`: optional `translationKey` for future reviewed post pairs. Existing content remains unchanged.

## i18n policy

Vietnamese legacy URLs stay unchanged. `/en/` is a translated landing preview, not a translation of every page. English navigation can lead to Vietnamese original pages; those are identified by hreflang, and the English landing page explains that article translations are not yet available. Existing `lang` values remain valid, with Vietnamese as fallback for unlabeled posts. `translationKey` is only schema preparation; lookup, article switcher, canonical/hreflang pairs and per-language search will be implemented with the article migration. Do not make up translated articles. French/Vietnamese parallel reading is separate from interface language. The language selector navigates to distinct routes; no automatic locale redirect or saved locale is implemented yet.

Lora and Be Vietnam Pro are planned fonts but are not installed by this patch: the CSS names them with Georgia/system fallbacks, so the preview will use fallbacks unless fonts are already installed. Add self-hosted licensed web fonts (Vietnamese subsets) when the registry is available. No dependency or lockfile change.

## Verification and limitations

Original ZIP contained macOS node_modules; Linux build attempt failed before Astro compilation because @rollup/rollup-linux-x64-gnu is absent. Corepack could not download pnpm (DNS failure). The included Astro compiler was used to transform the new and changed .astro files; no diagnostics. This is not a successful site build or a visual browser test. All 8 original MD/MDX files and existing assets are byte-identical to the ZIP (see static audit). Run full check/build on Mac before Phase 3 or release.

Manual acceptance: test both routes, actual links, theme persistence across reload, system theme, keyboard navigation, reduced motion, shear slider and reset, layouts at 320/375/768/1440px, old post links and KaTeX/MDX. Verify no browser console errors. Existing Fuwari page rendering remains out of scope for the preview.
