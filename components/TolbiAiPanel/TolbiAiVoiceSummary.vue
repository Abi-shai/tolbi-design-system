<script setup lang="ts">
import { computed, inject, onMounted, ref } from 'vue'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { Tooltip } from '../Tooltip'
import { TOLBI_AI_PANEL, TOLBI_AI_THREAD } from './context'
import type { TolbiAiFeedback } from './TolbiAiAnswer.vue'

/**
 * What closes a live conversation in the thread (ADR-0257): the fact — « Conversation
 * vocale », how long it lasted — and the two things one can do with it: say whether it
 * helped, and take it up again aloud. The product places it after the spoken exchange.
 *
 * It says nothing more: not how many exchanges (the turns are just above), not what it
 * was about (the question says so). Arriving with the exchange, it is the last of its
 * cascade.
 */
interface Props {
  /** How long the conversation lasted, in seconds. */
  duration: number
  title?: string
  /** How the duration is written. */
  durationLabel?: (seconds: number) => string
  upLabel?: string
  downLabel?: string
  /** Taking it up again aloud. `null` removes the action. */
  resumeLabel?: string | null
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Conversation vocale',
  durationLabel: (s: number) => {
    const t = Math.max(0, Math.round(s))
    if (t < 60) return `${t} s`
    const m = Math.floor(t / 60)
    const r = t % 60
    return r ? `${m} min ${String(r).padStart(2, '0')}` : `${m} min`
  },
  upLabel: 'Conversation utile',
  downLabel: 'Conversation non utile',
  resumeLabel: 'Reprendre à l’oral',
})

/** How the conversation was judged, if at all. */
const feedback = defineModel<TolbiAiFeedback>('feedback', { default: null })
const emit = defineEmits<{ /** « Reprendre à l'oral » — the product opens the live screen again. */ resume: [] }>()

const said = computed(() => props.durationLabel(props.duration))
function judge(v: 'up' | 'down') { feedback.value = feedback.value === v ? null : v }

/* It arrives as the turns do (ADR-0255): after them, in their cascade. */
const thread = inject(TOLBI_AI_THREAD, null)
const panel = inject(TOLBI_AI_PANEL, null)
const root = ref<HTMLElement>()
onMounted(() => {
  if (!thread || !root.value) return
  if (thread.settled.value || panel?.returning.value) void thread.arrive(root.value)
})
</script>

<template>
  <div ref="root" class="ds-tolbi-ai-voice-summary">
    <span class="ds-tolbi-ai-voice-summary__tile" aria-hidden="true"><Icon name="audio-lines" :size="20" /></span>
    <span class="ds-tolbi-ai-voice-summary__words">
      <span class="ds-tolbi-ai-voice-summary__title">{{ title }}</span>
      <span class="ds-tolbi-ai-voice-summary__meta">{{ said }}</span>
    </span>
    <span class="ds-tolbi-ai-voice-summary__actions">
      <Tooltip :title="upLabel" placement="top">
        <IconButton icon="thumbs-up" size="xs" variant="subtle" :ariaLabel="upLabel" :active="feedback === 'up'" :aria-pressed="feedback === 'up'" @click="judge('up')" />
      </Tooltip>
      <Tooltip :title="downLabel" placement="top">
        <IconButton icon="thumbs-down" size="xs" variant="subtle" :ariaLabel="downLabel" :active="feedback === 'down'" :aria-pressed="feedback === 'down'" @click="judge('down')" />
      </Tooltip>
      <Tooltip v-if="resumeLabel" :title="resumeLabel" placement="top-end">
        <IconButton icon="audio-lines" size="xs" variant="subtle" :ariaLabel="resumeLabel" @click="emit('resume')" />
      </Tooltip>
    </span>
  </div>
</template>

<style scoped>
/* One line: the tile, the fact, the actions — the turns above carry the rest. */
.ds-tolbi-ai-voice-summary {
  display: flex;
  align-items: center;
  gap: var(--ds-spacing-md);
  min-width: 0;
  padding: var(--ds-spacing-md);
  border: var(--ds-border-width-default) solid var(--ds-border-subtle);
  border-radius: var(--ds-radius-surface);
}

.ds-tolbi-ai-voice-summary__tile {
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: var(--ds-radius-control);
  background: var(--ds-bg-brand-subtle);
  color: var(--ds-text-on-brand-subtle);
}

.ds-tolbi-ai-voice-summary__words {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.ds-tolbi-ai-voice-summary__title {
  overflow: hidden;
  font: var(--ds-font-label-md-strong);
  color: var(--ds-text-strong);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.ds-tolbi-ai-voice-summary__meta {
  font: var(--ds-font-body-sm);
}

/* A shorthand stands alone in its block (ADR-0254); the figures line up. */
.ds-tolbi-ai-voice-summary__meta {
  color: var(--ds-text-subtle);
  font-variant-numeric: tabular-nums;
}

.ds-tolbi-ai-voice-summary__actions {
  display: flex;
  flex: none;
  align-items: center;
}
</style>
