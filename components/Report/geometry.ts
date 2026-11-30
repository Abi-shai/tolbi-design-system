/**
 * A report's geometry, drawn on paper (ADR-0253/0254) — shared by `ReportMap`
 * (the figure) and `ReportCover` (the project's parcels as the cover's image).
 * GeoJSON's shapes, typed here so the package depends on nothing; the extent
 * framed in a box of the figure's own units, the longitude brought to the mean
 * latitude.
 */
export type ReportMapShape = 'zone' | 'ring' | 'square' | 'circle'

export interface ReportMapGeometry {
  type: string
  coordinates: unknown
}

export interface ReportMapFeature {
  geometry: ReportMapGeometry | null
  /** The feature's data — read by a measure (`ReportMap`'s `measure.property`). */
  properties?: Record<string, unknown> | null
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

type Position = number[]

export interface DrawnLayer {
  key: string
  color: string
  shape: ReportMapShape
  paths: string[]
  points: [number, number][]
  /** Each path's or point's feature, in the same order — for a measure. */
  features: ReportMapFeature[]
}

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

export interface DrawOptions {
  /** The figure's width, in its own units. */
  width: number
  padding: number
  /** The height follows the extent's shape between these two. */
  minHeight: number
  maxHeight: number
  /** Past this many shapes, outlines are drawn as points. */
  pointThreshold: number
  /**
   * The basemap image's extent, [west, south, east, north] in degrees: the
   * shapes are placed on it in Web Mercator — the basemap's projection — and the
   * figure takes the image's proportions. Absent, the shapes are framed on
   * their own extent.
   */
  bounds?: [number, number, number, number]
}

export interface Drawing {
  width: number
  height: number
  layers: DrawnLayer[]
  /** km per unit of the figure — for a scale. */
  kmPerUnit: number
  /** Every drawn vertex, in the figure's units — to find the emptiest corner. */
  vertices: [number, number][]
  /** The shape a layer is drawn with — `circle` for outlines past the threshold. */
  shapeOf: (layer: ReportMapLayer) => ReportMapShape
}

const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))

/** `null` when no layer has a geometry. */
export function drawLayers(layers: ReportMapLayer[], o: DrawOptions): Drawing | null {
  const all = layers.flatMap(layer => layer.features.flatMap(f => ringsOf(f.geometry).flat()))
  if (!all.length) return null
  const W = o.width
  let height: number
  let unit: number
  let kmPerUnit: number
  let at: (p: Position) => [number, number]

  if (o.bounds) {
    const [w, sLat, e, n] = o.bounds
    const x0 = (w * Math.PI) / 180
    const x1 = (e * Math.PI) / 180
    const y0 = mercY(n)
    const y1 = mercY(sLat)
    height = Math.round((W * (y0 - y1)) / (x1 - x0))
    const k = W / (x1 - x0)
    at = p => [((p[0] * Math.PI) / 180 - x0) * k, (y0 - mercY(p[1])) * k]
    /* A degree of longitude is 111.32 km × cos(latitude), at the extent's mean latitude. */
    unit = (k * Math.PI) / 180
    kmPerUnit = (111.32 * Math.cos((((sLat + n) / 2) * Math.PI) / 180)) / unit
  } else {
    const lons = all.map(p => p[0])
    const lats = all.map(p => p[1])
    const [minLon, maxLon, minLat, maxLat] = [Math.min(...lons), Math.max(...lons), Math.min(...lats), Math.max(...lats)]
    const k = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180)
    const spanX = Math.max(1e-6, (maxLon - minLon) * k)
    const spanY = Math.max(1e-6, maxLat - minLat)
    height = Math.round(Math.min(o.maxHeight, Math.max(o.minHeight, (W * spanY) / spanX)))
    unit = Math.min((W - 2 * o.padding) / spanX, (height - 2 * o.padding) / spanY)
    const offX = (W - spanX * unit) / 2
    const offY = (height - spanY * unit) / 2
    at = p => [offX + (p[0] - minLon) * k * unit, offY + (maxLat - p[1]) * unit]
    kmPerUnit = 111.32 / unit
  }

  const asPoints = layers.reduce((n, l) => n + l.features.filter(f => f.geometry).length, 0) > o.pointThreshold
  const shapeOf = (layer: ReportMapLayer): ReportMapShape =>
    asPoints && (layer.shape === 'zone' || layer.shape === 'ring') ? 'circle' : layer.shape

  const vertices: [number, number][] = []
  const drawn = layers.map(layer => {
    const shape = shapeOf(layer)
    const kept = layer.features.filter(f => ringsOf(f.geometry).length)
    const isPoint = shape === 'square' || shape === 'circle'
    const paths = isPoint
      ? []
      : kept.map(f => ringsOf(f.geometry).map(ring => `M${ring.map(p => { const q = at(p); vertices.push(q); return q.map(v => v.toFixed(1)).join(' ') }).join('L')}Z`).join(''))
    const points = isPoint
      ? kept.map(f => { const rings = ringsOf(f.geometry); const q = at(rings.length === 1 && rings[0].length === 1 ? rings[0][0] : centre(rings)); vertices.push(q); return q })
      : []
    return { key: layer.key, color: layer.color, shape, paths, points, features: kept }
  })

  return { width: W, height, layers: drawn, kmPerUnit, vertices, shapeOf }
}
