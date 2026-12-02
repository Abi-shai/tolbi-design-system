<script setup lang="ts">
import { inject, onMounted, provide, ref } from 'vue'
import { readDuration } from '../../composables/cssTime'
import { blurReveal } from './blurReveal'
import { TOLBI_AI_PANEL, TOLBI_AI_THREAD } from './context'

/**
 * The conversation: questions, voice notes, the waiting line, answers — keyed
 * children, in order. What arrives comes in 8px from below as it fades, over
 * `enter` (ADR-0062) — except an answer, which keeps its place — and the words
 * of a question or an answer resolve out of a blur, in reading order (ADR-0255).
 * What is already there when the thread mounts does not move, so reopening a
 * conversation does not replay it; the thread says which is which.
 */
const settled = ref(false)
const panel = inject(TOLBI_AI_PANEL, null)
const root = ref<{ $el: HTMLElement }>()

/*
  One cascade for what arrives together. Every arrival of one render is queued,
  then staged in document order once they have all mounted: the live exchange,
  laid down at once when the conversation ends, resolves as one gesture rather
  than turn after turn. The pacing is the thread's — a step between two words,
  and a ceiling on the whole cascade, so a long exchange is not made to wait at
  reading speed — declared in the stylesheet and read off the cascade.
*/
let queue: Array<{ el: HTMLElement, done: () => void }> = []
function arrive(el: HTMLElement) {
  return new Promise<void>((done) => {
    queue.push({ el, done })
    if (queue.length === 1) queueMicrotask(stage)
  })
}
function stage() {
  const batch = queue.sort((a, b) =>
    a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
  queue = []
  const host = root.value?.$el ?? document.documentElement
  const count = (el: HTMLElement) => (el.textContent ?? '').trim().split(/\s+/).filter(Boolean).length
  const total = batch.reduce((n, b) => n + count(b.el), 0)
  const step = Math.min(
    readDuration(host, '--tolbi-ai-thread-word-step'),
    readDuration(host, '--tolbi-ai-thread-cascade') / Math.max(1, total),
  )
  /* Coming back from the live conversation, the cascade waits for the thread's
     own entrance (the panel's swap, over `enter`): one movement at a time. */
  const wait = panel?.returning.value ? readDuration(host, '--ds-motion-duration-enter') : 0
  const enter = readDuration(host, '--ds-motion-duration-enter')
  const easing = getComputedStyle(host).getPropertyValue('--ds-motion-easing-out').trim() || 'ease-out'
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  let at = 0
  for (const b of batch) {
    const delay = wait + at * step
    /*
      The turn arrives whole, at its place in the cascade — its bubble, its
      glyph, its words — rising 8px as it fades, as everything the thread
      receives does (ADR-0062). Only the words staged, a turn not yet reached
      showed its empty bubble and its glyph at their final size, waiting for
      text: a loading state nobody asked for. A turn the thread's own arrival
      already moves (a typed question) is left to it.
    */
    const moving = [...b.el.classList].some((c) => c.startsWith('ds-tolbi-ai-arrive-enter'))
    if (!still && !moving && typeof b.el.animate === 'function') {
      b.el.animate(
        [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
        { duration: enter, delay, easing, fill: 'backwards' },
      )
    }
    void blurReveal(b.el, { delay, step }).then(b.done)
    at += count(b.el)
  }
}

provide(TOLBI_AI_THREAD, { settled, arrive })
onMounted(() => (settled.value = true))
</script>

<template>
  <TransitionGroup ref="root" tag="div" name="ds-tolbi-ai-arrive" class="ds-tolbi-ai-thread">
    <slot />
  </TransitionGroup>
</template>

<style scoped>
.ds-tolbi-ai-thread {
  /* The arrival's pacing (ADR-0255): 28ms between two words, the whole cascade
     held under 1.4s whatever its length. Each word resolves over `considered`. */
  --tolbi-ai-thread-word-step: 28ms;
  --tolbi-ai-thread-cascade: 1400ms;

  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-xl);
  min-width: 0;
}

/* Slotted children carry the consumer's scope id, not this one's — the
   transition classes have to reach them through `:deep()` (ADR-0040). An answer
   is left out: its words resolve in place (ADR-0255). */
.ds-tolbi-ai-thread :deep(.ds-tolbi-ai-arrive-enter-active:not(.ds-tolbi-ai-answer)) {
  transition:
    opacity   var(--ds-motion-duration-enter) var(--ds-motion-easing-out),
    transform var(--ds-motion-duration-enter) var(--ds-motion-easing-out);
}

.ds-tolbi-ai-thread :deep(.ds-tolbi-ai-arrive-enter-from:not(.ds-tolbi-ai-answer)) {
  opacity: 0;
  transform: translateY(8px);
}

@media (prefers-reduced-motion: reduce) {
  .ds-tolbi-ai-thread :deep(.ds-tolbi-ai-arrive-enter-from:not(.ds-tolbi-ai-answer)) {
    transform: none;
  }
}
</style>
