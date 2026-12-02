# ADR-0255 — The live screen, after a real conversation

**Status**: accepted (the owner's feedback after a real live conversation, 2 Dec. 2026). Amends ADR-0252, ADR-0062;
supersedes ADR-0068.

## Context

etolbi uses `TolbiAiLive` 0.192 as it is, in `TolbiAiPanel`'s default slot. After a real conversation the owner
returned four points:

- the waves around the sign were too much (« trop, moche »);
- the disclaimer vanished after `connecting`;
- the screen arrived and left with no passage;
- there was no sound to say « you are live ».

And once the live screen had gone, nothing showed what had been said in it (§ 5).

## Decision

### 1. No waves: the body alone

**Nothing stands around the sign.** The waves of ADR-0252 were too much (« trop, moche »). Two forms were then drawn side
by side with the body alone: a fine crown of 44 short dashes held against the body, and the waves kept as an option. The
owner found the body alone « plus pertinent »: the voice is already said twice, by the body's size and by its shape.

- Shipped first as a `halo` prop (`none` by default, `marks`, `rings`), it was **removed the same day** (0.196.0): the
  catalogue systematises what was chosen, and two options nobody chose are exploration left in the API. The crown, the
  waves, their ink and their four uniforms left the shader with it, and the `TolbiAiLiveHalo` type left the exports.
- **The membrane still swells on a syllable's onset.** The sign lives by its form: it deforms, breathes, grows and
  shrinks with the voice, and is round again at rest.
- Nothing is drawn outside the body, so nothing can reach the box's edge — the ring cut square in the screenshot.

**More inflection (amended, 2 Dec.)**: after the backend test the body read « trop subtil ». Two causes, one of them a
defect:
- **The sign could never be seen to shrink.** Its canvas keeps its buffer (to be read back) and was never cleared, so each
  frame was blended over the last: the largest body ever drawn stayed painted under the current one. Thinking — the one
  phase that withdraws — was drawn at 83px for a 63px body. It is now cleared every frame.
- **The distances were too short.** The reference's order is kept (thinking smallest, the voices largest), the gaps are
  widened: connecting 0.8, rest 0.9, listening 1.02, thinking 0.72, speaking 1.12 (were 0.9 / 1 / 1.07 / 0.88 / 1.06), the
  voice swells the body up to 18 % (was 8.5 %) and deforms it up to 18 % (was 15 %), and a change of phase settles over
  about half a second (τ 160 ms, was 220). The base is smaller so the loudest frame still clears the box (edge ≤ 0.46),
  and the canvas grows 260 → 300px so the body at rest keeps its size.
- Measured in a 300px box: connecting 68px, listening 89–98, thinking **62**, speaking **102–112** — thinking to Tolbi AI
  speaking runs 1 : 1.8, where it ran 1 : 1.3 on paper and barely moved on screen.

The « Écrire » box's focus ring was cut at its top and sides: the clip had been widened by a negative margin on its
**child**, which only pulled the child out of the clip, ring and all. The clipping element now takes the negative margin,
and its child the 4px of room.

### 2. The disclaimer stays for the whole conversation

- It sits under the commands from `connecting` to « Terminer », in all four phases. It is what tells the user, at any
  moment, that what they say is transcribed and kept.
- It is absent only from the failure screen.
- In the last minute, the warning (`remaining` under `warnBelow`) **takes its line**: one line, never two, and the line
  never moves.

**What it says (amended, 2 Dec.)**: no longer « Tolbi AI peut se tromper. », a warning the screen has no use for, but
the promise § 5 keeps — **« Vous retrouverez cet échange par écrit à la fin. »** One sentence, addressed with « vous »,
naming what the user gets back and when, with no product word for the thread. It is the default of `disclaimer`; the
prop keeps its name and `null` still hides it.

### 3. A passage in, and a passage out

- **The panel owns the passage** — new prop `TolbiAiPanel live`. Set it together with the `TolbiAiLive` put in the
  default slot (keyed, in place of the thread).
  - The panel's swap then **blurs** (`SwapTransition blur`, new): the leaver dissolves into an 8px blur over `enter` on
    `easing-in`, and the arriver resolves out of it over `enter` on `easing-out`.
  - The `#composer` region stands aside through the same blur.
  - The blur holds from the change of `live` until the arriving side has entered, so the way back out resolves out of
    the same blur as the way in.
- **Arriving.** The sign is born at 0.55 scale under a 14px blur and grows to its size as the blur resolves, over
  `considered` on `easing-out`, with no bounce. The words, the commands and the line arrive one `enter` later. Once
  arrived, the screen's own transitions (the waiting dim, the inks) run without that delay.
- **Leaving.** `end` stays **the request**. The screen then plays its exit, which is shorter than the entrance
  (ADR-0021): the commands leave over `exit` on `easing-in`, then the sign shrinks back into its blur over `process`.
  Then it emits **`closed`**.
  - **The product unmounts on `closed`**, never on `end`, and clears `live` there.
  - `leave()` is exposed as a promise, for a session the product ends itself (the time ran out).
  - A failure needs none of this: « Écrire » and close can cut.
- **Filmed both ways at ×4.**
  - **In**: the thread and the composer blur away together (0–200 ms), the sign is born from 200, and the commands
    arrive by ~750.
  - **Out**: the first cut had two defects.
    - **A dead `enter`.** The screen, already invisible after its own exit, was blurred away a second time by the
      panel's swap, so the panel stood empty for 200 ms. Meanwhile the composer, outside the swap, had already
      returned: **two arrivals instead of one**.
    - **The scroller's thumb flashed** as the content's height jumped.
  - **Fixes**:
    - A screen that has played its exit carries **`is-left`**, and `SwapTransition blur` takes such a leaver away at
      once. The class is set on the element itself: once the product removes the screen, Vue no longer re-renders it.
    - The panel hides the thumb while `--passing`.
  - **Measured now**: the sign is gone at ~420 ms, and the thread and composer arrive **together**, both whole by
    ~620 (it took ~850, the composer 200 ms ahead).
  - The focus returns to the composer's field (ADR-0062), so its ring shows when the thread comes back.
- **Reduced motion**: fades alone, with no scale, no blur and no travel.

**The defect behind « aucune sortie ne peut se voir »: the thread never came back.** In 0.192, after the live screen
left the panel, the panel's out-in swap stayed on its empty placeholder.

- **Cause**: the template began with a **comment above its root**. Vue keeps template comments in development, so the
  component's root was a fragment, and a parent `<Transition>` cannot play a fragment's leave. The swap's `afterLeave`
  never ran.
- **How it was found**: the same pattern worked with `EmptyState` or a plain element. A bisection of the template found
  no culprit, because every probe had been written without the comment.
- **Fix**: the root is now one element, with the comments inside it, and the two forms (failure and live) share it.
  Before, the root was also a `v-if` / `v-else` pair, which is ADR-0042's `Logo` defect.
- **Measured**: entering and ending return the thread, its `<p>` back in the panel's content.

### 4. Two cues, played by the package

**The track (2 Dec.)**: after three rounds (A–D read as a device switched on and off, E–H after Google's own cues),
the cue is **G3b**: a warm open chord, C3 G3 C4 D4 G4, blooming over 220 ms and sinking a fourth on the way out, with no
air noise (the owner heard it as « pshh »). It is the only one in the package: the other tracks and the story that
compared them were removed once it was confirmed (the catalogue systematises what was validated, nothing else).

**The closing cue was silent** for two reasons:
- **The context was opened in that very gesture.** A brand-new context reports `suspended` until its `resume()`
  settles, and the cue returned on any state other than `running`. It now waits for the resume.
- **An envelope that starts after its oscillator** left the gain at its default of 1 for the gap.

What follows holds for both cues.

- **What they are**: two sine partials a fifth apart under an exponential decay, at most 340 ms — a bloom, not a
  jingle.
  - rising, when the microphone opens (`connecting` → `listening`), not on the click;
  - falling, with « Terminer », together with the exit.
- **They are synthesised** (`liveSound.ts`, internal), not audio files. Two oscillators weigh nothing and cannot drift
  from the motion they mark.
- **The audio context is opened inside a gesture**, because Safari only lets a context sound if it was opened or
  resumed there:
  - on `TolbiAiComposer`'s live entry (the click that asks for the conversation);
  - on any press on the live screen.

  The later cue reuses that one shared context.
- **`sounds`** (`true` by default) silences both.
- **Measured**: the rising cue starts 2 oscillators at the switch to `listening`, and the falling one 2 at the press on
  « Terminer ».

### 5. Back in the thread: the exchange, at once, out of a blur

The live conversation must land in the thread (ADR-0252). Three ways of returning were drawn and the owner tried each
in the story: the exchange **already there**, **laid down turn after turn**, and the **last sentence flying** to its
answer. Turn after turn was kept and then shortened: one turn at a time « takes too long ».

- **The whole exchange is laid down at once**, and its words **resolve out of a blur, in reading order** — the live
  caption's arrival (ADR-0252), laid over text that is already whole. Every word goes from `blur(0.3em)` and
  transparent to sharp over `considered` / `easing-out`.
- **One cascade for what arrives together.** `TolbiAiThread` queues every arrival of one render and stages them in
  document order once they have all mounted (`arrive()` in its context). An exchange of four turns is one gesture.
  - **The pacing is the thread's**: 28 ms between two words, the whole cascade held under 1.4 s, whatever its length.
    These are private values in the stylesheet (`--tolbi-ai-thread-word-step`, `--tolbi-ai-thread-cascade`), read
    off the cascade.
  - Measured on four turns: 55 words, the last starting at 1.6 s after the thread came back.
- **Coming back from live, the exchange arrives though the thread mounts with it.** The product writes the exchange
  into its conversation on `closed`, in the same tick as `live` turns false, so the thread remounts with it already
  inside — which is the « already there » case of a reopened conversation, which does not replay. `TolbiAiPanel`'s
  context now says it is **`returning`** (from `live` turning false until its swap has entered), and a turn marked
  `voice` that mounts while it is arrives. The cascade then waits one `enter`, the thread's own entrance: one movement
  at a time.
- **A spoken turn says so, in a word, not a badge.** `TolbiAiQuestion` and `TolbiAiAnswer` take **`voice`**: a quiet
  line, the live glyph (`audio-lines`, 16) and a word in `label-md` / `text-subtle` — **« À voix haute »** under the
  bubble, **« Réponse vocale »** above the answer's words (`voiceLabel` on each). It arrives with the turn, first in
  its cascade. Four other forms were drawn and set aside by the owner: a rule naming the exchange, a tinted foldable
  block, and the same words as badges (one per turn, one for the exchange, one on a rule) — « more user-friendly like
  this ».

**ADR-0068's light is retired.** A written question's answer arrives the same way: its words out of a blur, paced by
the same thread. The owner preferred it for the chat as well. With it go the sign's two inks on a passing line, the
1.1 s pass on its own curve, its registered `@property` and its mask — the third of the charter's exceptions
(ADR-0063, 0068, 0236) is withdrawn. A typed question also resolves as it arrives, after its 8px rise (ADR-0062). An
answer's actions wait for its last word, then fade in over `enter`.

**Each turn arrives whole (amended, 2 Dec., from etolbi).** Staging the words alone left every turn not yet reached
standing at its final size with its grey bubble empty and its glyph alone — read as a loading state, and « bancal ». Each
turn now arrives at its place in the cascade as everything the thread receives does: rising 8px as it fades, over `enter`
/ `easing-out` (ADR-0062), its words resolving inside it from the same moment. A typed question, which the thread's own
arrival already moves, is left to it. Measured: a turn not yet reached is at opacity 0, never an empty bubble.

Reduced motion: nothing is staged, the words are there.

### 6. « Écrire » opens a box, and the conversation goes on aloud

ADR-0252 made « Écrire » a way out: the product put the composer back. The owner wants it to be a way **in**: when the
voice is not fluid, or the place is loud, the user types and Tolbi AI still answers aloud.

- **« Écrire » is a toggle.** Pressed, a box opens **above the commands**: it is `TolbiAiComposer` itself, bare (no
  scope, no disclaimer, no voice, no live entry), not a second field drawn for the occasion (ADR-0001). Pressed again,
  or Escape in the box, it closes.
  - **Active and inactive**: the disc takes `IconButton`'s `selected` mark (ADR-0050: `bg-selected` +
    `text-on-brand-subtle`) and its word the same ink; `aria-expanded` and `aria-controls` name the box.
  - **The focus** goes into the field as the box opens, and back to « Écrire » as it closes.
  - **`v-model:writing`** carries the state, for a product that wants to open it itself. A failure closes it.
- **The motion**: the box opens its own height (`0fr → 1fr` on the element that transitions, ADR-0025) over `enter` /
  `easing-out`, and the field rises 8px and fades in a `quick` later, so the room is there before it arrives. Closing is
  faster and the other way round: the field leaves over `exit`, then the room closes over `exit`. The **commands do not
  move** (measured: 0px); the words above give the room up.
  - The gap to the commands lives inside the box — cancelled on the wrapper, given back as padding on its child — or a
    closed box would keep one (ADR-0248), and a padded grid item cannot shrink below its padding.
  - The field's focus ring stands 4px outside its box; the clip is given that much room on every side.
- **Sent, the words take the screen** as a spoken question does: `say(text)` (trimmed), the box clears and keeps the
  focus, and the product shows the text as `caption`, then answers aloud. ADR-0252 held that `say` was not an event
  because nothing on the screen produced text; the box does now.
- **In the thread**, a typed question is written, not said: it carries no « À voix haute ». Its answer, spoken, keeps
  « Réponse vocale ». The product marks each turn as it was made.
- `write` stays, for the failure screen's « Écrire », which still puts the composer back.

## Consequences

- **etolbi** does three things:
  - renders `TolbiAiLive` keyed in the default slot, with `TolbiAiPanel :live`;
  - unmounts on `@closed`;
  - optionally calls `leave()` when the time runs out.

  Nothing else changes for points 1, 2 and 4.
- New public API:
  - `TolbiAiLive`: `sounds`, the `closed` event, the exposed `leave()` (`halo` and `TolbiAiLiveHalo`, shipped in 0.195.0,
    are removed in 0.196.0);
  - `TolbiAiPanel`: `live`;
  - `SwapTransition`: `blur`;
  - `TolbiAiQuestion` and `TolbiAiAnswer`: `voice`, `voiceLabel`;
  - `TolbiAiLive`: `v-model:writing`, the `say` event, `writePlaceholder`, `writeInputLabel`.
- **etolbi**, for § 6, sends `say`'s text into the session and shows it as `caption`; the typed turn goes into the
  thread without `voice`.
- **etolbi**, for § 5, appends the spoken exchange to its conversation on `@closed`, each turn with `voice`. Its own
  answers no longer pass under a light; nothing to change for that.

## Still open

- **Fourteen other components open their template with a comment above the root**, including `Logo`, `Checkbox`,
  `Skeleton`, `MapPanel` and `PageHeader`. Each is a fragment in development and will not animate inside a parent
  `<Transition>`. A lint rule should forbid it.
- The cues have only been checked as calls; nobody has listened to them on Safari.
