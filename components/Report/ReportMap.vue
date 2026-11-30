<script setup lang="ts">
import { computed } from 'vue'
import ReportBlock from './ReportBlock.vue'
import ReportKey, { type ReportKeyEntry } from './ReportKey.vue'
import { drawLayers, type ReportMapLayer } from './geometry'

/**
 * A report's map (ADR-0253, ADR-0254) — a figure that prints, not a map one
 * handles. Lifted from etolbi's `report-doc-map.vue`. It shows **where the
 * parcels are and what state they are in**, or **a value spread over them**.
 *
 * - **The ground is the Tolbi basemap**, rendered by the product for the
 *   project's extent (`image` + its `bounds` [west, south, east, north]): the
 *   package draws no basemap, it places the shapes on it in Web Mercator.
 *   Without one, a white ground framed on the shapes.
 * - **The key is a card on the map**, in the corner with the fewest shapes: its
 *   title (`keyTitle`), each category's mark — the shape the map draws — its
 *   word and its count. North and the scale take two other corners.
 * - **A measure** (`measure`): the parcels filled along the sequential ramp
 *   (`chart-sequential-1…5`, ADR-0096), the key a continuous ramp and its bounds.
 * - **No value to show** (`unavailable`, the reason in `unavailableReason`):
 *   the parcels' outlines alone, in a neutral ink, and the message in the key's
 *   place — the figure still says where, never something false.
 * - **Past 500 shapes, points**; no geometry at all, the block says so.
 *
 * It sits in a `ReportBlock`: its caption above (one sentence), its source
 * below (with the basemap's attribution).
 */
export type { ReportMapShape, ReportMapGeometry, ReportMapFeature, ReportMapLayer } from './geometry'

export interface ReportMapMeasure {
  /** The feature property that holds the value. */
  property: string
  min: number
  max: number
  /** The key's title — « Carbone (tCO2e/ha) ». */
  label: string
}

interface Props {
  layers: ReportMapLayer[]
  /** One sentence: what the map shows. */
  caption: string
  source?: string
  /** The key's title — « Statut des parcelles ». */
  keyTitle?: string
  /** The Tolbi basemap for the extent, rendered by the product. */
  image?: string
  /** The image's extent, [west, south, east, north] in degrees. Required with `image`. */
  bounds?: [number, number, number, number]
  measure?: ReportMapMeasure
  /** The picture has no value to show: the outlines alone and this message. */
  unavailable?: string
  unavailableReason?: string
  /** Past this many shapes, the outlines are drawn as points. */
  pointThreshold?: number
  /** Said in the block when there is no geometry. */
  emptyLabel?: string
  /** Writes the counts, the bounds and the scale. */
  locale?: string
}

const props = withDefaults(defineProps<Props>(), {
  source: undefined,
  keyTitle: undefined,
  image: undefined,
  bounds: undefined,
  measure: undefined,
  unavailable: undefined,
  unavailableReason: undefined,
  pointThreshold: 500,
  emptyLabel: 'Contours indisponibles pour ce projet',
  locale: 'fr-FR',
})

/* The drawing's own units: the SVG scales to the page, the strokes with it. */
const W = 1000
const MARK = 9

const drawing = computed(() =>
  drawLayers(props.layers, {
    width: W,
    padding: 48,
    minHeight: 400,
    maxHeight: 620,
    pointThreshold: props.pointThreshold,
    bounds: props.image ? props.bounds : undefined,
  }),
)

const RAMP = [1, 2, 3, 4, 5].map(i => `var(--ds-chart-sequential-${i})`)

/* A value's colour on the ramp: between its two neighbouring steps. */
function rampColor(value: unknown): string {
  const m = props.measure
  const v = typeof value === 'number' ? value : Number(value)
  if (!m || !Number.isFinite(v)) return 'var(--ds-bg-neutral)'
  const t = Math.min(1, Math.max(0, (v - m.min) / (m.max - m.min || 1))) * (RAMP.length - 1)
  const i = Math.min(RAMP.length - 2, Math.floor(t))
  const f = Math.round((t - i) * 100)
  return `color-mix(in srgb, ${RAMP[i + 1]} ${f}%, ${RAMP[i]})`
}

const mode = computed(() => (props.unavailable ? 'unavailable' : props.measure ? 'measure' : 'status'))

/* The emptiest corner takes the key; north and the scale take two others. */
type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
const corners = computed(() => {
  const d = drawing.value
  const count: Record<Corner, number> = { 'top-left': 0, 'top-right': 0, 'bottom-left': 0, 'bottom-right': 0 }
  if (d) {
    for (const [x, y] of d.vertices) {
      const c = `${y < d.height * 0.45 ? 'top' : y > d.height * 0.55 ? 'bottom' : 'mid'}-${x < W * 0.4 ? 'left' : x > W * 0.6 ? 'right' : 'mid'}`
      if (c in count) count[c as Corner] += 1
    }
  }
  const key = (Object.keys(count) as Corner[]).sort((a, b) => count[a] - count[b])[0]
  const north: Corner = key === 'top-right' ? 'top-left' : 'top-right'
  const scale: Corner = key === 'bottom-left' ? 'bottom-right' : 'bottom-left'
  return { key, north, scale }
})

const entries = computed<ReportKeyEntry[]>(() =>
  props.layers
    .filter(l => l.features.length)
    .map(l => ({
      key: l.key,
      label: l.label,
      color: l.color,
      shape: drawing.value?.shapeOf(l) ?? l.shape,
      count: l.count === undefined ? undefined : l.count.toLocaleString(props.locale),
    })),
)

const ramp = computed(() =>
  props.measure
    ? {
        colors: RAMP,
        min: props.measure.min.toLocaleString(props.locale),
        max: props.measure.max.toLocaleString(props.locale),
      }
    : undefined,
)

