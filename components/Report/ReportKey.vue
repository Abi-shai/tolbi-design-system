<script setup lang="ts">
import { computed } from 'vue'
import { Icon } from '../Icon'
import ChartLegendMark from '../ChartLegend/ChartLegendMark.vue'
import type { ReportMapShape } from './geometry'

/**
 * The key of a report's map or image (ADR-0254) — internal, shared by
 * `ReportMap` and `ReportFigure`. A white card in a corner of the picture:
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
}

const props = withDefaults(defineProps<Props>(), {
  title: undefined,
  entries: () => [],
  ramp: undefined,
  message: undefined,
  reason: undefined,
})

const gradient = computed(() => (props.ramp ? `linear-gradient(to right, ${props.ramp.colors.join(', ')})` : undefined))
const markShape = (s: ReportMapShape) => s
</script>

<template>
  <div class="ds-report-key" :class="{ 'ds-report-key--message': message }">
    <template v-if="message">
      <Icon name="cloud-off" :size="20" class="ds-report-key__glyph" />
      <span class="ds-report-key__text">
        <span class="ds-report-key__title">{{ message }}</span>
        <span v-if="reason" class="ds-report-key__reason">{{ reason }}</span>
      </span>
    </template>
    <template v-else>
      <span v-if="title" class="ds-report-key__title">{{ title }}</span>
      <template v-if="ramp">
        <span class="ds-report-key__ramp" :style="{ background: gradient }" aria-hidden="true" />
        <span class="ds-report-key__bounds"><span>{{ ramp.min }}</span><span>{{ ramp.max }}</span></span>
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
</style>
