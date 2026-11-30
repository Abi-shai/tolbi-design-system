<script setup lang="ts">
/**
 * The live conversation's screen. It sits in `TolbiAiPanel`'s default slot, in
 * place of the thread and the composer, under the head the panel keeps.
 *
 * It holds **no session**: no socket, no microphone, no protocol. It is told
 * what is happening and says it. The product owns the rest.
 *
 * Three bands — the sign, one text slot, the commands anchored at the foot.
 *
 * ## One text slot
 *
 * There is no separate state line. The middle band carries, in this order, an
 * ink ladder of three:
 *
 * | | what is written | ink |
 * |---|---|---|
 * | nothing said yet | the phase's word, with its ellipsis | `text-placeholder` |
 * | someone is speaking | `caption.settled` / `caption.pending` | `text-strong` / `text-placeholder` |
 * | thinking | the last caption **stays**, dimmed | — |
 *
 * So `phase` and `caption` are not two displays: when `caption` is empty, the
 * phase writes itself. Benchmarked against six references, the state word is the
 * palest thing on screen everywhere it shares the page with other words (2.96,
 * 4.09, 4.41:1) — and two of the six have no state line at all, which is where
 * this shape comes from.
 *
 * Confirming a word is **a colour change, never a re-layout**, so nothing jumps
 * while speech is recognised — three independent references converge on it.
 *
 * ## What the sign says
 *
 * Measured on the reference: **the body says who has the floor, the halo says
 * the level**, and `thinking` is the one phase that *shrinks* (−12 %) — the sign
 * steps back while it works. See `TolbiAiOrb`.
 *
 * ## The commands
 *
 * Three: write, microphone, end. **The subtitles are always on** — there is no
 * toggle, because there is no moment anyone wants the words hidden.
 *
 * `end` takes `IconButton variant="danger"` — the error *tint* at rest, not a
 * solid fill: measured, `bg-error-solid` is 4.83:1 against the page and reads as
 * a block, and ending a conversation destroys nothing (the exchange lands in the
 * product's thread).
 */
import { computed } from 'vue'
import Button from '../Button/Button.vue'
import EmptyState from '../EmptyState/EmptyState.vue'
import IconButton from '../IconButton/IconButton.vue'
import TolbiAiOrb from './TolbiAiOrb.vue'

export type TolbiAiLivePhase = 'connecting' | 'listening' | 'thinking' | 'speaking'

/** Why the conversation is not happening. `ended` is not an error (ADR's brief). */
export type TolbiAiLiveProblem = 'failed' | 'ended'

/**
 * What is being said. `settled` is what recognition has fixed, `pending` the
 * provisional tail — two inks on one line, never two layouts.
 */
export interface TolbiAiLiveCaption {
  settled: string
  pending?: string
}

interface Props {
  phase?: TolbiAiLivePhase
  /** The level that drives the sign, 0 to 1 — the microphone's, or the voice's. */
  level?: number
  muted?: boolean
  caption?: TolbiAiLiveCaption | null
  problem?: TolbiAiLiveProblem | null
  /**
   * Seconds left, when the conversation is capped. Under `warnBelow` it is said
   * under the commands, in the warning ink — not in the text slot, which the
   * words own.
   */
  remaining?: number | null
  warnBelow?: number

  connectingLabel?: string
  listeningLabel?: string
  thinkingLabel?: string
  speakingLabel?: string
  /** Said once, while connecting, and never again. */
  disclaimer?: string | null
  remainingLabel?: (seconds: number) => string

  writeLabel?: string
  /**
   * The microphone's two words. **The slashed glyph alone says it is cut** —
   * the disc keeps its grey and the ink does not change:
   *
   * - `active` is gone: it paints the hover ground and an outline, which says
   *   « this control is engaged » — the opposite of cut, and it was why the
   *   state did not read;
   * - a red tint was drawn and declined: it puts a **second red disc** beside
   *   the way out, and the exit is meant to be the only coloured thing;
   *   an inverted disc was declined too — it outweighed « Terminer »;
   * - a dimmed disc says **unavailable**, and the microphone is available: that
   *   is its whole point.
   *
   * There is **no `aria-pressed`**: the name already changes, and ADR-0151 holds
   * that a control has a changing name *or* a pressed state, never both — a
   * reader was hearing « Activer, pressed », the opposite of the truth.
   */
  muteLabel?: string
  unmuteLabel?: string
  endLabel?: string

