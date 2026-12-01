<script setup lang="ts">
import { computed, useId } from 'vue'
import { Icon } from '../Icon'
import ChartLegendMark from '../ChartLegend/ChartLegendMark.vue'
import type { ReportMapShape } from './geometry'

/**
 * The key of a report's map or image (ADR-0254) — internal, shared by
 * `ReportMap` and `ReportFigure`. **Under the picture, on one line** (`line`,
 * the owner's choice C): always in the same place, it never hides a parcel —
 * a card in a corner moved from map to map and sat on the data. Without
 * `line`, a white card (the figure's « no image » message, centred on it):
 * a title, then **either** the categories (a mark the shape of what the map
 * draws, the word, the count at the end), **or** a measure's continuous ramp
 * and its two bounds, **or** — the picture has no value to show — a message: a
 * glyph, what is missing, why. It reads as part of the figure, not as a panel:
 * no shadow, a hairline.
 */
export interface ReportKeyEntry {
  key: string
  label: string
  color: string
  shape: ReportMapShape
  count?: string
}

export interface ReportKeyRamp {
  colors: string[]
  min: string
  max: string
}

interface Props {
  title?: string
  entries?: ReportKeyEntry[]
  ramp?: ReportKeyRamp
  /** The picture holds no value: the message replaces the key. */
  message?: string
  reason?: string
  /** Under the picture, on one line, no card. */
  line?: boolean
  /** The message names a hatch on the map: its swatch leads, in place of the glyph. */
  hatch?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: undefined,
  entries: () => [],
  ramp: undefined,
  message: undefined,
  reason: undefined,
  line: false,
  hatch: false,
})

const hatchId = `ds-report-key-hatch-${useId()}`

const gradient = computed(() => (props.ramp ? `linear-gradient(to right, ${props.ramp.colors.join(', ')})` : undefined))
const markShape = (s: ReportMapShape) => s
</script>

<template>
  <div class="ds-report-key" :class="{ 'ds-report-key--message': message, 'ds-report-key--line': line }">
    <template v-if="message">
      <svg v-if="hatch" class="ds-report-key__hatch" viewBox="0 0 18 14" aria-hidden="true">
        <defs>
          <pattern :id="hatchId" width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="4.5" class="ds-report-key__hatch-line" />
          </pattern>
        </defs>
        <rect x="0.75" y="0.75" width="16.5" height="12.5" rx="2" :fill="`url(#${hatchId})`" class="ds-report-key__hatch-edge" />
      </svg>
      <Icon v-else name="cloud-off" :size="20" class="ds-report-key__glyph" />
      <span class="ds-report-key__text">
        <span class="ds-report-key__title">{{ message }}</span>
        <span v-if="reason" class="ds-report-key__reason">{{ reason }}</span>
      </span>
    </template>
    <template v-else>
      <span v-if="title" class="ds-report-key__title">{{ title }}</span>
      <template v-if="ramp">
        <span v-if="line" class="ds-report-key__scale">
          <span class="ds-report-key__bound">{{ ramp.min }}</span>
          <span class="ds-report-key__ramp" :style="{ background: gradient }" aria-hidden="true" />
          <span class="ds-report-key__bound">{{ ramp.max }}</span>
        </span>
        <template v-else>
          <span class="ds-report-key__ramp" :style="{ background: gradient }" aria-hidden="true" />
          <span class="ds-report-key__bounds"><span>{{ ramp.min }}</span><span>{{ ramp.max }}</span></span>
        </template>
      </template>
      <ul v-else class="ds-report-key__entries">
        <li v-for="e in entries" :key="e.key" class="ds-report-key__entry">
          <ChartLegendMark :shape="markShape(e.shape)" :color="e.color" />
          <span class="ds-report-key__label">{{ e.label }}</span>
          <span v-if="e.count !== undefined" class="ds-report-key__count">{{ e.count }}</span>
        </li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
