<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { cssString } from './context'

/**
 * A figure of a report (ADR-0253) — an image, a map (`ReportMap`) or a chart —
 * **full width, its ratio kept**, under a **numbered caption**: « Figure 2 — »
 * counted by the report in the order the figures appear, as the sections are.
 *
 * When the image **codes a measure** (a yield raster, an index), its value
 * scale goes under it: `scale`, the ramp and its two bounds. A map's key goes
 * in `#legend`.
 *
 * **An image that is not there is said**, never an empty frame: no `src` and no
 * slot, or an image that fails to load, draws the frame at its ratio with
 * `unavailableLabel` in it. On paper the figure is never cut.
 */
export interface ReportFigureScale {
  /** The ramp, low to high — any CSS colour (`var(--ds-chart-sequential-1)`, …). */
  colors: string[]
  min: string
  max: string
  unit?: string
}

interface Props {
  /** The sentence after « Figure n — ». */
  caption: string
  src?: string
  /** The image's text alternative; absent, the caption names it. */
  alt?: string
  /** The frame's ratio when there is nothing to keep one — `16 / 9`. */
  ratio?: string
  scale?: ReportFigureScale
  /** Said in the frame when the image is missing or fails. */
  unavailableLabel?: string
  /** « Figure » — the caption's word. */
  figureLabel?: string
  /** `false`: no number, the caption alone. */
  numbered?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  src: undefined,
  alt: undefined,
  ratio: '16 / 9',
  scale: undefined,
  unavailableLabel: 'Image indisponible',
  figureLabel: 'Figure',
  numbered: true,
})

const failed = ref(false)
watch(() => props.src, () => { failed.value = false })

const ramp = computed(() => {
  const c = props.scale?.colors ?? []
  return c.length > 1 ? `linear-gradient(to right, ${c.join(', ')})` : c[0]
})

const labelVar = computed(() => ({ '--report-figure-label': cssString(props.figureLabel) }))
</script>

<template>
  <figure class="ds-report-figure" :class="{ 'ds-report-figure--numbered': numbered }" :style="labelVar">
    <slot v-if="$slots.default" />
    <img
      v-else-if="src && !failed"
      :src="src"
      :alt="alt ?? caption"
      class="ds-report-figure__image"
      @error="failed = true"
    >
    <div v-else class="ds-report-figure__unavailable" :style="{ aspectRatio: ratio }">
      {{ unavailableLabel }}
    </div>

    <div v-if="scale && (src && !failed || $slots.default)" class="ds-report-figure__scale">
      <span class="ds-report-figure__bound">{{ scale.min }}</span>
      <span class="ds-report-figure__ramp" :style="{ background: ramp }" aria-hidden="true" />
      <span class="ds-report-figure__bound">{{ scale.unit ? `${scale.max} ${scale.unit}` : scale.max }}</span>
    </div>

    <div v-if="$slots.legend" class="ds-report-figure__legend">
      <slot name="legend" />
    </div>

    <figcaption class="ds-report-figure__caption">{{ caption }}</figcaption>
  </figure>
</template>

<style scoped>
.ds-report-figure {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-md);
  margin: 0;
  min-width: 0;
  break-inside: avoid;
}

.ds-report-figure--numbered {
  counter-increment: ds-report-figure;
}

.ds-report-figure__image {
  display: block;
  width: 100%;
  height: auto;
  border-radius: var(--ds-radius-inner);
}

.ds-report-figure__unavailable {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: var(--ds-spacing-xl);
  box-sizing: border-box;
  border: var(--ds-border-width-default) dashed var(--ds-border-default);
  border-radius: var(--ds-radius-inner);
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
  text-align: center;
}

/* The value scale: the bounds at the ramp's two ends, on one line. */
.ds-report-figure__scale {
  display: flex;
  align-items: center;
  gap: var(--ds-spacing-md);
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
  font-variant-numeric: tabular-nums;
}

.ds-report-figure__ramp {
  flex: 0 1 16rem;
  height: var(--ds-spacing-md);
  border-radius: var(--ds-radius-pill);
  box-shadow: inset 0 0 0 var(--ds-border-width-default) var(--ds-border-inset);
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

.ds-report-figure__bound {
  white-space: nowrap;
}

.ds-report-figure__caption {
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
}

/* « Figure 2 — », counted by the report (`.ds-report` resets the count). */
.ds-report-figure--numbered .ds-report-figure__caption::before {
  content: var(--report-figure-label) " " counter(ds-report-figure) " — ";
  font: var(--ds-font-body-sm-emphasis);
  color: var(--ds-text-default);
}
</style>