  failedTitle?: string
  failedDescription?: string
  endedTitle?: string
  endedDescription?: string
  /**
   * The way forward out of a failure. **`null` silences it** — several causes
   * have nothing to retry (a browser without Web Audio, a deleted conversation,
   * an organisation's budget spent), and a button that relaunches a certain
   * failure is worse than no button. Presence decides; there is no `retryable`
   * beside it, which would be two owners for one decision (ADR-0120, ADR-0024).
   *
   * Silenced, « Écrire » becomes the primary: it is then the only way forward,
   * and an empty state whose single action is grey reads as « nothing to do ».
   */
  retryLabel?: string | null
  resumeLabel?: string | null
}

const props = withDefaults(defineProps<Props>(), {
  phase: 'connecting',
  level: 0,
  muted: false,
  caption: null,
  problem: null,
  remaining: null,
  warnBelow: 60,
  connectingLabel: 'Connexion…',
  listeningLabel: 'Je vous écoute…',
  thinkingLabel: 'Je réfléchis…',
  speakingLabel: 'Tolbi AI parle…',
  disclaimer: 'Tolbi AI peut se tromper.',
  remainingLabel: (s: number) => `Encore ${s} s`,
  writeLabel: 'Écrire',
  muteLabel: 'Micro',
  unmuteLabel: 'Activer',
  endLabel: 'Terminer',
  failedTitle: 'La conversation s’est interrompue',
  failedDescription: 'La connexion a été perdue. Ce qui a été dit est gardé.',
  endedTitle: 'Le temps de la conversation est écoulé',
  endedDescription: 'Vous pouvez en relancer une, ou continuer par écrit.',
  retryLabel: 'Réessayer',
  resumeLabel: 'Reprendre',
})

/** The failure's own way forward — absent when there is nothing to retry. */
const forward = computed(() => (props.problem === 'failed' ? props.retryLabel : props.resumeLabel))

const emit = defineEmits<{
  /** The microphone was pressed — the product cuts or restores it. */
  mute: []
  /** « Terminer » — the product closes the session and moves the exchange into the thread. */
  end: []
  /** « Réessayer » after a failure. */
  retry: []
  /** « Écrire » — the product puts the composer back. */
  write: []
}>()

defineSlots<{
  /** A chart, tiles, a table — what the exchange produced, above the words. */
  visuals?: () => unknown
}>()

const PHASE_WORD = computed<Record<TolbiAiLivePhase, string>>(() => ({
  connecting: props.connectingLabel,
  listening: props.listeningLabel,
  thinking: props.thinkingLabel,
  speaking: props.speakingLabel,
}))

const said = computed(() => props.caption?.settled?.trim() ?? '')
const pending = computed(() => props.caption?.pending?.trim() ?? '')
const hasWords = computed(() => Boolean(said.value || pending.value))

/**
 * The caption is drawn word by word, not as two blocks. A block repainted on
 * every update arrives all at once, which reads as brutal next to the rest of
 * the product's motion — so each **new** word resolves out of a blur, and a
 * word that only moves from provisional to settled keeps its key and merely
 * turns colour (which is ADR's rule: confirming is a colour change, never a
 * re-layout).
 *
 * The key is the word's place and its text, so the ones already on screen are
 * not recreated when the tail grows.
 */
const spoken = computed(() => {
  const firm = said.value ? said.value.split(/\s+/) : []
  const loose = pending.value ? pending.value.split(/\s+/) : []
  return [
    ...firm.map((w, i) => ({ w, firm: true, key: `${i}:${w}` })),
    ...loose.map((w, i) => ({ w, firm: false, key: `${firm.length + i}:${w}` })),
  ]
})

