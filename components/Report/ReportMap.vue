<script setup lang="ts">
import { computed } from 'vue'
import { ChartLegend, type ChartLegendItem } from '../ChartLegend'
import ReportFigure from './ReportFigure.vue'

/**
 * A report's map (ADR-0253) — a figure that prints, not a map one handles.
 * Lifted from etolbi's `report-doc-map.vue`, where every report drew its own.
 * The project's layers in SVG (outlines, points), framed on their extent, a
 * **scale always** at the bottom left, the key under the map **with its
 * counts** (`ChartLegend`, a map's marks: `zone`, `ring`, `square`, `circle`),
 * and the numbered caption of `ReportFigure`, which it renders (ADR-0001).
 *
 * **No basemap**: paper has no tiles, the ground is flat, and the full
 * geolocation is in the annexes (GeoJSON, KML). **Past 500 shapes the outlines
 * become points** — 2 000 parcels drawn as outlines print as a smudge. With no
 * geometry at all, the frame says so (`unavailableLabel`).
 *
 * The geometry is GeoJSON's (`Polygon`, `MultiPolygon`, `Point`), typed here
 * so the package depends on nothing.
 */
export type ReportMapShape = 'zone' | 'ring' | 'square' | 'circle'

export interface ReportMapGeometry {
  type: string
  coordinates: unknown
}

export interface ReportMapFeature {
  geometry: ReportMapGeometry | null
}

export interface ReportMapLayer {
  key: string
  label: string
  features: ReportMapFeature[]
  /** Any CSS colour — the data's (`var(--ds-chart-status-warning)`, …). */
  color: string
  /** `zone` a tinted outline, `ring` a dashed outline alone, `square` / `circle` a point (an outline shrinks to its centre). */
  shape: ReportMapShape
  /** The figure read in the key; absent, none. */
  count?: number
}

interface Props {
  layers: ReportMapLayer[]
  caption: string
  /** Past this many shapes, the outlines are drawn as points. */
  pointThreshold?: number
  /** Said in the frame when there is no geometry. */
  unavailableLabel?: string
  /** Writes the counts and the scale. */
  locale?: string
  figureLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  pointThreshold: 500,
  unavailableLabel: 'Contours indisponibles pour ce projet',
  locale: 'fr-FR',
  figureLabel: 'Figure',
})

type Position = number[]

/* The drawing's own units: the SVG scales to the page, the strokes with it. */
const W = 1000
const PAD = 28
const MARK = 9

const ringsOf = (geometry: ReportMapGeometry | null): Position[][] => {
  if (!geometry) return []
  if (geometry.type === 'Polygon') return geometry.coordinates as Position[][]
  if (geometry.type === 'MultiPolygon') return (geometry.coordinates as Position[][][]).flat()
  if (geometry.type === 'Point') return [[geometry.coordinates as Position]]
  return []
}

const centre = (rings: Position[][]): Position => {
  const outer = rings[0] ?? []
  const sum = outer.reduce((acc, p) => [acc[0] + p[0], acc[1] + p[1]], [0, 0])
  return [sum[0] / Math.max(1, outer.length), sum[1] / Math.max(1, outer.length)]
}

/* Too many outlines to read: every layer drawn as points. */
const asPoints = computed(() =>
  props.layers.reduce((n, l) => n + l.features.filter(f => f.geometry).length, 0) > props.pointThreshold,
)

const shapeOf = (layer: ReportMapLayer): ReportMapShape =>
  asPoints.value && (layer.shape === 'zone' || layer.shape === 'ring') ? 'circle' : layer.shape

/* The extent of every layer, in degrees; the longitude brought to the mean latitude. */
const extent = computed(() => {
  const all = props.layers.flatMap(layer => layer.features.flatMap(f => ringsOf(f.geometry).flat()))
  if (!all.length) return null
  const lons = all.map(p => p[0])
  const lats = all.map(p => p[1])
  const [minLon, maxLon, minLat, maxLat] = [Math.min(...lons), Math.max(...lons), Math.min(...lats), Math.max(...lats)]
  const k = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180)
  return { minLon, maxLat, k, spanX: Math.max(1e-6, (maxLon - minLon) * k), spanY: Math.max(1e-6, maxLat - minLat) }
})

/* The height follows the extent's shape, between a band and nearly a square. */
const height = computed(() =>
  extent.value ? Math.round(Math.min(720, Math.max(380, (W * extent.value.spanY) / extent.value.spanX))) : 380,
)

/* Degrees → the figure's units, the extent centred in the frame less its margin. */
const project = computed(() => {
  const e = extent.value
  if (!e) return null
  const unit = Math.min((W - 2 * PAD) / e.spanX, (height.value - 2 * PAD) / e.spanY)
  const offX = (W - e.spanX * unit) / 2
  const offY = (height.value - e.spanY * unit) / 2
  return {
    unit,
    at: (p: Position): [number, number] => [offX + (p[0] - e.minLon) * e.k * unit, offY + (e.maxLat - p[1]) * unit],
  }
})

