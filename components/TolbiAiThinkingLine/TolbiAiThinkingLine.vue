<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { TolbiAiSpark } from '../TolbiAiSpark'
import { Icon } from '../Icon'

/**
 * Tolbi AI is working: one line, where the answer is about to appear — the sign
 * thinking at 16 and a few words saying what the work is, at the answer's own
 * size in the receding ink (ADR-0065). The answer takes its place (ADR-0058).
 *
 * One movement at a time: the leaves turn and the text does not — no shimmer,
 * no animated ellipsis. The words change once, when the wait gets long.
 *
 * Given `steps`, it shows the work (ADR-0257): the steps stack as they come,
 * the one in progress carrying the sign, the ones done a check. Each arrives
 * out of a blur; the one in progress is the one announced.
 */
interface Props {
  /** What Tolbi AI is doing, in a few words. */
  label?: string
  /**
   * What the line says once the wait is long. `null` keeps `label` for the
   * whole wait.
   */
  longWaitLabel?: string | null
  /** When the wait counts as long, in ms, from the moment the line appears. */
  longWaitAfter?: number
  /**
   * What Tolbi AI has done so far, in order — the last is the one in progress
   * (ADR-0257). The product passes them as its backend reports them; absent or
   * empty, the line says `label`.
   */
  steps?: string[]
}

const props = withDefaults(defineProps<Props>(), {
  label: 'Je lis les données du projet…',
  longWaitLabel: 'Encore un instant…',
  longWaitAfter: 10000,
})

const long = ref(false)
/* A step in progress reads as ongoing: its ellipsis is added if it has none. */
const ongoing = (t: string) => (/(…|\.\.\.)$/.test(t) ? t : `${t}…`)
const working = computed(() => props.steps?.length ?? 0)
const shown = computed(() => {
  if (working.value) return ongoing(props.steps![working.value - 1])
  return long.value && props.longWaitLabel ? props.longWaitLabel : props.label
})

/*
  What the status region says, kept apart from what the eye reads. A live
  region announces a CHANGE, and one that arrives already filled is announced
  by some screen readers and skipped by others — so the region is mounted
  empty and filled once it exists in the accessibility tree. 100ms is the
  wait the established announcers use for the same reason (React Aria's,
  Angular CDK's). The visible words are hidden from assistive tech, or a
  reader moving through the page would meet them twice.
*/
const REGISTER = 100
const announced = ref('')

let registerTimer: ReturnType<typeof setTimeout> | undefined
let longTimer: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  registerTimer = setTimeout(() => {
    announced.value = shown.value
    registerTimer = undefined
  }, REGISTER)
  if (props.longWaitLabel) longTimer = setTimeout(() => (long.value = true), props.longWaitAfter)
})

/* After the first announcement, every change of words is announced once. */
watch(shown, (words) => {
  if (registerTimer === undefined) announced.value = words
})

onBeforeUnmount(() => {
  clearTimeout(registerTimer)
  clearTimeout(longTimer)
})
</script>

<template>
  <div class="ds-tolbi-ai-thinking-line" :class="{ 'ds-tolbi-ai-thinking-line--steps': working }">
    <TransitionGroup v-if="working" tag="ol" name="ds-tolbi-ai-step" class="ds-tolbi-ai-thinking-line__steps" aria-hidden="true">
      <li
        v-for="(step, i) in steps"
        :key="i"
        class="ds-tolbi-ai-thinking-line__step"
        :class="{ 'is-done': i < working - 1 }"
      >
        <span class="ds-tolbi-ai-thinking-line__sign">
          <TolbiAiSpark v-if="i === working - 1" :size="16" state="thinking" :aria-label="null" />
          <Icon v-else name="check" :size="16" />
        </span>
        <span class="ds-tolbi-ai-thinking-line__label">{{ i === working - 1 ? ongoing(step) : step }}</span>
      </li>
    </TransitionGroup>
    <template v-else>
      <span class="ds-tolbi-ai-thinking-line__sign">
        <TolbiAiSpark :size="16" state="thinking" :aria-label="null" />
      </span>
      <span class="ds-tolbi-ai-thinking-line__label" aria-hidden="true">{{ shown }}</span>
    </template>
    <span class="ds-tolbi-ai-thinking-line__status" role="status">{{ announced }}</span>
  </div>
</template>

<style scoped>
/*
  The words are read at the answer's size — `body-md`, the answer's own role —
  and recede by their ink, `text-subtle`, not by shrinking (ADR-0065: measured
  across twelve products, ours was the smallest and among the palest).

  `flex-start`, not `center`: the sign sits in a box one line tall (`1lh`) and
  is centred in it, so it stays on the first line whether the words fit on one
  or wrap onto two — and follows the role if the role changes.
*/
.ds-tolbi-ai-thinking-line {
  display: flex;
  align-items: flex-start;
  gap: var(--ds-spacing-md);
  min-width: 0;
  font: var(--ds-font-body-md);
  color: var(--ds-text-subtle);
}

.ds-tolbi-ai-thinking-line__sign {
  display: flex;
  flex: none;
  align-items: center;
  height: 1lh;
}

.ds-tolbi-ai-thinking-line__label {
  min-width: 0;
}

/* The work, shown (ADR-0257): one row per step, the sign or a check in the
   same 1lh box, so a step that wraps keeps its mark on its first line. */
.ds-tolbi-ai-thinking-line__steps {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-sm);
  margin: 0;
  padding: 0;
  list-style: none;
  min-width: 0;
}

.ds-tolbi-ai-thinking-line__step {
  display: flex;
  align-items: flex-start;
  gap: var(--ds-spacing-md);
}

.ds-tolbi-ai-thinking-line__step.is-done .ds-tolbi-ai-thinking-line__sign {
  color: var(--ds-text-subtle);
}

/* A step arrives out of a blur, as the answer's words do (ADR-0255). */
.ds-tolbi-ai-step-enter-active {
  transition:
    opacity   var(--ds-motion-duration-enter) var(--ds-motion-easing-out),
    filter    var(--ds-motion-duration-enter) var(--ds-motion-easing-out),
    transform var(--ds-motion-duration-enter) var(--ds-motion-easing-out);
}

.ds-tolbi-ai-step-enter-from {
  opacity: 0;
  filter: blur(4px);
  transform: translateY(4px);
}

@media (prefers-reduced-motion: reduce) {
  .ds-tolbi-ai-step-enter-active { transition: none; }
}

/* Visually hidden, still announced — never display:none. */
.ds-tolbi-ai-thinking-line__status {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}
</style>
