<script setup lang="ts">
import { computed } from 'vue'
import { BrandPattern } from '../BrandPattern'
import { ModuleIcon, type ModuleName } from '../ModuleIcon'
import { useReport } from './context'

/**
 * A report's cover (ADR-0253, ADR-0254) — **past six pages**, in `Report`'s
 * `#cover` slot, where it takes the head's place on a page of its own (on
 * paper a page type with no margin and no running texts).
 *
 * **What it says is closed** — nothing else goes on it:
 * - the **image**: the project's zone on the Tolbi basemap (`image`, rendered
 *   by the product — the package draws no basemap), the upper half of the page,
 *   edge to edge, a clean edge under it; absent, the green takes the page;
 * - the **module's mark**, the drawing alone (`variant="illustration"`) at 48 —
 *   the title's own size — in the brand sheet's ink F on the green: its greens
 *   turn white (the tree's green is 1.13:1 on the brand green), the yellow stays;
 * - the **kicker**: the module's name, alone;
 * - the **title**: the document's type and period — « Rapport de suivi 2025 » —
 *   never the project, three lines at most;
 * - the **subtitle**: the project's exact name, nothing added;
 * - the **landmarks**: Référence · Préparé pour · Édité le, and Méthode only
 *   when the document falls under one — on a fixed grid of four columns, the
 *   first wider, so a landmark sits at the same place on every cover.
 *
 * No Tolbi logo (the module's mark is the reference, the lockup signs every
 * page's foot), no status, no coordinates. The kaleidoscope is the green's
 * texture, at 3 % ink, at the foot.
 */
export interface ReportCoverDetail {
  label: string
  value: string
}

interface Props {
  /** Absent: the report's. */
  title?: string
  /** The project's exact name. */
  subject?: string
  /** Absent: the report's module. */
  module?: ModuleName
  /** Absent: the module's name. */
  kicker?: string
  /** The project's zone on the Tolbi basemap — an image the product renders. */
  image?: string
  /** The basemap's attribution, written small over the image. */
  imageCredit?: string
  /** Référence, Préparé pour, Édité le — and Méthode when there is one. Four at most. */
  details?: ReportCoverDetail[]
}

const props = withDefaults(defineProps<Props>(), {
  title: undefined,
  subject: undefined,
  module: undefined,
  kicker: undefined,
  image: undefined,
  imageCredit: '© TOLBI · © OpenStreetMap',
  details: () => [],
})

const report = useReport()
const shownTitle = computed(() => props.title ?? report?.title.value ?? '')
const shownModule = computed(() => props.module ?? report?.module.value)
const shownKicker = computed(() => props.kicker ?? shownModule.value)
const landmarks = computed(() => props.details.slice(0, 4))
</script>