const drawn = computed(() => {
  const proj = project.value
  if (!proj) return []
  return props.layers.map(layer => {
    const shape = shapeOf(layer)
    const shapes = layer.features.map(f => ringsOf(f.geometry)).filter(rings => rings.length)
    const isPoint = shape === 'square' || shape === 'circle'
    return {
      key: layer.key,
      color: layer.color,
      shape,
      paths: isPoint
        ? []
        : shapes.map(rings => rings.map(ring => `M${ring.map(p => proj.at(p).map(v => v.toFixed(1)).join(' ')).join('L')}Z`).join('')),
      points: isPoint ? shapes.map(rings => proj.at(rings.length === 1 && rings[0].length === 1 ? rings[0][0] : centre(rings))) : [],
    }
  })
})

/* A round scale (1, 2, 5 × 10ⁿ km) that fits in a fifth of the width. */
const scale = computed(() => {
  const proj = project.value
  if (!proj) return null
  const kmPerUnit = 111.32 / proj.unit
  const target = (W / 5) * kmPerUnit
  const power = 10 ** Math.floor(Math.log10(target))
  const km = [5, 2, 1].map(n => n * power).find(n => n <= target) ?? power
  return {
    width: km / kmPerUnit,
    label: km >= 1 ? `${km.toLocaleString(props.locale)} km` : `${Math.round(km * 1000).toLocaleString(props.locale)} m`,
  }
})

const legend = computed<ChartLegendItem[]>(() =>
  props.layers
    .filter(layer => layer.features.length)
    .map(layer => ({
      key: layer.key,
      label: layer.label,
      color: layer.color,
      shape: shapeOf(layer),
      value: layer.count === undefined ? undefined : layer.count.toLocaleString(props.locale),
    })),
)
</script>

<template>
  <ReportFigure :caption="caption" :figure-label="figureLabel" :unavailable-label="unavailableLabel" ratio="1000 / 380">
    <template v-if="project" #default>
    <svg
      class="ds-report-map__plot"
      :viewBox="`0 0 ${W} ${height}`"
      role="img"
      :aria-label="caption"
    >
      <rect :width="W" :height="height" class="ds-report-map__ground" />
      <g v-for="layer in drawn" :key="layer.key">
        <path
          v-for="(d, index) in layer.paths"
          :key="`p${index}`"
          :d="d"
          :fill="layer.shape === 'zone' ? layer.color : 'none'"
          :fill-opacity="layer.shape === 'zone' ? 0.28 : undefined"
          :stroke="layer.color"
          :stroke-width="layer.shape === 'ring' ? 2 : 1.2"
          :stroke-dasharray="layer.shape === 'ring' ? '6 4' : undefined"
          stroke-linejoin="round"
        />
        <template v-for="(point, index) in layer.points" :key="`m${index}`">
          <rect
            v-if="layer.shape === 'square'"
            :x="point[0] - MARK / 2"
            :y="point[1] - MARK / 2"
            :width="MARK"
            :height="MARK"
            :fill="layer.color"
            class="ds-report-map__mark"
          />
          <circle v-else :cx="point[0]" :cy="point[1]" :r="MARK / 2" :fill="layer.color" class="ds-report-map__mark" />
        </template>
      </g>
      <g v-if="scale" class="ds-report-map__scale" :transform="`translate(${PAD} ${height - PAD})`">
        <path :d="`M0 -6 V0 H${scale.width} V-6`" />
        <text :x="scale.width + 8" y="0" font-size="20">{{ scale.label }}</text>
      </g>
    </svg>
    </template>
    <template v-if="project && legend.length" #legend>
      <ChartLegend :items="legend" />
    </template>
  </ReportFigure>
</template>

<style scoped>
.ds-report-map__plot {
  display: block;
  width: 100%;
  height: auto;
  border: var(--ds-border-width-default) solid var(--ds-border-subtle);
  border-radius: var(--ds-radius-inner);
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

/* A flat ground: paper has no tiles. */
.ds-report-map__ground {
  fill: var(--ds-bg-neutral-subtle);
}

.ds-report-map__mark {
  stroke: var(--ds-bg-default);
  stroke-width: 1.5;
}

.ds-report-map__scale path {
  fill: none;
  stroke: var(--ds-text-default);
  stroke-width: 1.5;
}

/* The text's size is in the figure's units (an attribute), so it follows the figure. */
.ds-report-map__scale text {
  font-family: var(--ds-typography-font-family-poppins);
  fill: var(--ds-text-default);
}
</style>
