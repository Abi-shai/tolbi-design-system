<script setup lang="ts">
import { SwapTransition } from '../SwapTransition'
import { computed, ref } from 'vue'
import ChartHoverLayer from './ChartHoverLayer.vue'
import { Spinner } from '../Spinner'
import { EmptyState } from '../EmptyState'
import { usePrintForm } from '../Report/context'

/**
 * The frame around a chart (ADR-0006): title, description, legend, axis ticks,
 * grid, loading and empty states — **everything but the data**. The plot comes
 * from the product's charting engine, in the default slot; the system ships no
 * engine.
 *
 * **Not `Sparkline`, and the two do not nest.** Reach for `ChartFrame` when the
 * reader must *read values off* the chart — axes, a legend, a tooltip from the
 * engine. Reach for `Sparkline` when a figure is already said beside it and the
 * line only says *which way it went*: no axis, no title, no interaction. A
 * sparkline in a frame grows axes and stops being one; a frame that drew its own
 * line would be an engine. The family: `ChartLegend` and `ChartTooltip` go with
 * a `ChartFrame`; `Sparkline` stands alone, beside a figure (`ProjectCard`'s
 * `#insight`, a `StatTile`); `MapLegend` and `MapTooltip` are a map's.
 *
 * **What a printed chart needs** (ADR-0253) is still chrome: a **reference
 * line** (`references` — a threshold, a benchmark), the **zero rule** when the
 * axis runs below it, and the **forecast** (`forecastFrom` — from that column
 * on, a lighter ground and its word). The series stay the engine's, under two
 * rules the frame cannot draw but states: **a forecast series is dashed**
 * (`ChartLegend`'s `dashed` mark says so in the key), and **a missing value is
 * a gap** — `null` breaks the line, never interpolated (Chart.js
 * `spanGaps: false`, ECharts `connectNulls: false`); the frame's own markers
 * already skip a `null`. The **printed form** — on inside a `Report` — has no
 * hover and no transition.
 */
/**
 * Where a chart's columns sit (ADR-0180): `band` — a bar per column, the
 * column's centre; `point` — a line's points, first and last on the plot's
 * edges.
 */
export type ChartXScale = 'band' | 'point'

/** One series' dot under the hover: a value per column, its colour, a ring when `dashed` (a reference). */
/** A horizontal line at a value of the y axis — a threshold, a benchmark (ADR-0253). */
export interface ChartReference {
  value: number
  /** Written at the line's end — « Seuil 0,144 ». */
  label?: string
}

export interface ChartMarker {
  values: (number | null)[]
  /** Any CSS colour — the data's, never imposed (pass `var(--ds-chart-sequential-4)`, …). */
  color: string
  dashed?: boolean
}

interface Props {
  title?: string
  /** One sentence under the title — what is measured, the threshold it is held to (ADR-0096). */
  description?: string
  /** Height of the plot area. The frame never guesses it from content. */
  height?: number | string
  /** Left-hand tick labels, top to bottom. */
  yTicks?: string[]
  /** Bottom labels, left to right. */
  xTicks?: string[]
  /** Horizontal grid lines behind the plot. */
  grid?: boolean
  loading?: boolean
  /** Renders the empty state instead of the plot. */
  empty?: boolean
  emptyTitle?: string
  emptyDescription?: string
  /**
   * How many columns the chart has (ADR-0180). Given, the plot takes a hover:
   * one target per column over its whole height (a short bar is as easy to
   * point at as a tall one), ← → on the keyboard, `v-model:hover`.
   */
  columns?: number
  xScale?: ChartXScale
  /** The y axis' bounds, bottom then top — to place the `markers`. */
  yDomain?: [number, number]
  /** A dot per series on the hovered column. */
  markers?: ChartMarker[]
  /** The vertical guide on the hovered column. Default: on for `point`, or when there are markers. */
  guide?: boolean
  /** Lines at values of the y axis — placed on `yDomain` (ADR-0253). */
  references?: ChartReference[]
  /** From this column on, the values are forecast: a lighter ground and `forecastLabel`. Needs `columns`. */
  forecastFrom?: number
  forecastLabel?: string
  /** The printed form: no hover, no transition. Absent, it is on inside a `Report`. */
  print?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  height: 240,
  yTicks: () => [],
  xTicks: () => [],
  grid: true,
  loading: false,
  empty: false,
  emptyTitle: 'Aucune donnée sur la période',
  columns: 0,
  xScale: 'band',
  yDomain: undefined,
  markers: () => [],
  guide: undefined,
  references: () => [],
  forecastFrom: undefined,
  forecastLabel: 'Prévu',
  print: undefined,
})

const printed = usePrintForm(() => props.print)

