# Phase 5.4 — Interactive Storytelling

In a Markdown article, use a standalone leaf directive (blank lines before and after):

```md
::lab{kind="tensor" lang="vi"}
```

Allowed kinds: `tensor`, `determinant`, `matrix-completion`, `lights-out`.
Languages: `vi`, `en`; if omitted uses Markdown frontmatter lang when available, otherwise vi. Prefer explicit language in MDX. The embed is an isolated same-origin static page, loads lazily and offers an open-separately link. Each occurrence has independent state, including repeated labs. No external URL or arbitrary script is accepted. Changing dimensions of tensors, defining custom charts and embedding arbitrary author-created simulations are future work.

Test `/garden/interactive-preview/`, including both determinant instances, keyboard controls, touch and opening separately. Old `/posts/` routes also have the embed CSS and resize listener. Without JavaScript there is static content and a notice, and the default iframe height allows scrolling.
