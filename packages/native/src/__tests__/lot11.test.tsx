import type { ReactElement } from 'react'
import { StyleSheet, processColor } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { BasemapTile, Icon, LocationMarker, MapButton, MeasurementMarker, ShutterButton, ThemeProvider, ViewfinderFrame, type IconName } from '..'
import type { ColorMode } from '../tokens/native.js'

interface Node {
  type: string
  props: Record<string, unknown>
  children: (Node | string)[] | null
}
const flat = (style: unknown) => StyleSheet.flatten(style as never) as Record<string, unknown>
function* nodes(n: Node | Node[] | string | null): Generator<Node> {
  if (!n || typeof n === 'string') return
  if (Array.isArray(n)) {
    for (const c of n) yield* nodes(c)
    return
  }
  yield n
  for (const c of n.children ?? []) yield* nodes(c as Node)
}
const inMode = (mode: ColorMode, el: ReactElement) => render(<ThemeProvider mode={mode}>{el}</ThemeProvider>)
const style = (id: string) => flat(screen.getByTestId(id, { includeHiddenElements: true }).props.style)
const drawing = (n: Node) => JSON.stringify(n.children)
const all = () => [...nodes(screen.toJSON() as Node | null)]
const svgs = () => all().filter((n) => n.type === 'RNSVGSvgView')
/** The reference glyph — call it BEFORE rendering the component: `screen` is the last render. */
const glyph = (name: IconName, size: number, weight: 1.5 | 2 | 2.5, color: string) =>
  drawing([...nodes(render(<Icon name={name} size={size} weight={weight} color={color} />).toJSON() as Node)].find((n) => n.type === 'RNSVGSvgView')!)

/** The Figma mobile file's variables, Clair / Sombre (read 19 Dec.) — what the six components bind. */
const FIGMA = {
  light: {
    'bg/map-read': 'rgba(255, 255, 255, 0.9)', 'border/map-edge': 'rgba(255, 255, 255, 0.55)', 'text/strong': '#101828',
    'bg/brand-solid': '#056033', 'text/on-brand-solid': '#ffffff', 'bg/default': '#ffffff', 'text/default': '#344054',
    'text/brand': '#056033', 'border/brand-solid': '#056033',
    'map/position': '#056033', 'map/position-plate': '#ffffff', 'map/position-beam': '#056033', 'map/position-halo': 'rgba(5, 96, 51, 0.16)',
  },
  dark: {
    'bg/map-read': 'rgba(24, 32, 28, 0.9)', 'border/map-edge': 'rgba(255, 255, 255, 0.12)', 'text/strong': '#d9e2de',
    'bg/brand-solid': '#066938', 'text/on-brand-solid': '#ffffff', 'bg/default': '#18201c', 'text/default': '#c0cec7',
    'text/brand': '#8cbaa3', 'border/brand-solid': '#066938',
    'map/position': '#056033', 'map/position-plate': '#ffffff', 'map/position-beam': '#8cbaa3', 'map/position-halo': 'rgba(140, 186, 163, 0.22)',
  },
} as const
const MODES = ['light', 'dark'] as const
/** Raw in Figma, the same in both modes: the marker's white edge, its pill's 12 % ink, the plate's 15 %, the shadows. */
const RAW = {
  white: '#ffffff', grey400: '#98a2b3', pillInk: 'rgba(16, 24, 40, 0.12)', plateInk: 'rgba(16, 24, 40, 0.15)',
  markerShadow: '0px 2px 6px 0px rgba(16, 24, 40, 0.22)', plateShadow: '0px 4px 12px 0px rgba(16, 24, 40, 0.35)',
}
/** How react-native-svg carries a solid paint. */
const dotFill = (c: string) => ({ type: 0, payload: processColor(c) })
const hidden = (id: string) => expect(screen.getByTestId(id, { includeHiddenElements: true }).props).toMatchObject({ accessible: false, importantForAccessibility: 'no-hide-descendants' })

