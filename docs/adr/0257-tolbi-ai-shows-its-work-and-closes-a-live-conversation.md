# ADR-0257 — Tolbi AI shows its work, and closes a live conversation

**Status**: accepted (the owner, 3 Dec. 2026, after a Mobbin benchmark of 45 screens). Amends ADR-0058, ADR-0255.

## Context

Benchmarked against the assistants that set the bar, Tolbi AI's interactions had three craft gaps:

- **The wait said nothing.** The waiting line said « Je lis les données du projet… » for the whole wait. Manus, v0, Bevel,
  Cursor, ChatGPT and Craft all show the steps the assistant is taking, then fold them into one line once the answer is
  there (« Thought for 6 s »).
- **A live conversation ended without a trace of its own.** Back in the thread, the spoken turns were there, but nothing
  said that a voice conversation had just taken place, how long it lasted, or how to take it up again. Claude closes one
  with « Voice chat ended · 2m 32s » and 👍 👎; Sesame with a card « Your call with Maya · 2m 45s ».
- A live conversation could not be reduced while it went on (Meta AI in WhatsApp, ChatGPT).

The three were drawn as tracks in the session, two or three each, with the package's own pieces.

## Decision

### 1. The work, shown (track A of three)

- **`TolbiAiThinkingLine` takes `steps`** — what Tolbi AI has done so far, in order, the last being the one in progress.
  The product passes them as its backend reports them; absent or empty, the line says `label` as before (ADR-0058).
  - The steps **stack**. The step in progress carries the sign (`TolbiAiSpark` thinking, 16), the steps done a check;
    each sits in a `1lh` box, so a step that wraps keeps its mark on its first line.
  - A step **arrives out of a blur** (4px, 4px rise, over `enter` / `easing-out`), as the answer's words do (ADR-0255).
  - The step in progress takes an ellipsis if it has none: it reads as ongoing.
  - The step in progress is what is **announced**, through the line's existing status region.
- **`TolbiAiAnswer` takes `steps` and `thoughtFor`** — the same steps, folded above the words into one line,
  « Réfléchi 4 s › » (`thoughtLabel`; without a duration, « 3 étapes »). A press opens them, the chevron turning; they open
  their own height (`0fr → 1fr`, ADR-0025: `enter` / `out` in, `exit` / `in` out), `aria-expanded` and `aria-controls` on
  the line, the closed list `inert`. Folded by default: the answer is what is read.
  - The steps sit **inside the answer's body**, so they arrive first in its cascade, and **outside its words**, so the copy
    and the reading aloud keep the answer alone.
- Not kept: **B**, one line rolling from step to step (it hides what was done); **C**, the steps on a rail with what each
  found (the most telling, and the tallest).

### 2. The end of a live conversation (track B, content B1)

- **`TolbiAiVoiceSummary`** — a new piece of the thread, which the product places after the spoken exchange:
  - a 36px tile in `bg-brand-subtle` with `audio-lines`;
  - **« Conversation vocale »** (`label-md-strong`, `text-strong`, one line) over the **duration** (`body-sm`,
    `text-subtle`, tabular): « 45 s », « 2 min 32 », « 10 min » (`durationLabel`);
  - three `IconButton xs subtle`, each with an anchored `Tooltip`: 👍 and 👎 for the whole conversation
    (`v-model:feedback`, `TolbiAiFeedback`, a second press clears it), and **« Reprendre à l'oral »** (`audio-lines`, emits
    `resume`; `resumeLabel: null` removes it).
  - One line: the tile, the fact, the actions, in a `border-subtle` card at `radius-surface`.
- **It says nothing more.** Four contents were drawn: the fact (B1), the subject (B2), the question asked outright (B3),
  a sentence that tells the story (B4). The owner kept the fact, and **without the number of exchanges**: the turns are
  just above it.
- It **arrives with the exchange**, the last of its cascade: it calls the thread's `arrive()` when the thread is settled or
  coming back from the live screen (ADR-0255).
- Not kept: a pill opening the exchange (A), a named rule (C).

### 3. Reducing a live conversation — not done

Drawn in three forms (a bar in place of the composer, a banner at the top of the thread, a floating sign) and set aside
by the owner as not needed: the live screen stays a whole screen, left by « Terminer ».

### 4. The composer's disclaimer holds on one line

« Tolbi AI est une intelligence artificielle, et peut faire des erreurs. » needed 437px in the docked panel's 368 and
wrapped onto two lines under the box. It now reads **« Tolbi AI est une IA et peut faire des erreurs. »** — the same
statement, 295px, one line.

## Consequences

- New public API: `TolbiAiThinkingLine.steps`; `TolbiAiAnswer.steps`, `thoughtFor`, `thoughtLabel`;
  `TolbiAiVoiceSummary` (`duration`, `title`, `durationLabel`, `upLabel`, `downLabel`, `resumeLabel`,
  `v-model:feedback`, `resume`).
- **etolbi** needs its backend to report the steps of an answer (a label per tool call or stage, and the time taken)
  for § 1. Without them, nothing changes. For § 2 it measures the conversation's length and appends a
  `TolbiAiVoiceSummary` after the exchange on `closed`; `resume` opens the live screen again.
- Stories: `ThinkingLine › Le travail montré`, `Pièces du fil › Réponse — le travail replié` and `Fin d'une
  conversation vocale`, `Panel › La réponse arrive` (steps, then the answer folding them), `Direct › Après le direct`
  (the card closing the exchange).
