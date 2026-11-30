# Luvich — mathematical writing components

Phase 5.2. Use these in Markdown posts (or test in MDX before publication). No new dependencies.

```md
:::theorem{#rank-nullity title="Rank–nullity"}
For a linear map $T:V\to W$ with finite-dimensional $V$,

$$
\dim V=\dim\ker T+\dim\operatorname{im}T.
$$
:::

:::proof
Write the proof here. Closed by default.
:::

See [the theorem](#rank-nullity).
```

Kinds: `definition`, `theorem`, `lemma`, `proposition`, `proof`, `example`, `intuition`, `remark`, `exercise`, `experiment`, `solution`. The `experiment` block is a styled text container, not an interactive model by itself. Interactive models will be supplied separately.

Numbered kinds are numbered independently within each document, in source order; `number="2.1"` overrides the displayed number, not the counter. IDs are explicit, must be unique per page, and should stay stable for links. `title="..."` or `[label]` is optional. Use `lang="en"` / `lang="vi"` to override inherited language. `proof` and `solution` are collapsible; `open="true"` opens them initially.

Preview: `/garden/math-preview/`. The fixture lives outside `src/content/posts`, so it does not become a blog post. It is a noindex page via GardenLayout. Remove the preview page before final release if desired. Existing URLs and post files are untouched.
