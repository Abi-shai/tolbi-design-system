<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { BrandPattern } from '../BrandPattern'
import { useReport, type ReportOutlineEntry } from './context'

/**
 * A section of a `Report` (ADR-0089), numbered by itself in the order it
 * appears. **Two levels** (ADR-0253): a `level` 2 counts inside the level 1
 * before it — 2, 2.1, 2.2, 3 — whether it is written inside that section or
 * after it.
 *
 * **A chapter** (`chapter`, a level 1 — ADR-0254) opens on a page of its own
 * under the green band: the two-digit numeral in the brand's yellow
 * (`display-lg`), the title in white (`display-md`), and `summary` — **the
 * chapter's result in one or two sentences**, the fact and its figure, never
 * the way to read it. On paper the band reaches the edges and takes the running
 * head's place. The section's blocks follow on the white, 32px under the band.
 *
 * **A sub-section** (`level` 2, or a level 1 that is not a chapter): its number
 * in the receding ink, its title in `heading-xl` (24/32); text 16px under it,
 * blocks 24px apart, the next sub-section 48px away. On paper the title, the
 * figures and the summary are one block that is never cut, so a title never
 * ends a page.
 *
 * `#figures` holds the section's key figures (`StatGroup`), at a fixed place —
 * under the band or the title, before everything else.
 */
interface Props {
  title: string
  level?: 1 | 2
  /** One or two sentences — the result. On a chapter, in the band. */
  summary?: string
  id?: string
  /** A level 1 that opens a chapter: a new page, under the green band. */
  chapter?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  level: 1,
  summary: undefined,
  id: undefined,
  chapter: false,
})

const isChapter = computed(() => props.chapter && props.level === 1)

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
  <section
    :id="sectionId"
    ref="el"
    class="ds-report-section"
    :class="[`ds-report-section--level-${level}`, { 'ds-report-section--chapter': isChapter }]"
  >
    <div class="ds-report-section__lead">
      <div v-if="isChapter" class="ds-report-section__band">
        <BrandPattern surface="brand" scale="sm" class="ds-report-section__pattern" aria-hidden="true" />
        <h2 class="ds-report-section__title">
          <span class="ds-report-section__number" />
          <span class="ds-report-section__text">{{ title }}</span>
        </h2>
        <p v-if="summary || $slots.summary" class="ds-report-section__summary">
          <slot name="summary">{{ summary }}</slot>
        </p>
      </div>
      <template v-else>
        <component :is="level === 1 ? 'h2' : 'h3'" class="ds-report-section__title">
          <span class="ds-report-section__number" />
          <span class="ds-report-section__text">{{ title }}</span>
        </component>
        <p v-if="summary || $slots.summary" class="ds-report-section__summary">
          <slot name="summary">{{ summary }}</slot>
        </p>
      </template>
      <div v-if="$slots.figures" class="ds-report-section__figures">
        <slot name="figures" />
      </div>
    </div>
    <div v-if="$slots.default" class="ds-report-section__body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
/* ADR-0254's one scale: title → text 16, block → block 24, sub-section → sub-section 48. */
.ds-report-section {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-3xl);
}

.ds-report-section + .ds-report-section:not(.ds-report-section--chapter) {
  margin-top: var(--ds-spacing-3xl);
}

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
  gap: var(--ds-spacing-xl);
}

.ds-report-section__title {
  display: flex;
  align-items: baseline;
  gap: var(--ds-spacing-lg);
  margin: 0;
  font: var(--ds-font-heading-xl);
  letter-spacing: var(--ds-letter-spacing-heading-xl);
  color: var(--ds-text-strong);
  break-after: avoid;
}

.ds-report-section__number {
  flex: none;
}

/* The number recedes: the title is what is read. */
.ds-report-section__number::before {
  content: counter(ds-report-section);
  color: var(--ds-text-subtlest);
  font-variant-numeric: tabular-nums;
}

.ds-report-section--level-2 .ds-report-section__number::before {
  content: counter(ds-report-section) "." counter(ds-report-subsection);
}

.ds-report-section__text {
  min-width: 0;
}