/** The word holds the slot only while there is nothing to show. */
const showWord = computed(() => !hasWords.value)
/** While it thinks, what was said stays — dimmed — so one still knows the subject. */
const waiting = computed(() => props.phase === 'thinking')

/** Nothing can be said yet, so only the way out is live. */
const settling = computed(() => props.phase === 'connecting')

const warn = computed(
  () => props.remaining !== null && props.remaining !== undefined && props.remaining <= props.warnBelow,
)

function onEnd() { emit('end') }
function onWrite() { emit('write') }
</script>

<template>
  <!-- A failure and a session that ran out are the same shape and differ only by
       what they say: the sign has nothing left to add, so it leaves. -->
  <div v-if="problem" class="ds-tolbi-ai-live ds-tolbi-ai-live--problem">
    <EmptyState
      :icon="problem === 'failed' ? 'wifi-off' : 'clock'"
      :title="problem === 'failed' ? failedTitle : endedTitle"
      :description="problem === 'failed' ? failedDescription : endedDescription"
    >
      <div class="ds-tolbi-ai-live__actions">
        <Button v-if="forward" variant="primary" size="sm" :label="forward" @click="emit('retry')" />
        <Button
          :variant="forward ? 'secondary-gray' : 'primary'"
          size="sm"
          :label="writeLabel"
          @click="onWrite"
        />
      </div>
    </EmptyState>
  </div>

  <div v-else class="ds-tolbi-ai-live">
    <TolbiAiOrb
      class="ds-tolbi-ai-live__sign"
      :phase="phase"
      :level="settling ? 0 : level"
      :muted="muted"
    />

    <div v-if="$slots.visuals" class="ds-tolbi-ai-live__visuals"><slot name="visuals" /></div>

    <!-- One slot for both voices: who speaks is said by place and timing, never
         written. The reference does the same, and naming the speaker on a
         376 px panel spends a line on what the turn already says. -->
    <div class="ds-tolbi-ai-live__said" :class="{ 'is-waiting': waiting }">
      <p class="ds-tolbi-ai-live__line" role="status" aria-live="polite">
        <template v-if="showWord">
          <span class="ds-tolbi-ai-live__word">{{ PHASE_WORD[phase] }}</span>
        </template>
        <template v-else>
          <span
            v-for="it in spoken"
            :key="it.key"
            class="ds-tolbi-ai-live__word"
            :class="it.firm ? 'is-settled' : 'is-pending'"
          >{{ it.w }}</span>
          <span v-if="!waiting" class="ds-tolbi-ai-live__caret" aria-hidden="true" />
        </template>
      </p>
    </div>

    <div class="ds-tolbi-ai-live__commands">
      <span class="ds-tolbi-ai-live__command" :class="{ 'is-off': settling }">
        <IconButton
          icon="keyboard"
          variant="neutral"
          size="lg"
          :ariaLabel="writeLabel"
          :disabled="settling"
          @click="onWrite"
        />
        <span class="ds-tolbi-ai-live__command-label">{{ writeLabel }}</span>
      </span>

      <span class="ds-tolbi-ai-live__command" :class="{ 'is-off': settling }">
        <IconButton
          :icon="muted ? 'mic-off' : 'mic'"
          variant="neutral"
          size="lg"
          :ariaLabel="muted ? unmuteLabel : muteLabel"
          :disabled="settling"
          @click="emit('mute')"
        />
        <span class="ds-tolbi-ai-live__command-label">{{ muted ? unmuteLabel : muteLabel }}</span>
      </span>

      <span class="ds-tolbi-ai-live__command ds-tolbi-ai-live__command--end">
        <IconButton icon="x" variant="danger" size="lg" :ariaLabel="endLabel" @click="onEnd" />
        <span class="ds-tolbi-ai-live__command-label">{{ endLabel }}</span>
      </span>
    </div>

    <!-- The one line the screen uses to say something once: the disclaimer while
         it connects, then the time running out. Never both. -->
    <p v-if="warn" class="ds-tolbi-ai-live__aside ds-tolbi-ai-live__aside--warn" role="status">
      {{ remainingLabel(remaining as number) }}
    </p>
    <p v-else-if="settling && disclaimer" class="ds-tolbi-ai-live__aside">{{ disclaimer }}</p>
  </div>