.ds-report-key {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-sm);
  box-sizing: border-box;
  min-width: 12rem;
  max-width: 60%;
  padding: var(--ds-spacing-md) var(--ds-spacing-lg);
  border-radius: var(--ds-radius-inner);
  background-color: var(--ds-bg-default);
  box-shadow: 0 0 0 var(--ds-border-width-default) var(--ds-border-subtle);
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

.ds-report-key--message {
  flex-direction: row;
  align-items: flex-start;
  gap: var(--ds-spacing-md);
}

.ds-report-key__glyph {
  flex: none;
  margin-top: var(--ds-spacing-xxs);
  color: var(--ds-text-subtle);
}

.ds-report-key__text {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-xxs);
}

.ds-report-key__title {
  font: var(--ds-font-label-md-strong);
  color: var(--ds-text-strong);
}

.ds-report-key__reason {
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
}

.ds-report-key__ramp {
  height: var(--ds-spacing-md);
  border-radius: var(--ds-radius-inner-sm);
}

.ds-report-key__bounds {
  display: flex;
  justify-content: space-between;
  font: var(--ds-font-body-sm);
  color: var(--ds-text-default);
}

.ds-report-key__bounds {
  font-variant-numeric: tabular-nums;
}

.ds-report-key__entries {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-xs);
  margin: 0;
  padding: 0;
  list-style: none;
}

.ds-report-key__entry {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  column-gap: var(--ds-spacing-md);
  font: var(--ds-font-body-sm);
  color: var(--ds-text-default);
}

.ds-report-key__count {
  font: var(--ds-font-label-md-strong);
  color: var(--ds-text-strong);
}

.ds-report-key__count {
  font-variant-numeric: tabular-nums;
}
/* ── Under the picture (`line`) ─────────────────────────────────────
   No card: the line sits on the block's grey, 12px under the picture —
   the caption → content gap read the other way — the title, then the
   entries, wrapping as a sentence does. */
.ds-report-key--line {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  column-gap: var(--ds-spacing-xl);
  row-gap: var(--ds-spacing-xs);
  min-width: 0;
  max-width: none;
  margin-top: var(--ds-spacing-lg);
  padding: 0;
  border-radius: 0;
  background-color: transparent;
  box-shadow: none;
}

.ds-report-key--line.ds-report-key--message {
  flex-wrap: nowrap;
  align-items: flex-start;
  column-gap: var(--ds-spacing-md);
}

.ds-report-key--line .ds-report-key__text {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: var(--ds-spacing-md);
}

.ds-report-key--line .ds-report-key__glyph {
  margin-top: 0;
}

.ds-report-key--line .ds-report-key__text {
  min-width: 0;
}

.ds-report-key--line .ds-report-key__entries {
  flex-direction: row;
  flex-wrap: wrap;
  column-gap: var(--ds-spacing-xl);
  row-gap: var(--ds-spacing-xs);
}

.ds-report-key--line .ds-report-key__entry {
  grid-template-columns: auto auto auto;
  column-gap: var(--ds-spacing-sm);
}

.ds-report-key--line .ds-report-key__ramp {
  flex: none;
  width: 8rem;
  height: var(--ds-spacing-md);
}

.ds-report-key__hatch {
  flex: none;
  /* A swatch the size of ChartLegendMark's zone, centred on the 20px line. */
  width: 18px;
  height: 14px;
  margin-top: 3px;
}

.ds-report-key__hatch-line {
  stroke: var(--ds-text-subtle);
  stroke-width: 1.5;
}

.ds-report-key__hatch-edge {
  stroke: var(--ds-text-subtle);
  stroke-width: 1.5;
}

.ds-report-key__scale {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-spacing-sm);
}

.ds-report-key__bound {
  font: var(--ds-font-body-sm);
  color: var(--ds-text-default);
}

.ds-report-key__bound {
  font-variant-numeric: tabular-nums;
}
</style>