.ds-report-section__summary {
  max-width: 150mm;
  margin: 0;
  font: var(--ds-font-body-md);
  color: var(--ds-text-default);
}

.ds-report-section__figures {
  min-width: 0;
}

.ds-report-section__body {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-3xl);
}

/* ── A chapter's opening (ADR-0254) ───────────────────────────────── */
.ds-report-section--chapter {
  break-before: page;
}

.ds-report-section--chapter > .ds-report-section__lead {
  gap: var(--ds-spacing-4xl);
}

/* On screen the band crosses the sheet edge to edge. */
.ds-report-section__band {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-sm);
  margin: 0 -20mm;
  padding: 22mm 20mm 12mm;
  overflow: hidden;
  background-color: var(--ds-bg-brand-solid);
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

/* On screen, a chapter opens a « page »: air above its band. */
.ds-report-section--chapter:not(:first-child) {
  margin-top: var(--ds-spacing-6xl);
}

/* The band's texture (ADR-0254): 3 % ink, the report's one value, faded out
   under the words — the numeral, the title and the result stand on a plain
   green, the kaleidoscope shows only past them, toward the right edge. */
.ds-report-section__pattern {
  --brand-pattern-ink-alpha: 0.03;

  position: absolute;
  inset: 0;
  z-index: -1;
  mask-image: linear-gradient(to right, transparent 45%, black 95%);
}

.ds-report-section__band > .ds-report-section__title {
  flex-direction: column;
  align-items: flex-start;
  gap: var(--ds-spacing-sm);
  font: var(--ds-font-display-md);
  letter-spacing: var(--ds-letter-spacing-display-md);
  color: var(--ds-text-on-brand-solid);
}

/* Two digits, the brand's yellow on its green (4.86:1). */
.ds-report-section__band > .ds-report-section__title > .ds-report-section__number::before {
  content: counter(ds-report-section, decimal-leading-zero);
  font: var(--ds-font-display-lg);
  letter-spacing: var(--ds-letter-spacing-display-lg);
  color: var(--ds-color-accent-400); /* token-lint-disable no-raw-primitive — the brand sheet's yellow on its green, a categorical ink (ADR-0010) */
}

.ds-report-section__band > .ds-report-section__summary {
  max-width: 80%;
  margin-top: var(--ds-spacing-md);
  font: var(--ds-font-body-lg);
  color: var(--ds-text-on-brand-solid);
}

/*
  On paper: block flow — a break rule inside a flex column is the browser's to
  drop — and the lead (title, summary, figures) never cut. A chapter is its own
  page type (unscoped, below): no top or side margin, so the band reaches the
  edges; its content takes the text column back with its own 20mm.
*/
@media print {
  .ds-report-section,
  .ds-report-section__lead,
  .ds-report-section__body {
    display: block;
  }

  /* The lead is never cut, and never ends a page: it goes with the first block. */
  .ds-report-section__lead {
    break-inside: avoid;
    break-after: avoid;
  }

  .ds-report-section__lead > * + *,
  .ds-report-section__body > * + * {
    margin-top: var(--ds-spacing-3xl);
  }

  .ds-report-section__lead > .ds-report-section__summary {
    margin-top: var(--ds-spacing-xl);
  }

  .ds-report-section__body {
    margin-top: var(--ds-spacing-3xl);
  }

  /* A chapter that runs onto a second page keeps its 20mm there too: the
     padding is cloned on every fragment, and the band pulls back up to the edge. */
  /* The screen's air above a chapter does not print: its page starts at the band. */
  .ds-report-section--chapter,
  .ds-report-section--chapter:not(:first-child) {
    margin-top: 0 !important;
  }

  .ds-report-section--chapter {
    padding: 20mm 20mm 0;
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }

  .ds-report-section--chapter > .ds-report-section__lead > .ds-report-section__band {
    margin-top: -20mm;
  }

  .ds-report-section--chapter > .ds-report-section__lead > * + * {
    margin-top: var(--ds-spacing-4xl);
  }

  .ds-report-section + .ds-report-section:not(.ds-report-section--chapter) {
    margin-top: var(--ds-spacing-6xl);
  }
}
</style>

<style>
.ds-report-section--chapter {
  page: ds-report-chapter;
}
</style>
