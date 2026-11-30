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

## Settled — both arbitrations, 30 Nov.

**The time stays a countdown, and that is a decision not to build anything.** There is no clock in
the screen: `remaining` draws nothing until the last minute, when a line appears under the commands.
It is **a warning, not a timer** — so the choice was never between counting up and counting down,
and a permanent clock is something nobody asked for.

**The charter exception is granted** (design owner), making the shader the **fourth** accepted
departure after ADR-0063, ADR-0068 and ADR-0236 — each argued on its own, as this one is. The cost
is named rather than hidden: a charter carrying four exceptions is beginning to describe a rule.

A correction belongs here, because this ADR nearly shipped the wrong fallback. **`halo="marks"` does
not hold the charter.** It multiplies the emitted wave by an angular function and touches nothing
else; the **body** is still four inks interpolated across a warped field — a gradient under any
reading. So there was no cheap retreat: holding the charter meant **dropping the shader entirely**,
and the honest replacement was never a variant of this component but `TolbiAiSpark` driven by the
level — already Tolbi AI's face, already in the charter, already animated (ADR-0056, ADR-0057).
That option stays on the table if the exception is ever withdrawn.

**What the repo cannot do**: the charter itself is a 71-page deck in Figma, and this exception has to
be written where the rule lives. The repo records the decision; the brand file still needs the line.

With both settled and the product on 0.192.0 (etolbi, commit `21c71a82`), the component meets
ADR-0093's test for `stable`: an ADR settled its form, the stories show every state, and the product
has adopted it.

---

## Amended, the same day — what the owner's first real use changed

**The permanent veil is gone.** The reference's halo was two things; only the **emitted rings** are
kept. The soft cast filled the box with grey and crowded the panel, and what has to be read is the
voice — which the body already says twice, by its size and by its shape. Measured on the story where
nothing is emitted: **white, pure, on the whole radius outside the body.** The body grew 0.30 → 0.34
of its box, since it no longer has to leave the veil room.

**At rest the body is a true circle.** The reference keeps a permanent 4–6 % wobble; that base was
copied without being questioned. It is zero now — **0.57 % measured, which is the measurement's own
quantisation** — so the deformation reads as the voice and nothing else. It settles rather than
snaps (the level eases over 90 ms, the swell over 420).

**The departure has a pace.** A ring leaves quickly and drifts to a stop — eased out, 70 % of its
travel in the first 40 % of its life — and it **holds its strength through the first half** before
letting go. Fading from the first frame made it a smudge leaving the body; holding then releasing
makes it an object that departs. It still softens as it goes, but **bounded**: unbounded, four dying
rings summed into a **constant 22.6/255 of grey** — a permanent cloud wearing the veil's clothes.

**The brand's second ink has a floor.** Measured, the yellow was on 3 frames in 14 and averaged
**1.7 %** of the body: the level was *enabling* it rather than amplifying it. Now **14.8 %, on every
frame** — the voice makes it swell, it never leaves.

### Four motion defects, all measured

- **The field teleported on every phase change.** Its clock was `uTime × uSpeed`; with `uTime`
  large, a change of speed moved the whole fluid at once — **one frame at 7.8 × the average change**.
  The clock is **accumulated** now (`+= dt × speed`), so it cannot jump: 3.2 ×, spread over two
  frames.
- **The phase switched instead of easing** — body and speed jumped on the frame the phase changed.
- **Everything was driven per frame, not per second** — a 120 Hz screen ran the level's smoothing at
  double speed. ADR-0032's rule, re-learned.
- **The body wandered instead of turning**: the deformation sampled a noise field *sliding* under a
  circle. The sample point **rotates** now.

And a fifth, from the owner's own screenshot: **a perfect ring clipped by a deformed body comes out
scalloped**. Rings are born on the **deformed** edge, just clear of it (1.04 R), and spaced 0.38 s
apart — at 0.24 s a busy voice stacked four between the edge and 1.1 R, which read as one thick rim.

### The caption arrives word by word

A block repainted on every update arrives all at once, which reads as brutal beside the rest of the
product's motion. Each word is its own element now and **resolves out of a blur**
(`blur(0.22em) → 0`, 0.16 em of rise, `duration-enter` / `easing-out`). A word that only firms up
**keeps its key**, so it is not recreated and does not replay — verified: the settled words all sit
at the end of their animation, none restarts when the tail grows. The blur is in `em`, so it follows
the type size.

### The commands

**The row sits at the panel's foot**, which it could not before: `TolbiAiPanel`'s content box was
auto-height inside its scroller, so `margin-top: auto` had nothing to push against. The panel's
content now takes **`min-height: 100%`** — not `height`, so a long thread still grows and scrolls.

**The cut microphone is said by the slashed glyph alone** — the disc keeps its grey, the ink does
not change. `active` is gone: it paints the hover ground and an outline, which says *this control is
engaged*, the opposite of cut, and it was why the state did not read. Three forms were drawn in the
row and declined: a **red tint** puts a second red disc beside the way out, and the exit is meant to
be the only coloured thing; an **inverted disc** outweighs « Terminer »; a **dimmed disc** says
*unavailable*, and the microphone is available — that is its whole point. And there is **no
`aria-pressed`**: the name already changes, so ADR-0151 holds — a reader was hearing « Activer,
pressed ».

### A failure with nothing to retry

From the product's first integration: several causes have nothing to retry — a browser without Web
Audio, an expired session, a deleted conversation, an organisation's budget spent — and a button
that relaunches a certain failure is worse than none. **`retryLabel: null`** (or `resumeLabel`)
silences it, and « Écrire » takes the primary: it is then the only way forward, and an empty state
whose single action is grey reads as *nothing to do*. **No `retryable` boolean** beside the label —
four ADRs hold that presence decides, and ADR-0120 refused a boolean in this exact shape.
