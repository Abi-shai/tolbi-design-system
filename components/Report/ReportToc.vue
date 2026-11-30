<script setup lang="ts">
import { computed } from 'vue'
import { useReport } from './context'

/**
 * A report's table of contents (ADR-0253) — **read from its `ReportSection`s,
 * never written by hand**: their titles, their two levels, their numbers. A
 * long title wraps and its page number stays on the last line, aligned.
 *
 * **Page numbers need a paginated render**: Chrome has no `target-counter()`,
 * so the browser cannot say on which page a section lands. The product's server
 * that paginates the PDF passes them in `pages` (by section `id`); without it the
 * entries are links, without numbers.
 */
interface Props {
  title?: string
  /** A section's page, by its `id` — from a paginated render. */
  pages?: Record<string, number>
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Sommaire',
  pages: undefined,
})

const report = useReport()
const entries = computed(() => report?.outline.value ?? [])
const pageOf = (id: string) => props.pages?.[id]
</script>

<template>
  <nav v-if="entries.length" class="ds-report-toc" :aria-label="title">
    <p class="ds-report-toc__title">{{ title }}</p>
    <ol class="ds-report-toc__list">
      <li
        v-for="e in entries"
        :key="e.id"
        class="ds-report-toc__entry"
        :class="`ds-report-toc__entry--level-${e.level}`"
      >
        <span class="ds-report-toc__number">{{ e.number }}</span>
        <a :href="`#${e.id}`" class="ds-report-toc__link">{{ e.title }}</a>
        <span v-if="pageOf(e.id) !== undefined" class="ds-report-toc__page">{{ pageOf(e.id) }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.ds-report-toc {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-lg);
}

.ds-report-toc__title {
  margin: 0;
  font: var(--ds-font-heading-sm);
  color: var(--ds-text-strong);
}

.ds-report-toc__list {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-sm);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Number, title, page: the page on the title's last line, flush right. */
.ds-report-toc__entry {
  display: grid;
  grid-template-columns: 2.5rem minmax(0, 1fr) auto;
  align-items: last baseline;
  column-gap: var(--ds-spacing-md);
  font: var(--ds-font-body-md);
  color: var(--ds-text-default);
  break-inside: avoid;
}

.ds-report-toc__entry--level-1 {
  font: var(--ds-font-body-md-emphasis);
  color: var(--ds-text-strong);
}

/* A level 2 under its parent's title, not under its number. */
.ds-report-toc__entry--level-2 {
  padding-left: 2.5rem;
}

.ds-report-toc__entry--level-1:not(:first-child) {
  margin-top: var(--ds-spacing-sm);
}

.ds-report-toc__number {
  color: var(--ds-text-subtle);
  font-variant-numeric: tabular-nums;
}

.ds-report-toc__link {
  color: inherit;
  text-decoration: none;
}

.ds-report-toc__link:hover {
  text-decoration: underline;
}

.ds-report-toc__page {
  color: var(--ds-text-subtle);
  font-variant-numeric: tabular-nums;
}
</style>