/* A value's height on the plot, from the top, in percent — `null` off the axis. */
function topOf(value: number): number | null {
  if (!props.yDomain) return null
  const [lo, hi] = props.yDomain
  if (hi === lo || value < Math.min(lo, hi) || value > Math.max(lo, hi)) return null
  return ((hi - value) / (hi - lo)) * 100
}

const referenceLines = computed(() =>
  props.references
    .map(r => ({ ...r, top: topOf(r.value) }))
    .filter((r): r is ChartReference & { top: number } => r.top !== null),
)

/* The zero rule, only when the axis crosses zero — at a bound it is the axis' own edge. */
const zeroTop = computed(() => {
  if (!props.yDomain) return null
  const [lo, hi] = props.yDomain
  return Math.min(lo, hi) < 0 && Math.max(lo, hi) > 0 ? topOf(0) : null
})

/* Where the forecast starts, in percent of the plot's width: a band's left
   edge, or the point itself. */
const forecastLeft = computed(() => {
  const i = props.forecastFrom
  if (i === undefined || props.columns < 1 || i < 0 || i >= props.columns) return null
  if (props.xScale === 'point') return props.columns > 1 ? (i / (props.columns - 1)) * 100 : 0
  return (i / props.columns) * 100
})

/** The hovered column, `null` off the chart (ADR-0180). */
const hover = defineModel<number | null>('hover', { default: null })

defineSlots<{
  default?: (props: { hover: number | null }) => unknown
  legend?: () => unknown
  /** The bubble for the hovered column — the product's `ChartTooltip`. The frame places it. */
  tooltip?: (props: { index: number }) => unknown
}>()

const slotEl = ref<HTMLElement | null>(null)
const guideShown = computed(() => props.guide ?? (props.xScale === 'point' || props.markers.length > 0))

const plotHeight = computed(() =>
  typeof props.height === 'number' ? `${props.height}px` : props.height,
)

/*
 * One grid line per y tick keeps the rules and the labels on the same rhythm.
 * With no ticks, fall back to four bands, which reads as a chart rather than an
 * empty box.
 */
const gridLines = computed(() => (props.yTicks.length ? props.yTicks.length : 5))
</script>

<template>
  <figure class="ds-chart-frame" :class="{ 'ds-chart-frame--print': printed }">
    <figcaption v-if="title || description || $slots.legend" class="ds-chart-frame__head">
      <div v-if="title || description" class="ds-chart-frame__heading">
        <span v-if="title" class="ds-chart-frame__title">{{ title }}</span>
        <span v-if="description" class="ds-chart-frame__description">{{ description }}</span>
      </div>
      <div v-if="$slots.legend" class="ds-chart-frame__legend">
        <slot name="legend" />
      </div>
    </figcaption>

    <div class="ds-chart-frame__body">
      <div v-if="yTicks.length" class="ds-chart-frame__y-axis" aria-hidden="true">
        <span v-for="t in yTicks" :key="t" class="ds-chart-frame__tick">{{ t }}</span>
      </div>

      <div class="ds-chart-frame__plot-col">
        <div class="ds-chart-frame__plot" :style="{ height: plotHeight }">
          <div
            v-if="forecastLeft !== null && !empty && !loading"
            class="ds-chart-frame__forecast"
            :style="{ left: `${forecastLeft}%` }"
          >
            <span class="ds-chart-frame__forecast-label">{{ forecastLabel }}</span>
          </div>

          <div v-if="grid && !empty" class="ds-chart-frame__grid" aria-hidden="true">
            <span v-for="n in gridLines" :key="n" class="ds-chart-frame__grid-line" />
          </div>

          <SwapTransition>
            <div v-if="loading" class="ds-chart-frame__overlay">
              <Spinner :size="24" label="Chargement du graphique" />
            </div>

            <EmptyState
              v-else-if="empty"
              size="sm"
              icon="chart-line"
              :title="emptyTitle"
              :description="emptyDescription"
              class="ds-chart-frame__empty"
            />

            <!-- The plot itself. The design system supplies no renderer. -->
            <div v-else ref="slotEl" class="ds-chart-frame__slot">
              <slot :hover="hover" />
            </div>
          </SwapTransition>

          <template v-if="!loading && !empty">
            <span v-if="zeroTop !== null" class="ds-chart-frame__zero" :style="{ top: `${zeroTop}%` }" aria-hidden="true" />
            <span
              v-for="r in referenceLines"
              :key="r.value"
              class="ds-chart-frame__reference"
              :style="{ top: `${r.top}%` }"
            >
              <span v-if="r.label" class="ds-chart-frame__reference-label">{{ r.label }}</span>
            </span>
          </template>

          <ChartHoverLayer
            v-if="columns > 0 && !loading && !empty && !printed"
            v-model="hover"
            :columns="columns"
            :x-scale="xScale"
            :y-domain="yDomain"
            :markers="markers"
            :guide="guideShown"
            :label="title ?? 'Graphique'"
            :plot="slotEl"
          >
            <template v-if="$slots.tooltip" #tooltip="{ index }"><slot name="tooltip" :index="index" /></template>
          </ChartHoverLayer>
        </div>

        <div v-if="xTicks.length && !empty" class="ds-chart-frame__x-axis" aria-hidden="true">
          <span v-for="t in xTicks" :key="t" class="ds-chart-frame__tick">{{ t }}</span>
        </div>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.ds-chart-frame {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-xl);
  margin: 0;
  min-width: 0;
  font-family: var(--ds-typography-font-family-poppins);
}