/* A round scale (1, 2, 5 × 10ⁿ km) that fits in a fifth of the width. */
const scale = computed(() => {
  const d = drawing.value
  if (!d) return null
  const target = (W / 5) * d.kmPerUnit
  const power = 10 ** Math.floor(Math.log10(target))
  const km = [5, 2, 1].map(n => n * power).find(n => n <= target) ?? power
  return {
    width: `${((km / d.kmPerUnit / W) * 100).toFixed(2)}cqi`,
    label: km >= 1 ? `${km.toLocaleString(props.locale)} km` : `${Math.round(km * 1000).toLocaleString(props.locale)} m`,
  }
})

const fillOf = (layer: { shape: string; color: string }, feature: { properties?: Record<string, unknown> | null }) => {
  if (mode.value === 'unavailable') return 'none'
  if (mode.value === 'measure') return rampColor(feature.properties?.[props.measure!.property])
  return layer.shape === 'zone' ? layer.color : 'none'
}
const strokeOf = (layer: { color: string }) =>
  mode.value === 'unavailable' ? 'var(--ds-text-subtlest)' : mode.value === 'measure' ? 'var(--ds-bg-default)' : layer.color
</script>

<template>
  <ReportBlock :caption="caption" :source="source">
    <div v-if="drawing" class="ds-report-map" :style="{ aspectRatio: `${W} / ${drawing.height}` }">
      <img v-if="image" :src="image" alt="" class="ds-report-map__basemap">
      <svg class="ds-report-map__plot" :viewBox="`0 0 ${W} ${drawing.height}`" role="img" :aria-label="caption">
        <g v-for="layer in drawing.layers" :key="layer.key">
          <path
            v-for="(d, index) in layer.paths"
            :key="`p${index}`"
            :d="d"
            :style="{ fill: fillOf(layer, layer.features[index]), stroke: strokeOf(layer) }"
            :fill-opacity="mode === 'status' && layer.shape === 'zone' ? 0.28 : undefined"
            :stroke-width="mode === 'measure' ? 1.5 : layer.shape === 'ring' ? 2.5 : 2"
            :stroke-dasharray="mode === 'status' && layer.shape === 'ring' ? '6 4' : undefined"
            stroke-linejoin="round"
          />
          <template v-for="(point, index) in layer.points" :key="`m${index}`">
            <rect
              v-if="layer.shape === 'square'"
              :x="point[0] - MARK / 2"
              :y="point[1] - MARK / 2"
              :width="MARK"
              :height="MARK"
              :style="{ fill: mode === 'measure' ? fillOf(layer, layer.features[index]) : layer.color }"
              class="ds-report-map__mark"
            />
            <circle
              v-else
              :cx="point[0]"
              :cy="point[1]"
              :r="MARK / 2"
              :style="{ fill: mode === 'measure' ? fillOf(layer, layer.features[index]) : layer.color }"
              class="ds-report-map__mark"
            />
          </template>
        </g>
      </svg>

      <ReportKey
        class="ds-report-map__key"
        :class="`ds-report-map__at--${corners.key}`"
        :title="mode === 'measure' ? measure?.label : keyTitle"
        :entries="mode === 'status' ? entries : []"
        :ramp="mode === 'measure' ? ramp : undefined"
        :message="unavailable"
        :reason="unavailableReason"
      />
      <span class="ds-report-map__north" :class="`ds-report-map__at--${corners.north}`" aria-hidden="true">N ↑</span>
      <span v-if="scale" class="ds-report-map__scale" :class="`ds-report-map__at--${corners.scale}`" aria-hidden="true">
        <i :style="{ width: scale.width }" />{{ scale.label }}
      </span>
    </div>
    <p v-else class="ds-report-map__empty">{{ emptyLabel }}</p>
  </ReportBlock>
</template>

<style scoped>
.ds-report-map {
  position: relative;
  container-type: inline-size;
  overflow: hidden;
  border-radius: var(--ds-radius-inner-sm);
  background-color: var(--ds-bg-default);
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

.ds-report-map__basemap,
.ds-report-map__plot {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.ds-report-map__basemap {
  object-fit: cover;
}

.ds-report-map__mark {
  stroke: var(--ds-bg-default);
  stroke-width: 1.5;
}

/* The corners: 12px in from the map's edges. */
.ds-report-map__key,
.ds-report-map__north,
.ds-report-map__scale {
  position: absolute;
}

.ds-report-map__at--top-left { top: var(--ds-spacing-lg); left: var(--ds-spacing-lg); }
.ds-report-map__at--top-right { top: var(--ds-spacing-lg); right: var(--ds-spacing-lg); }
.ds-report-map__at--bottom-left { bottom: var(--ds-spacing-lg); left: var(--ds-spacing-lg); }
.ds-report-map__at--bottom-right { bottom: var(--ds-spacing-lg); right: var(--ds-spacing-lg); }

.ds-report-map__north {
  font: var(--ds-font-label-md-strong);
  color: var(--ds-text-strong);
}

/* The bar is a fraction of the map's width, the scale's own measure. */
.ds-report-map__scale {
  display: flex;
  align-items: flex-end;
  gap: var(--ds-spacing-sm);
  font: var(--ds-font-body-sm);
  color: var(--ds-text-strong);
}

.ds-report-map__scale i {
  display: block;
  flex: none;
  height: var(--ds-spacing-sm);
  border: var(--ds-border-width-strong) solid var(--ds-text-strong);
  border-top: 0;
}

.ds-report-map__empty {
  margin: 0;
  font: var(--ds-font-body-md);
  color: var(--ds-text-subtle);
}
</style>