describe('MapButton', () => {
  it.each(MODES)('%s — a 56 disc of reading glass, its edge, the glass shadow, the glyph 24 in the strong ink (ADR-0266)', (mode) => {
    const f = FIGMA[mode]
    const ref = glyph('locate-fixed', 24, 2, f['text/strong'])
    inMode(mode, <MapButton testID="b" icon="locate-fixed" label="Recentrer" onPress={() => {}} />)
    expect(style('b')).toMatchObject({ width: 56, height: 56, borderRadius: 9999, backgroundColor: f['bg/map-read'], borderWidth: 1, borderColor: f['border/map-edge'] })
    expect(String(style('b').boxShadow)).toMatch(/^inset 0px 1px 0px 0px rgba\(255, 255, 255, [\d.]+\), 0px 12px 32px -8px/)
    expect(svgs().map(drawing)).toContain(ref)
  })

  it('is a button named by its label', () => {
    const onPress = jest.fn()
    render(<MapButton icon="layers" label="Affichage de la carte" onPress={onPress} />)
    fireEvent.press(screen.getByRole('button', { name: 'Affichage de la carte' }))
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})

describe('ShutterButton', () => {
  it.each(MODES)('%s — a white ring of 72 drawn 4 thick, a white disc of 56: white in both modes', (mode) => {
    inMode(mode, <ShutterButton testID="s" onPress={() => {}} />)
    expect(style('s')).toMatchObject({ width: 72, height: 72, borderRadius: 9999, borderWidth: 4, borderColor: RAW.white, alignItems: 'center', justifyContent: 'center' })
    expect(style('s-disc')).toMatchObject({ width: 56, height: 56, borderRadius: 9999, backgroundColor: RAW.white })
  })

  it('« Prendre une photo », and off when disabled', () => {
    const onPress = jest.fn()
    render(<ShutterButton onPress={onPress} />)
    fireEvent.press(screen.getByRole('button', { name: 'Prendre une photo' }))
    expect(onPress).toHaveBeenCalledTimes(1)
    render(<ShutterButton testID="s" onPress={onPress} disabled />)
    fireEvent.press(screen.getByTestId('s'))
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('s').props.accessibilityState).toMatchObject({ disabled: true })
  })
})

describe('ViewfinderFrame', () => {
  it('eight white strokes of 40 × 4, two per corner of a 280 square; silent', () => {
    inMode('dark', <ViewfinderFrame testID="v" />)
    expect(style('v')).toMatchObject({ width: 280, height: 280 })
    hidden('v')
    const corners = { 'top-left': { top: 0, left: 0 }, 'top-right': { top: 0, right: 0 }, 'bottom-left': { bottom: 0, left: 0 }, 'bottom-right': { bottom: 0, right: 0 } }
    for (const [corner, at] of Object.entries(corners)) {
      expect(style(`v-${corner}-h`)).toMatchObject({ ...at, width: 40, height: 4, backgroundColor: RAW.white, position: 'absolute' })
      expect(style(`v-${corner}-v`)).toMatchObject({ ...at, width: 4, height: 40, backgroundColor: RAW.white, position: 'absolute' })
    }
  })
})

describe('MeasurementMarker', () => {
  it.each(MODES)('%s — the 22 disc edged 2 in white, the pill 28 pulled 8 under it, both lifted', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <MeasurementMarker testID="m" number={1} accuracy="6 m" />)
    expect(style('m-disc')).toMatchObject({ width: 22, height: 22, borderRadius: 9999, borderWidth: 2, borderColor: RAW.white, backgroundColor: f['bg/brand-solid'], boxShadow: RAW.markerShadow, zIndex: 1 })
    expect(style('m-number')).toMatchObject({ fontSize: 12, lineHeight: 18, fontFamily: 'Poppins_600SemiBold', color: f['text/on-brand-solid'] })
    expect(style('m-accuracy')).toMatchObject({
      height: 28, marginLeft: -8, borderRadius: 9999, borderWidth: 1, borderColor: RAW.pillInk, backgroundColor: f['bg/default'],
      boxShadow: RAW.markerShadow, paddingVertical: 4, paddingLeft: 14, paddingRight: 10,
    })
    expect(style('m-accuracy-text')).toMatchObject({ fontSize: 12, lineHeight: 18, fontFamily: 'Poppins_600SemiBold', color: f['text/strong'] })
    expect(screen.getByTestId('m-accuracy-text', { includeHiddenElements: true }).props.children).toBe('6 m')
  })

  it('without the accuracy, the disc alone; silent to a screen reader', () => {
    render(<MeasurementMarker testID="m" number={3} />)
    expect(screen.queryByTestId('m-accuracy', { includeHiddenElements: true })).toBeNull()
    expect(screen.getByTestId('m-number', { includeHiddenElements: true }).props.children).toBe('3')
    hidden('m')
  })
})

