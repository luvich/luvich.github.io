# Phase 6.3 — Geometry Lab

Open Developer Hub, select **3D Geometry Engine**, or visit `/garden/interactive-preview/` and scroll to section 9. This is an orthographic SVG representation of real 3D coordinates, not a WebGL renderer. The plane passes through the origin, with normal `n`; `p = v - (v·n)/(n·n) n`. The displayed normal arrow is normalized to a constant visual length. The white dashed segment is the residual. A zero normal entered interactively is explicitly undefined; the author configuration rejects it.

```md
::lab{kind="geometry-3d" lang="vi" x="1.5" y="1" z="2" nx="0" ny="0" nz="1"}
```

All six numeric parameters are optional and use the range [-2,2], step 0.5. VI/EN supported. Each embedded instance is independent. Reset restores the author's configuration and initial camera. Drag rotates the view; camera sliders are keyboard-accessible alternatives. On touchscreens scroll outside the drawing area. Plane presets XY, XZ, YZ set the normal only.

Checks: `node scripts/test-geometry-lab.mjs`, `node scripts/test-interactive-charts.mjs`, `node scripts/test-configurable-labs.mjs`, `pnpm check && pnpm build`. Try presets, normal zero, reset, camera drag, keyboard, mobile and two independent embeds. No published posts are added or modified.
