# ADR-0249 — An SVG's internal ids are per instance

**Status**: accepted (product bug report on 0.188.0, 27 Nov. 2026). Amends ADR-0005 (module artwork generation).

## Context

The generator namespaced module artwork ids per **module**: `ds-mod-illustration-yield-mask0_…`. That keeps two
different modules from cross-wiring, but the same module drawn twice still has one id twice. This is the case on every
module page: the rail draws the module, and so does the bar's mark.

`mask="url(#…)"` resolves to the **first** element with that id in the document. If that first copy sits in a
`visibility: hidden` subtree, its mask paints empty, and every copy that points at it disappears. The folded part of
`SideNavGroup #more` (ADR-0248) is such a subtree. Result: for any module kept under a folded « Plus de modules », the
bar's mark was empty. etolbi patched it with `visibility: visible` on the masks.

## Decision

**Every id an SVG defines for itself is bound to the instance**: in the `id`, and in each `url(#…)` that points at it.

- **`ModuleIcon`** (both variants, all twelve drawings) is generated, so the fix is in `generate-module-art.mjs`.
  - Every referenced id becomes `` :id="`…-${uid}`" ``, and every attribute holding a `url(#…)` becomes a binding to
    the same id. Today that is `mask` (4) and `clip-path` (12).
  - The generated SFC gains `const uid = useId()`.
  - Ids that nothing references are Figma's layer names (`Vector`, `Group_2`, `Module=Yield`). They are dropped:
    repeated on every instance, they were invalid HTML too.
- **`measure-module-art.mjs`** reads the generated SVG to rasterise it. It now writes the bindings back as one static id.
  `--check` still reports every drawing centred within ±0.5px.
- **`mapGlyph`**'s `lift` filter (drawn only for a selected glyph) takes a counter: `ds-map-glyph-lift-N`. Its markup
  is also inlined, by `MapGlyphMark` and `MapCluster`.
- **Already per instance**: `BrandPattern`, `TolbiAiSpark` and `ViewGlyph` (all through `useId()`). `ModuleIconStack`
  renders `ModuleIcon`, so it inherits the fix.
- **Not concerned**: `Logo`'s SVGs are `<img>` sources, each its own document. `CreditCoins` is a PNG.

## Measured

On the `ModuleIcon` stories and the stacked rail: 0 duplicate ids, 0 `url(#…)` pointing at nothing. With the first copy
of a module set to `visibility: hidden`, the second still paints (154 inked pixels in its 20 × 20 box).

## Consequences

- etolbi deletes its `.ds-side-nav-group__more mask { visibility: visible }` override.
- A new drawing that defines its own ids goes through `useId()` from the start. A generator emits the binding; it never
  writes a static id.