describe('LocationMarker', () => {
  it.each(MODES)('%s — the sign on its plate is the same in both modes; the beam follows the mode', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <LocationMarker testID="l" heading={45} />)
    expect(style('l')).toMatchObject({ width: 220, height: 220 })
    expect(style('l-plate')).toMatchObject({ left: 92, top: 92, width: 36, height: 36, borderRadius: 9999, backgroundColor: f['map/position-plate'], borderWidth: 1, borderColor: RAW.plateInk, boxShadow: RAW.plateShadow })
    const dot = all().find((n) => n.type === 'RNSVGCircle')!
    expect(dot.props).toMatchObject({ cx: 110, cy: 110, r: 8 })
    // The beam fades outward over 100: its colour whole at the centre, at 0 at the rim (by stopOpacity).
    const grad = all().find((n) => n.type === 'RNSVGRadialGradient')!
    expect(grad.props).toMatchObject({ cx: 110, cy: 110, rx: 100, ry: 100 })
    const beam = processColor(f['map/position-beam']) as number
    expect(grad.props.gradient).toEqual([0, beam | 0, 1, (beam & 0xffffff) >>> 0])
    inMode(mode, <LocationMarker testID="l" heading={45} state="lowAccuracy" />)
    const halo = all().filter((n) => n.type === 'RNSVGCircle')[0]
    expect(halo.props).toMatchObject({ cx: 110, cy: 110, r: 86 })
    expect(JSON.stringify(halo.props.fill)).toBe(JSON.stringify(dotFill(f['map/position-halo'])))
  })

  it("the beams' widths and opacities are Figma's, centred on the heading, from the plate's edge to 100", () => {
    const cases = [['reliable', 54, 0.85], ['uncertain', 111.6, 0.5], ['lowAccuracy', 81, 0.6]] as const
    for (const [state, width, opacity] of cases) {
      render(<LocationMarker testID="l" state={state} heading={45} />)
      const beam = screen.getByTestId('l-beam', { includeHiddenElements: true })
      expect(beam.props.opacity).toBe(opacity)
      const d = String(beam.props.d)
      // M inner start, L outer start, A … outer end, L inner end
      const pts = [...d.matchAll(/(?:[ML]|A [\d.]+ [\d.]+ 0 \d \d) (-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]) - 110, Number(m[2]) - 110])
      const angle = (p: number[]) => (Math.atan2(p[1], p[0]) * 180) / Math.PI
      // Figma: the sector runs from −(45 + w/2) to −(45 − w/2), screen angles, clockwise from east.
      expect(angle(pts[0])).toBeCloseTo(-45 - width / 2, 1)
      expect(Math.hypot(pts[0][0], pts[0][1])).toBeCloseTo(18, 2)
      expect(Math.hypot(pts[1][0], pts[1][1])).toBeCloseTo(100, 2)
      expect(angle(pts[2])).toBeCloseTo(-45 + width / 2, 1)
      expect(Math.hypot(pts[3][0], pts[3][1])).toBeCloseTo(18, 2)
    }
  })

  it('moving: the arrow along the course and no beam; stale: a grey dot and no beam', () => {
    render(<LocationMarker testID="l" state="moving" heading={45} />)
    expect(screen.queryByTestId('l-beam', { includeHiddenElements: true })).toBeNull()
    const arrow = screen.getByTestId('l-arrow', { includeHiddenElements: true })
    expect(arrow.props.d).toBe('M 19.99 0 L 11.2 19.99 L 8.71 11.28 L 0 8.79 L 19.99 0 Z')
    // Drawn where Figma draws it at 45°: no turn, moved to (97.79, 102.22).
    const at45 = all().find((n) => n.type === 'RNSVGGroup' && Array.isArray(n.props.matrix))!.props.matrix as number[]
    expect(at45.map((v) => Number(v.toFixed(3)))).toEqual([1, 0, 0, 1, 97.788, 102.222])
    render(<LocationMarker testID="l" state="moving" heading={135} />)
    const group = all().find((n) => n.type === 'RNSVGGroup' && Array.isArray(n.props.matrix) && (n.props.matrix as number[])[1] !== 0)
    const m = group!.props.matrix as number[]
    expect((Math.atan2(m[1], m[0]) * 180) / Math.PI).toBeCloseTo(90, 3)
    render(<LocationMarker testID="l" state="stale" />)
    expect(screen.queryByTestId('l-beam', { includeHiddenElements: true })).toBeNull()
    const dot = all().find((n) => n.type === 'RNSVGCircle')!
    expect(JSON.stringify(dot.props.fill)).toBe(JSON.stringify(dotFill(RAW.grey400)))
  })

  it('the halo takes its size; the frame grows with it, centred; silent', () => {
    render(<LocationMarker testID="l" state="lowAccuracy" haloSize={300} />)
    expect(style('l')).toMatchObject({ width: 300, height: 300 })
    expect(style('l-plate')).toMatchObject({ left: 132, top: 132 })
    hidden('l')
  })
})

describe('BasemapTile', () => {
  it.each(MODES)("%s — a 100 cell, the 72 picture with corners 16 and its hairline; chosen: Figma's green frame and strong name", (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <BasemapTile testID="t" label="Jour" source={{ uri: 'x' }} onPress={() => {}} />)
    expect(style('t')).toMatchObject({ width: 100, alignItems: 'center', gap: 8 })
    expect(style('t-frame')).toMatchObject({ width: 78, height: 78, padding: 3, borderWidth: 0, borderRadius: 21 })
    expect(style('t-picture')).toMatchObject({ width: 72, height: 72, borderRadius: 16, borderWidth: 1 })
    expect(style('t-label')).toMatchObject({ fontSize: 14, lineHeight: 20, fontFamily: 'Poppins_500Medium', color: f['text/default'], textAlign: 'center' })
    inMode(mode, <BasemapTile testID="t" label="Jour" source={{ uri: 'x' }} selected onPress={() => {}} />)
    expect(style('t-frame')).toMatchObject({ width: 78, height: 78, padding: 1, borderWidth: 2, borderColor: f['border/brand-solid'], borderRadius: 21 })
    expect(style('t-label')).toMatchObject({ fontFamily: 'Poppins_600SemiBold', color: f['text/brand'] })
  })

  it('a radio of its row, named by the basemap', () => {
    const onPress = jest.fn()
    render(<BasemapTile label="Nuit" source={{ uri: 'x' }} selected onPress={onPress} />)
    const radio = screen.getByRole('radio', { name: 'Nuit' })
    expect(radio.props.accessibilityState).toMatchObject({ checked: true })
    fireEvent.press(radio)
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})
