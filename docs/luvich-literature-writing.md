# Literary writing (Phase 5.3)

Use Markdown directives in articles. Four colons enclose a parallel passage; each nested panel uses three colons. Set `lang` for screen readers and `title` for visible language names.

```md
::::parallel{#passage-1 title="A passage" source="Author, work, edition, page"}
:::original{lang="fr" title="Français"}
Original text here.
:::

:::translation{lang="vi" title="Tiếng Việt"}
Translation here.
:::
::::

:::translation-note{title="A translation choice"}
Explain the choice here.
:::

:::literary-quote{source="Author, work, edition, page"}
A short quotation here.
:::

:::literary-commentary{title="Close reading"}
Commentary here.
:::
```

The comparison controls are native radio inputs, scoped to each passage. Both panels are visible by default, stacked on narrow screens. If CSS `:has()` is unavailable, both remain visible; no JavaScript is required. A malformed parallel block preserves its text without offering a mode switch. Use explicit unique IDs for references. Labels follow the surrounding language (VI/EN); panel `lang` is independent of the interface language. Cite sources and verify rights for original text and translations before publishing. Source fields are plain text, not HTML. No draft or published post has been created. Preview `/garden/literature-preview/` is outside the post collection, noindex through GardenLayout. Markdown is the tested authoring path; validate MDX separately.
