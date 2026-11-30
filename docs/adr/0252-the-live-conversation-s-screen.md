# ADR-0252 — The live conversation's screen, and a danger a button wears at rest

**Status**: accepted (design owner, 30 Nov. 2026). ADR-0251 brought the *entry*; the screen it opens
was still drawn entirely in the product (etolbi, `tolbi-ai/live.vue`). This brings the screen in.

## Context

The screen sits in `TolbiAiPanel`'s default slot, in place of the thread and the composer, under the
head the panel keeps. The product's version had an orb in a gradient with a glow — against the
charter — a state line above it, the spoken phrase below, and a row of four 48px discs with a word
under each.

The brief asked for a component driven by props, with no session. Before writing it we benchmarked
the pattern, which changed three of its decisions.

## The benchmark

Six references, decomposed frame by frame and **measured**, not described (ADR-0065's method):

| reference | where the state word sits | its contrast | register |
|---|---|---|---|
| Elia · *Voice Agent Orb* | above the sign | **2.96:1** | « Listening », no ellipsis |
| Jakub Antalik · *Voice library* (2 543 ♥) | in the box, in the placeholder's slot | **4.09:1** | « Listening… » |
| a_cucos · dictation | in the box, in the placeholder's slot | **4.41:1** | « Listening… » |
| sarsanedas_ · *Thinking states* (417 ♥) | **under** the sign | 21:1 — the only text on screen | « Accelerating… » |
| builtbysasha | above the wave | — | « Listening… » |
| Elia · loading screen | under the mark | — | « Waiting for size » |
| **the product, before** | above | **7.69:1** | « Je vous écoute », no ellipsis |

Three findings, and none of them was visible from one reference:

1. **Nobody writes the state word in the body ink.** Wherever it shares a page with other words it
   recedes. Ours was the outlier of the series.
2. **The ellipsis is near-universal** on an ongoing state — three of four. Without it the word reads
   as a fixed title rather than something happening.
3. **Two of the six have no state line at all.** The word stands where the phrase will be written and
   the phrase replaces it.

## Decision

### One text slot, three inks

There is **no separate state line**. The middle band carries, in order:

| | what is written | ink |
|---|---|---|
| nothing said yet | the phase's word, with its ellipsis | `text-placeholder` |
| someone is speaking | `caption.settled` / `caption.pending` | `text-strong` / `text-placeholder` |
| thinking | the last caption **stays**, dimmed | — |

So **`phase` and `caption` are not two displays**: when `caption` is empty, the phase writes itself.
That is the third finding, applied — and it is the same ink ladder as the transcript's two inks,
extended by one rung.

**Confirming a word is a colour change, never a re-layout**, so nothing jumps while recognition
firms up. Three independent references converge on it; the provisional tail is already in place and
only turns.

While it thinks, the question **stays, dimmed**. The two references that share a slot drop it;
rendered on a 376px panel, dropping it leaves nothing saying what Tolbi is working on. Elia's rule
wins on the render.

**The speaker is never named.** Place and timing say it, as in every reference; a line spent on
« Vous » / « Tolbi AI » on a 376px panel says what the turn already says.

The phrase is **`heading-xl` (24px)**, centred in its band. Measured, anchoring it to the bottom
keeps the last line **still (0px of travel against 32px centred)** while speech arrives — the eye
that follows the words does not have them slide away. The owner chose centred anyway, to fill the
band; the measurement is recorded here because it will come back the first time someone reads a long
dictation.

### The sign

A fragment shader, in **raw WebGL, no library**: one quad, no scene, no camera, no geometry, and
ADR-0006 says the package ships no rendering engine. Three.js would buy materials and environment
maps the drawing does not use.

It **departs from the charter** — gradient and glow — the way ADR-0063 (the awakening), ADR-0068
(the passing light) and ADR-0236 (`ViewGlyph`'s gradient) did, and like them it is accepted as its
own exception, named as one.

Its inks are **read off the cascade** (`--ds-color-brand-700/500/300/100`, `--ds-color-accent-400`),
never imported: `no-token-js-import` allows only `easing` and `cubicBezier` (ADR-0019, ADR-0032), and
reading the computed value is what keeps a theme switch reaching them. They are **primitives with
named suppressions** — categorical inks, « this one is Tolbi green » — exactly as `TolbiAiSpark`'s
are (ADR-0010's categorical clause, ADR-0056). A canvas is told nothing when the theme changes, so
it looks again every fifteen frames.

Its grammar is **measured on the reference**, 30 fps over 325 frames:

| phase | body (mean) | halo |
|---|---|---|
| ready | 266px | ≈ none |
| listening | 285px (+7 %) | up to 1.26 × the body |
| **thinking** | **251px (−12 %)** | falls back to the body |
| speaking | 282px | 1.16 × |

> **The body says who has the floor, the halo says the level** — and `thinking` is the one phase that
> **shrinks**: the sign steps back while it works, which is the opposite of what one would draw.

And the halo is **not a glow**. The radial profile over the listening phase puts the maximum at +24,
+30, +12, +6, +30, +12, +18, +24, +6, +18, +30 px in succession: a ring is **born at the body's
edge** on a loud syllable, **travels outward at 0.21 R per second** and dies in ~1.6 s — at 1.33 R,
which *is* the « halo at 1.26 × » of the first table. It was the wave at the end of its run. Under
the rings sits a permanent soft veil (10 % off the ground at the edge, 1 % by 0.4 R).

The body is a **membrane**: peak-to-peak deviation from a circle runs **4.2–5.6 % at rest and bosses
to 8.7 %, then 19.4 %, on exactly the frames where a ring is born**. The deformation and the emission
are one event.

`connecting` is its own phase: body 0.9, speed 0.12, **no halo** — the sign is there and has nothing
to say yet, which is not `thinking` (that withdraws from something).

A halo takes whichever brand step **moves away from the ground** (`brand-700` in light, `brand-300`
in dark): a translucent green went the wrong way on white. The accent rides its **own noise channel,
laid after the shading** — on the field's own bright lobes it was painting yellow onto near-white and
never showed.

### The commands

**Three: write, microphone, end.** The subtitles are **always on** — the toggle is deleted, so there
is no `captions` and no `captionsAvailable` in the API. It is the one function of the product's
four-disc row that is really removed, and deliberately: there is no moment anyone wants the words
hidden.

The row is **made of catalogue components** — three `IconButton size="lg"` (48, glyph 20) and the
word under each. Only the label and the column are the component's. Drawn by hand the disc measured
**50px instead of 48**, which is ADR-0039's defect reproduced in an hour: a box is declared, in
`border-box`.

### `IconButton` gains `variant="danger"`

The error **tint** worn at rest — `bg-error-subtle` / `text-on-error-subtle`, measured **6.05:1** —
mirroring `primary` on the other tone. The distinction that has to survive this ADR:

> **The variant is the fill a button wears at rest; the tone is how a destructive action behaves on
> approach.** `tone="danger"` stays neutral at rest for a trash repeated down a table (ADR-0112);
> `variant="danger"` is the single way out of a composite.

A **solid error fill is deliberately absent**. Measured, `bg-error-solid` is **4.83:1 against the
page** and reads as a block — and ending a conversation **destroys nothing**: the exchange lands in
the thread. Drawn fully neutral instead (the catalogue's own rule), « Terminer » became the third
grey disc, indistinguishable from « Micro »; ADR-0112 was written for actions **repeated** on rows,
where calm is right, not for one permanent exit.

### Connecting, failure, the end of a session

- **Connecting**: write and the microphone are **disabled**, the way out stays live. The composer's
  disclaimer — which the brief dropped without saying where it goes — is said **here, once**.
- **Failure** and **a session that ran out** are **one shape**, an `EmptyState`, differing only by
  glyph (`wifi-off` / `clock`) and words: the end of a session is a variant, not an error. The sign
  leaves — it has nothing to add.
- **`remaining`** takes the one line the screen keeps for saying something once, in the warning ink,
  under the commands. It is not in the text slot: the words own that. The brief put « Encore 42 s »
  in the state line, which this ADR deletes.

### What stays inside

`TolbiAiOrb` is **not exported**: one consumer, so it is a piece of `TolbiAiLive` — ADR-0049's call
(« no choice-with-preview component: one consumer »), and the company of `SideNavList`,
`MapZoomGauge`, `ChartLegendMark`, `TooltipBubble`.

`say(text)` from the brief is **not an event**: nothing in the screen produces text.

### No feature is removed

The screen replaces the thread and the composer, so the audit matters. The head survives whole
(ALPHA, new conversation, expand, close, the history switcher) because it sits above the swapped
zone. Of the rest: typing returns through « Écrire », the thread returns intact on exit — **and with
it the five answer actions** — and the subtitles are now permanent.

> **The one structural requirement: the live exchange must land in the thread.** It is what brings
> everything else back. If the live conversation is a side channel that evaporates, then copying,
> reading aloud, rating the answer and keeping a written trace are **really** removed.

## Measured

- The row: 48 × 48 exactly, glyph 20, `rgb(242,244,247)` on the two neutral commands and
  `rgb(254,243,242)` with ink `rgb(180,35,24)` on the end.
- The focus ring, checked **at the keyboard**, not with the mouse: `:focus-visible` true,
  `0 0 0 4px` of error at 24 % — `focus-ring-error`, the one that belongs to the variant.
- The middle band is 333px on a 376px panel; the row sits 76px off the foot and does not move
  whatever the phrase runs to.
- Our own render, same instrument as the reference: the wave's peak travels (+34, +42, +46 px), the
  membrane deviates 0.9–7.8 % peak-to-peak.

## Found by rendering, not by reading

Four defects of ADR-0039's family, all invisible in the source:

- **`cast` is a reserved word in GLSL** — the shader did not compile, and nothing but the console
  said so.
- **A backtick in a GLSL comment closes the template literal** carrying the shader.
- **Colour and coverage must not both be multiplied by the same value**: the buffer is not
  premultiplied, so the halo's green was applied twice and washed to grey on white.
- **A screenshot of the canvas alone comes back blank** — the drawing buffer is not preserved.
  Capture the page, or a region of it; this holds for filming the sign too.

## Still open

Two arbitrations stay with the product, and the component is `wip` until they land:

- the time **counts up or down** — the screen supports `remaining`, and nothing shows elapsed time;
- whether the **charter exception** for the shader is written into the brand's own rules, or the sign
  is redrawn in discrete marks (the form is already measured: a ring of marks carries the same
  emitted wave and holds the charter).
