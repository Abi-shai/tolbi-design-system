<script setup lang="ts">
import { inject, onMounted, ref } from 'vue'
import { Icon } from '../Icon'
import { TOLBI_AI_PANEL, TOLBI_AI_THREAD } from './context'

/**
 * A question as it was typed, on the user's side of the thread — the text
 * counterpart of `TolbiAiVoiceNote`, on the same `bg-neutral`.
 *
 * Arriving in a thread, its words resolve out of a blur, in the same cascade as
 * whatever arrives with it (ADR-0255). Spoken in the live conversation, a quiet
 * line under the bubble says so (`voice`).
 */
interface Props {
  text?: string
  /** The question was spoken, in the live conversation (ADR-0255). */
  voice?: boolean
  /** What the line under it says. */
  voiceLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  voiceLabel: 'À voix haute',
})

const thread = inject(TOLBI_AI_THREAD, null)
const panel = inject(TOLBI_AI_PANEL, null)
const root = ref<HTMLElement>()
/* An arrival: mounted after the thread, or said in the live conversation the
   thread is coming back from (ADR-0255). */
onMounted(() => {
  if (!thread || !root.value) return
  if (thread.settled.value || (props.voice && panel?.returning.value)) void thread.arrive(root.value)
})
</script>

<template>
  <div v-if="voice" ref="root" class="ds-tolbi-ai-question-turn">
    <p class="ds-tolbi-ai-question"><slot>{{ text }}</slot></p>
    <span class="ds-tolbi-ai-question__said">
      <Icon name="audio-lines" :size="16" />{{ voiceLabel }}
    </span>
  </div>
  <p v-else ref="root" class="ds-tolbi-ai-question"><slot>{{ text }}</slot></p>
</template>

<style scoped>
/* Figma's bubble: 10px by 14px, `radius-surface-sm`, hugging its words — the
   control scale's `md`, which Figma binds here: one line of body-md stands 40px
   tall, as a control does (ADR-0013). Line breaks typed with Shift+Enter are
   kept. */
.ds-tolbi-ai-question {
  align-self: flex-end;
  max-width: 80%;
  box-sizing: border-box;
  margin: 0;
  padding: var(--ds-control-padding-md);
  border-radius: var(--ds-radius-surface-sm);
  background: var(--ds-bg-neutral);
  font: var(--ds-font-body-md);
  color: var(--ds-text-strong);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* Spoken: the bubble and, under it, the line that says so — on the user's side,
   the bubble keeping its 80% of the thread. */
.ds-tolbi-ai-question-turn {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--ds-spacing-xs);
  min-width: 0;
}

.ds-tolbi-ai-question__said {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-spacing-xs);
  font: var(--ds-font-label-md);
  color: var(--ds-text-subtle);
}
</style>
