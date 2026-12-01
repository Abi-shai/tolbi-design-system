<script setup lang="ts">
import { computed } from 'vue'
import { BrandPattern } from '../BrandPattern'
import { ModuleIcon } from '../ModuleIcon'
import { useReport } from './context'

/**
 * A report's table of contents (ADR-0253) — **read from its `ReportSection`s,
 * never written by hand**: their titles, their two levels, their numbers. A
 * long title wraps and its page number stays on the last line, aligned.
 *
 * **A page of its own** (ADR-0254): a green column down the left edge — the
 * module's mark in ink F at its head, « Sommaire » in `display-md`, the
 * kaleidoscope at 3 % at its foot, nothing else — and the chapters on the white
 * beside it: a two-digit numeral in the brand's ink, the title, its level 2s on
 * one line under it, the page at the end. On paper a page type with no margin,
 * so the column reaches the edges.
 *
 * **Page numbers need a paginated render**: Chrome has no `target-counter()`,
 * so the browser cannot say on which page a section lands. The product's server
 * that paginates the PDF passes them in `pages` (by section `id`); without it the
 * entries are links, without numbers. Nothing reacts: a link in a PDF, no
 * underline, no hover.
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

/* The chapters, each with its level 2s under it. */
const chapters = computed(() => {
  const out: { id: string; title: string; number: string; children: { id: string; title: string; number: string }[] }[] = []
  for (const e of report?.outline.value ?? []) {
    if (e.level === 1) out.push({ ...e, number: e.number.padStart(2, '0'), children: [] })
    else out[out.length - 1]?.children.push(e)
  }
  return out
})

const pageOf = (id: string) => props.pages?.[id]
const module = computed(() => report?.module.value)
</script>

<template>
  <nav v-if="chapters.length" class="ds-report-toc" :aria-label="title">
    <div class="ds-report-toc__band">
      <BrandPattern surface="brand" scale="sm" :fade="{ toward: 'bottom', from: 0, to: 0.6 }" class="ds-report-toc__pattern" aria-hidden="true" />
      <ModuleIcon v-if="module" :module="module" variant="illustration" :size="48" :aria-label="null" class="ds-report-toc__mark" />
      <p class="ds-report-toc__title">{{ title }}</p>
    </div>
    <ol class="ds-report-toc__list">
      <li v-for="c in chapters" :key="c.id" class="ds-report-toc__entry">
        <span class="ds-report-toc__number">{{ c.number }}</span>
        <div class="ds-report-toc__text">
          <a :href="`#${c.id}`" class="ds-report-toc__link">{{ c.title }}</a>
          <p v-if="c.children.length" class="ds-report-toc__children">
            <template v-for="(k, i) in c.children" :key="k.id"><template v-if="i"> · </template><a :href="`#${k.id}`" class="ds-report-toc__sub">{{ k.title }}</a></template>
          </p>
        </div>
        <span v-if="pageOf(c.id) !== undefined" class="ds-report-toc__page">{{ pageOf(c.id) }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
/* The whole page: on screen it cancels the sheet's 20mm at the sides. */
.ds-report-toc {
  display: grid;
  grid-template-columns: 62mm minmax(0, 1fr);
  box-sizing: border-box;
  height: 297mm;
  margin-inline: -20mm;
  break-before: page;
  break-after: page;
}

.ds-report-toc__band {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-3xl);
  padding: 20mm 12mm;
  overflow: hidden;
  background-color: var(--ds-bg-brand-solid);
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

/* The kaleidoscope at the column's foot, quiet, fading upward. */
.ds-report-toc__pattern {
  --brand-pattern-ink-alpha: 0.03;

  position: absolute;
  inset: auto 0 0;
  z-index: -1;
  height: 40%;
}

/* Ink F: the drawing's greens turn white on the green, the yellow stays. */
.ds-report-toc__mark :deep([fill='#066938']) { /* token-lint-disable no-colour-literal — matches the drawing's own fill, it paints nothing */
  fill: var(--ds-text-on-brand-solid);
}

.ds-report-toc__title {
  margin: 0;
  font: var(--ds-font-display-md);
  letter-spacing: var(--ds-letter-spacing-display-md);
  color: var(--ds-text-on-brand-solid);
}

.ds-report-toc__list {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 38mm 20mm 20mm 14mm;
  list-style: none;
}

/* Numeral, title, page: the page on the title's first line, flush right. */
.ds-report-toc__entry {
  display: grid;
  grid-template-columns: var(--ds-spacing-5xl) minmax(0, 1fr) auto;
  align-items: baseline;
  column-gap: var(--ds-spacing-lg);
  padding-block: var(--ds-spacing-lg);
  border-bottom: var(--ds-border-width-default) solid var(--ds-border-subtle);
  break-inside: avoid;
}

.ds-report-toc__number {
  font: var(--ds-font-label-2xl);
  color: var(--ds-text-brand);
}

.ds-report-toc__number {
  font-variant-numeric: tabular-nums;
}

.ds-report-toc__text {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-xxs);
  min-width: 0;
}

/* A link in the PDF, nothing that looks like one: no underline, no colour. */
.ds-report-toc__link {
  font: var(--ds-font-label-lg-strong);
  color: var(--ds-text-strong);
  text-decoration: none;
}

.ds-report-toc__children {
  margin: 0;
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
}

.ds-report-toc__sub {
  color: inherit;
  text-decoration: none;
}

.ds-report-toc__page {
  font: var(--ds-font-body-md);
  color: var(--ds-text-subtle);
}

.ds-report-toc__page {
  font-variant-numeric: tabular-nums;
}

@media print {
  .ds-report-toc {
    margin: 0;
  }
}
</style>

<style>
/* On paper the contents are a page of their own, without margin or running texts. */
.ds-report-toc {
  page: ds-report-toc;
}

@page ds-report-toc {
  size: A4;
  margin: 0;
}
</style>