<template>
  <section class="ds-report-cover" :class="{ 'ds-report-cover--no-image': !image && !$slots.image }">
    <div v-if="image || $slots.image" class="ds-report-cover__image">
      <slot name="image">
        <img :src="image" alt="" class="ds-report-cover__img">
      </slot>
      <span v-if="imageCredit" class="ds-report-cover__credit">{{ imageCredit }}</span>
    </div>

    <div class="ds-report-cover__body">
      <BrandPattern surface="brand" scale="sm" :fade="{ toward: 'bottom', from: 0, to: 0.75 }" class="ds-report-cover__pattern" aria-hidden="true" />

      <div class="ds-report-cover__heading">
        <ModuleIcon
          v-if="shownModule"
          :module="shownModule"
          variant="illustration"
          :size="48"
          :aria-label="null"
          class="ds-report-cover__mark"
        />
        <p v-if="shownKicker" class="ds-report-cover__kicker">{{ shownKicker }}</p>
        <h1 class="ds-report-cover__title">{{ shownTitle }}</h1>
        <p v-if="subject" class="ds-report-cover__subject">{{ subject }}</p>
      </div>

      <dl v-if="landmarks.length" class="ds-report-cover__details">
        <div v-for="d in landmarks" :key="d.label" class="ds-report-cover__detail">
          <dt>{{ d.label }}</dt>
          <dd>{{ d.value }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
/*
  The whole first page, edge to edge: on screen it cancels the sheet's 20mm
  padding, on paper it is a page type of its own with no margin (the rule is
  unscoped, below).
*/
.ds-report-cover {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  height: 297mm;
  margin: -20mm -20mm 0;
  overflow: hidden;
  background-color: var(--ds-bg-brand-solid);
  break-after: page;
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

/* The upper half: the project's zone, edge to edge, a clean edge under it. */
.ds-report-cover__image {
  position: relative;
  flex: none;
  height: 168mm;
  overflow: hidden;
}

.ds-report-cover__img,
.ds-report-cover__image > :slotted(*) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ds-report-cover__credit {
  position: absolute;
  right: var(--ds-spacing-md);
  bottom: var(--ds-spacing-sm);
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
}

.ds-report-cover__body {
  position: relative;
  isolation: isolate;
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 14mm 20mm 16mm;
  color: var(--ds-text-on-brand-solid);
}

/* The kaleidoscope, quiet: the green's texture at the foot, at 3 % ink. */
.ds-report-cover__pattern {
  --brand-pattern-ink-alpha: 0.03;

  position: absolute;
  inset: auto 0 0;
  z-index: -1;
  height: 40mm;
}

/* The heading sits on the landmarks: the space above it grows. */
.ds-report-cover__heading {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-top: auto;
}

/* Ink F (the brand sheet): the drawing's greens turn white on the green, the yellow stays. */
.ds-report-cover__mark :deep([fill='#066938']) { /* token-lint-disable no-colour-literal — matches the drawing's own fill, it paints nothing */
  fill: var(--ds-text-on-brand-solid);
}

.ds-report-cover__kicker {
  margin: var(--ds-spacing-xl) 0 0;
  font: var(--ds-font-label-lg-strong);
  /* The brand's yellow on its green, 4.86:1 — the sheet's own pairing. */
  color: var(--ds-color-accent-400); /* token-lint-disable no-raw-primitive — the brand sheet's yellow on its green, a categorical ink (ADR-0010) */
}

/* Three lines at most: a cover title is a name, not a sentence. */
.ds-report-cover__title {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
  margin: var(--ds-spacing-xs) 0 0;
  font: var(--ds-font-display-lg);
  letter-spacing: var(--ds-letter-spacing-display-lg);
  color: var(--ds-text-on-brand-solid);
  text-wrap: balance;
}

.ds-report-cover__subject {
  margin: var(--ds-spacing-lg) 0 0;
  font: var(--ds-font-body-lg);
  color: var(--ds-text-on-brand-solid);
}

/* A fixed grid of four, the first wider: a landmark sits at the same place on every cover. */
.ds-report-cover__details {
  display: grid;
  grid-template-columns: minmax(max-content, 3fr) repeat(3, minmax(0, 2fr));
  column-gap: var(--ds-spacing-3xl);
  margin: 14mm 0 0;
  padding-top: var(--ds-spacing-lg);
  border-top: var(--ds-border-width-default) solid color-mix(in srgb, var(--ds-text-on-brand-solid) 55%, transparent);
}

.ds-report-cover__detail {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-xxs);
  min-width: 0;
}

.ds-report-cover__detail dt {
  font: var(--ds-font-body-sm);
  color: color-mix(in srgb, var(--ds-text-on-brand-solid) 72%, transparent);
}

/* A landmark stays in its column. The first is the reference's, never broken
   (it takes the width it needs); a longer value in the others goes to a
   second line at a space, never past the rule. */
.ds-report-cover__detail dd {
  margin: 0;
  font: var(--ds-font-label-lg-strong);
  color: var(--ds-text-on-brand-solid);
  text-wrap: balance;
}

.ds-report-cover__detail:first-child dd {
  white-space: nowrap;
}

@media print {
  .ds-report-cover {
    margin: 0;
  }
}
</style>

<style>
/* On paper, the cover is a page of its own, without margin or running texts. */
.ds-report-cover {
  page: ds-report-cover;
}

@page ds-report-cover {
  size: A4;
  margin: 0;
}
</style>
