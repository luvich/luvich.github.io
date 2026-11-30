# Phase 6.4 — Interactive Figures

Use the existing `::lab` directive with either `figure` or `image-compare`.

```md
::lab{kind="figure" lang="vi" src="/images/luvich-figures/square.svg" alt="Hình vuông" title="Khám phá hình vuông" hotspots="37.5:72.2:Gốc tọa độ:Hai vector cùng xuất phát từ đây"}

::lab{kind="image-compare" lang="en" src="/images/luvich-figures/square.svg" after="/images/luvich-figures/shear.svg" alt="Square" afterAlt="Sheared parallelogram" beforeLabel="Before" afterLabel="After"}
```

- Image paths are root-relative under public/images, public/garden/art or public/garden-art; ASCII filename components with letters, digits, `_` and `-`, supported extensions png/jpg/jpeg/webp/avif/svg. No external URL, traversal, query or fragment. Use trusted local assets. Descriptive alt text is required for both images.
- Hotspots use `x:y:label:note`, with `|` between entries. Coordinates are percent from left/top (0–100, one decimal allowed); up to six entries, label up to 40 characters and note up to 120. No `:` or `|` within labels/notes. Text is plain, not HTML or Markdown.
- Zoom 100–200%; scroll the viewport to pan. The comparison boundary reveals the before image on the left and after image on the right. Both must have matching aspect ratios (within 1%) and be aligned by the author. No automated registration. Reset restores zoom, scroll, selection and boundary.
- The example SVGs are test diagrams, not new articles. Visit Developer Hub → Interactive Figures (section 10). Validate with `node scripts/test-interactive-figures.mjs`, `pnpm check` and `pnpm build`. Restart dev after applying the patch.