</template>

<style scoped>
.ds-tolbi-ai-live {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ds-spacing-2xl);
  /* A flex child of the panel's body, or a block in a box of its own height. */
  flex: 1;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  padding: var(--ds-spacing-lg) var(--ds-spacing-xl) var(--ds-spacing-xl);
}

.ds-tolbi-ai-live--problem {
  justify-content: center;
  text-align: center;
}

.ds-tolbi-ai-live__sign,
.ds-tolbi-ai-live__visuals,
.ds-tolbi-ai-live__commands,
.ds-tolbi-ai-live__aside {
  flex: none;
}

.ds-tolbi-ai-live__visuals { width: 100%; }

/* The words take the band that is left, so the commands never move. */
.ds-tolbi-ai-live__said {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  transition: opacity var(--ds-motion-duration-process) var(--ds-motion-easing-default);
}

.ds-tolbi-ai-live__said.is-waiting { opacity: 0.45; }

/* One paragraph: a flex parent here would turn the two inks into two flex items
   side by side, and the tail would fly off on its own. */
.ds-tolbi-ai-live__line {
  margin: 0;
  text-align: center;
  font: var(--ds-font-heading-xl);
  color: var(--ds-text-strong);
}

.ds-tolbi-ai-live__word {
  display: inline-block;
  margin-inline-end: 0.26em;
  color: var(--ds-text-placeholder);
  transition: color var(--ds-motion-duration-process) var(--ds-motion-easing-default);
  /* Each word resolves out of a blur as it arrives. It runs once, on the
     element's first paint: a word that only firms up keeps its key, so it is
     not recreated and does not replay. */
  animation: ds-tolbi-ai-live-word var(--ds-motion-duration-enter) var(--ds-motion-easing-out) both;
}

.ds-tolbi-ai-live__word.is-settled { color: var(--ds-text-strong); }

.ds-tolbi-ai-live__caret {
  display: inline-block;
  width: var(--ds-border-width-strong);
  height: 1em;
  margin-left: var(--ds-spacing-xxs);
  vertical-align: -0.12em;
  background: var(--ds-text-brand);
  animation: ds-tolbi-ai-live-caret 1s steps(2, end) infinite;
}

.ds-tolbi-ai-live__commands {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: var(--ds-spacing-xl);
  margin-top: auto;
}

.ds-tolbi-ai-live__command {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ds-spacing-sm);
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
  min-width: 4.25rem;
}

.ds-tolbi-ai-live__command-label { white-space: nowrap; }

.ds-tolbi-ai-live__command--end .ds-tolbi-ai-live__command-label {
  color: var(--ds-text-on-error-subtle);
}

/* A disabled command dims its word with its disc, or the row says two things. */
.ds-tolbi-ai-live__command.is-off .ds-tolbi-ai-live__command-label {
  color: var(--ds-text-disabled);
}

.ds-tolbi-ai-live__actions {
  display: flex;
  justify-content: center;
  gap: var(--ds-spacing-md);
  margin-top: var(--ds-spacing-xl);
}

.ds-tolbi-ai-live__aside {
  margin: 0;
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtlest);
  text-align: center;
}

.ds-tolbi-ai-live__aside--warn { color: var(--ds-text-on-warning-subtle); }

@keyframes ds-tolbi-ai-live-word {
  from {
    opacity: 0;
    filter: blur(0.22em);
    transform: translateY(0.16em);
  }
  to {
    opacity: 1;
    filter: blur(0);
    transform: none;
  }
}

@keyframes ds-tolbi-ai-live-caret { 50% { opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .ds-tolbi-ai-live__caret,
  .ds-tolbi-ai-live__word { animation: none; }
}
</style>