.ds-chart-frame__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--ds-spacing-xl);
  flex-wrap: wrap;
}

.ds-chart-frame__heading {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-xs);
  min-width: 0;
}

.ds-chart-frame__title {
  font: var(--ds-font-heading-md);
  color: var(--ds-text-strong);
}

.ds-chart-frame__description {
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
}

.ds-chart-frame__body {
  display: flex;
  gap: var(--ds-spacing-lg);
  min-width: 0;
}

.ds-chart-frame__plot-col {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-md);
  flex: 1 1 auto;
  min-width: 0;
}

.ds-chart-frame__plot {
  position: relative;
  min-width: 0;
}

/* ── Axes ─────────────────────────────────────────────────────────── */
.ds-chart-frame__y-axis {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-end;
  flex-shrink: 0;
  /* Aligns the first tick with the first grid line rather than the box top. */
  transform: translateY(-0.5em);
}

.ds-chart-frame__x-axis {
  display: flex;
  justify-content: space-between;
  gap: var(--ds-spacing-md);
  min-width: 0;
}

.ds-chart-frame__tick {
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtlest);
  white-space: nowrap;
}

.ds-chart-frame__tick {
  font-variant-numeric: tabular-nums;
}

/* ── Grid ─────────────────────────────────────────────────────────── */
.ds-chart-frame__grid {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  pointer-events: none;
}

.ds-chart-frame__grid-line {
  height: 1px;
  background-color: var(--ds-border-subtlest);
}

/* ── States ───────────────────────────────────────────────────────── */
.ds-chart-frame__slot,
.ds-chart-frame__overlay {
  position: absolute;
  inset: 0;
}

.ds-chart-frame__overlay {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--ds-text-subtlest);
}

.ds-chart-frame__empty { padding-block: var(--ds-spacing-xl); }

/*
  The bars the hover is not on fade (ADR-0180): the product tags its marks
  `data-chart-column="<index>"`, the hover marks the others `data-chart-dimmed`.
  Polaris' signal — the hovered group bright, the rest at about a third.
*/
.ds-chart-frame__slot :deep([data-chart-column]) {
  transition: opacity var(--ds-motion-duration-quick) var(--ds-motion-easing-default);
}

.ds-chart-frame__slot :deep([data-chart-dimmed]) {
  opacity: 0.35;
}

@media (prefers-reduced-motion: reduce) {
  .ds-chart-frame__slot :deep([data-chart-column]) {
    transition: none;
  }
}

/* ── Reference, zero, forecast (ADR-0253) ─────────────────────────── */
/* Above the plot, so a series never hides the line it is held to. */
.ds-chart-frame__reference,
.ds-chart-frame__zero {
  position: absolute;
  left: 0;
  right: 0;
  height: 0;
  pointer-events: none;
}

.ds-chart-frame__reference {
  border-top: var(--ds-border-width-strong) dashed var(--ds-chart-threshold);
}

.ds-chart-frame__reference-label {
  position: absolute;
  right: 0;
  bottom: var(--ds-spacing-xxs);
  padding-inline: var(--ds-spacing-xs);
  background-color: var(--ds-bg-default);
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
  white-space: nowrap;
}

/* Below zero the axis is a rule of its own, stronger than the grid. */
.ds-chart-frame__zero {
  border-top: var(--ds-border-width-default) solid var(--ds-border-default);
}

/* The forecast: behind the plot, a lighter ground from its first column. */
.ds-chart-frame__forecast {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  border-left: var(--ds-border-width-default) dashed var(--ds-border-default);
  background-color: var(--ds-bg-neutral-subtle);
  pointer-events: none;
}

.ds-chart-frame__forecast-label {
  position: absolute;
  top: var(--ds-spacing-xs);
  left: var(--ds-spacing-sm);
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
}

/* ── On paper ─────────────────────────────────────────────────────── */
.ds-chart-frame--print {
  break-inside: avoid;
}

.ds-chart-frame--print .ds-chart-frame__slot :deep([data-chart-column]) {
  transition: none;
}

.ds-chart-frame--print .ds-chart-frame__forecast {
  border-left-color: var(--ds-border-warning);
  background-color: var(--ds-bg-accent-subtle);
}

.ds-chart-frame--print .ds-chart-frame__forecast,
.ds-chart-frame--print .ds-chart-frame__reference-label {
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}
</style>
