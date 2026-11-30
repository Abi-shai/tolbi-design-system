<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { useReport, type ReportOutlineEntry } from './context'

/**
 * A section of a `Report` (ADR-0089), numbered by itself in the order it
 * appears, as the DDS's numbered fields are. **Two levels** (ADR-0253): a
 * `level` 2 counts inside the level 1 before it — 2, 2.1, 2.2, 3 — whether it
 * is written inside that section or after it. A third level is not offered:
 * past two, a report wants another section, not a deeper one.
 *
 * `summary` is the section's **result in one or two sentences** — the fact and
 * its figure, not the way to read it — at a fixed place: under the figures
 * (`#figures`, the `StatGroup`), or under the title when there are none.
 *
 * **A title never ends a page**: on paper the title, the figures and the
 * summary are one block that is not cut, so the title always arrives with what
 * it announces.
 *
 * The table of contents (`ReportToc`) reads the sections; give an `id` when
 * the product links to one, one is made otherwise.
 */
interface Props {
  title: string
  level?: 1 | 2
  /** One or two sentences — the result, under the figures. */
  summary?: string
  id?: string
}

const props = withDefaults(defineProps<Props>(), {
  level: 1,
  summary: undefined,
  id: undefined,
})

const autoId = useId()
const sectionId = computed(() => props.id ?? `ds-report-section-${autoId}`)

const el = ref<HTMLElement | null>(null)
const entry = ref<ReportOutlineEntry | null>(null)
const report = useReport()
let unregister: (() => void) | undefined

function sync() {
  entry.value = el.value ? { id: sectionId.value, title: props.title, level: props.level, el: el.value } : null
}

onMounted(() => {
  sync()
  unregister = report?.register(entry)
})
watch(() => [props.title, props.level, sectionId.value], sync)
onBeforeUnmount(() => unregister?.())
</script>

<template>
  <section :id="sectionId" ref="el" class="ds-report-section" :class="`ds-report-section--level-${level}`">
    <div class="ds-report-section__lead">
      <component :is="level === 1 ? 'h2' : 'h3'" class="ds-report-section__title">
        <span class="ds-report-section__number" />
        <span class="ds-report-section__text">{{ title }}</span>
      </component>
      <div v-if="$slots.figures" class="ds-report-section__figures">
        <slot name="figures" />
      </div>
      <p v-if="summary || $slots.summary" class="ds-report-section__summary">
        <slot name="summary">{{ summary }}</slot>
      </p>
    </div>
    <div v-if="$slots.default" class="ds-report-section__body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.ds-report-section {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-lg);
}

/* A level 1 counts and opens its own count of level 2s; a level 2 written
   after it, as a sibling, still sees that count — a counter reset reaches the
   following siblings as well as the descendants. */
.ds-report-section--level-1 {
  counter-increment: ds-report-section;
  counter-reset: ds-report-subsection;
}

.ds-report-section--level-2 {
  counter-increment: ds-report-subsection;
}

.ds-report-section__lead {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-lg);
}

.ds-report-section__title {
  display: flex;
  gap: var(--ds-spacing-md);
  margin: 0;
  font: var(--ds-font-heading-sm);
  color: var(--ds-text-strong);
  break-after: avoid;
}

.ds-report-section--level-2 .ds-report-section__title {
  font: var(--ds-font-label-lg-strong);
}

.ds-report-section__number {
  flex: none;
}

.ds-report-section__number::before {
  content: counter(ds-report-section);
  color: var(--ds-text-subtle);
  font-variant-numeric: tabular-nums;
}

.ds-report-section--level-2 .ds-report-section__number::before {
  content: counter(ds-report-section) "." counter(ds-report-subsection);
}

.ds-report-section__text {
  min-width: 0;
}

/* The result: the fact and its figure, in the body's type, the strong ink. */
.ds-report-section__summary {
  margin: 0;
  font: var(--ds-font-body-md);
  color: var(--ds-text-strong);
}

.ds-report-section__body {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-lg);
}

/*
  On paper the title arrives with what it announces (ADR-0253): the lead — the
  title, the figures, the summary — is one block that is never cut. Block flow,
  not flex: a break rule inside a flex column is the browser's to drop.
*/
@media print {
  .ds-report-section,
  .ds-report-section__lead,
  .ds-report-section__body {
    display: block;
  }

  .ds-report-section__lead {
    break-inside: avoid;
  }

  .ds-report-section__lead > * + *,
  .ds-report-section__body > * + *,
  .ds-report-section__body {
    margin-top: var(--ds-spacing-lg);
  }
}
</style>
