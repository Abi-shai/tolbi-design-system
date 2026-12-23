import type { ReactElement } from 'react'
import { AccessibilityInfo, Animated, Easing, StyleSheet, processColor } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { Icon, MAP_MARKER_ANCHOR, MapCluster, MapMarker, ThemeProvider, mapClusterSide, type IconName } from '..'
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
const node = (id: string) => screen.getByTestId(id, { includeHiddenElements: true })
const style = (id: string) => flat(node(id).props.style)
const drawing = (n: Node) => JSON.stringify(n.children)
/** The reference glyph — call it BEFORE rendering the component: `screen` is the last render. */
const glyph = (name: IconName, size: number, weight: 2 | 2.5, color: string) =>
  drawing([...nodes(render(<Icon name={name} size={size} weight={weight} color={color} />).toJSON() as Node)].find((n) => n.type === 'RNSVGSvgView')!)
/** How react-native-svg carries a solid paint. */
const paint = (c: string) => ({ type: 0, payload: processColor(c) })
const MODES = ['light', 'dark'] as const
/** easing.out, [0, 0, 0.2, 1] — what the kit's `curve()` builds. */
const curveOut = Easing.bezier(0, 0, 0.2, 1)

/** Figma mobile, Clair / Sombre — what « Repère de carte » 1081:5224 and « Groupe de carte » 1081:5243 bind. */
const FIGMA = {
  light: { 'bg/default': '#ffffff', 'bg/brand-solid': '#056033', 'bg/error-solid': '#d92d20', 'text/on-brand-solid': '#ffffff', 'text/on-error-solid': '#ffffff', 'text/strong': '#101828', halo: 'rgba(255, 255, 255, 0.55)' },
  // The dark halo is derived (bg-default at 55 %): Figma draws the group in light only.
  dark: { 'bg/default': '#18201c', 'bg/brand-solid': '#066938', 'bg/error-solid': '#d92d20', 'text/on-brand-solid': '#ffffff', 'text/on-error-solid': '#ffffff', 'text/strong': '#d9e2de', halo: 'rgba(24, 32, 28, 0.55)' },
} as const
/** Raw in Figma, the same in both modes: the shadows (#101828) and the far dot's white edge. */
const RAW = {
  plate: '0px 1px 3px 0px rgba(16, 24, 40, 0.16), 0px 4px 12px 0px rgba(16, 24, 40, 0.2)',
  ground: '0px 1px 3px 0px rgba(16, 24, 40, 0.2), 0px 2px 6px 0px rgba(16, 24, 40, 0.14)',
  far: '0px 1px 3px 0px rgba(16, 24, 40, 0.25)',
  plateChosen: '0px 1.3px 3.9px 0px rgba(16, 24, 40, 0.16), 0px 5.2px 15.6px 0px rgba(16, 24, 40, 0.2)',
  white: '#ffffff',
}
const PLATE = 'M23.98 32.5 A17 17 0 1 0 10.02 32.5 C12.5 34.3 14.6 36 15.9 38 Q17 39.6 18.1 38 C19.4 36 21.5 34.3 23.98 32.5 Z'

describe('MapMarker — the pin (A″)', () => {
  it.each(MODES)('%s — sent: a plate of 34 with its tip, a disc 28 in brand three in, check 16 at 2, the ground dot 6 at 43', (mode) => {
    const f = FIGMA[mode]
    const ref = glyph('check', 16, 2, f['text/on-brand-solid'])
    inMode(mode, <MapMarker testID="m" status="sent" label="COL-0003, envoyée" />)
    expect(style('m')).toMatchObject({ width: 34, height: 49 })
    const plate = [...nodes(screen.toJSON() as Node)].find((n) => n.type === 'RNSVGPath')!
    expect(plate.props.d).toBe(PLATE)
    expect(plate.props.fill).toEqual(paint(f['bg/default']))
    expect(style('m-plate-shadow')).toMatchObject({ width: 34, height: 34, borderRadius: 9999, backgroundColor: f['bg/default'], boxShadow: RAW.plate })
    expect(style('m-disc')).toMatchObject({ top: 3, left: 3, width: 28, height: 28, borderRadius: 9999, backgroundColor: f['bg/brand-solid'] })
    expect(JSON.stringify((screen.toJSON() as Node))).toContain(ref)
    expect(style('m-ground')).toMatchObject({ top: 43, left: 14, width: 6, height: 6, borderRadius: 9999, backgroundColor: f['bg/default'], boxShadow: RAW.ground })
  })

  it.each(MODES)('%s — to fix: the disc in error and the glyph a pencil — colour never says it alone', (mode) => {
    const f = FIGMA[mode]
    const ref = glyph('pencil', 16, 2, f['text/on-error-solid'])
    inMode(mode, <MapMarker testID="m" status="toFix" label="COL-0005, à corriger" />)
    expect(style('m-disc')).toMatchObject({ backgroundColor: f['bg/error-solid'] })
    expect(JSON.stringify(screen.toJSON())).toContain(ref)
    expect(JSON.stringify(screen.toJSON())).not.toContain(glyph('check', 16, 2, f['text/on-error-solid']))
  })

  it('no outline: neither the plate nor the dot carries a border', () => {
    render(<MapMarker testID="m" status="sent" label="x" />)
    for (const id of ['m-plate-shadow', 'm-disc', 'm-ground']) expect(style(id).borderWidth).toBeUndefined()
    expect([...nodes(screen.toJSON() as Node)].find((n) => n.type === 'RNSVGPath')!.props.stroke).toBeUndefined()
  })

  it.each(MODES)('%s — selected: everything × 1.3, the glyph at 2.5, and the code in a white pill 10 under the dot', (mode) => {
    const f = FIGMA[mode]
    const ref = glyph('pencil', 20.8, 2.5, f['text/on-error-solid'])
    inMode(mode, <MapMarker testID="m" status="toFix" label="COL-0007, à corriger" selected code="COL-0007" />)
    // Figma « Pastille · à corriger · choisie »: 44.2 × 63.7, disc 36.4 at 3.9, dot 7.8 at (18.2, 55.9).
    expect(style('m').width).toBeCloseTo(44.2, 5)
    expect(style('m').height).toBeCloseTo(63.7, 5)
    const disc = style('m-disc')
    expect(disc.width).toBeCloseTo(36.4, 5)
    expect(disc.top).toBeCloseTo(3.9, 5)
    const ground = style('m-ground')
    expect(ground.width).toBeCloseTo(7.8, 5)
    expect(ground.top).toBeCloseTo(55.9, 5)
    expect(ground.left).toBeCloseTo(18.2, 5)
    expect(JSON.stringify(screen.toJSON())).toContain(ref)
    // Figma 1081:5224 Choisi=Oui: the plate's shadow × 1.3, the dot's unchanged.
    expect(style('m-plate-shadow')).toMatchObject({ boxShadow: RAW.plateChosen })
    expect(style('m-ground')).toMatchObject({ boxShadow: RAW.ground })
    // The code: its pill's top 69.8 (dot centre 59.8 + 10), padding 2 / 8, curved whole, lifted like the plate.
    expect(style('m-code')).toMatchObject({ paddingVertical: 2, paddingHorizontal: 8, borderRadius: 9999, backgroundColor: f['bg/default'], boxShadow: RAW.plate })
    const holder = style('m-code-place')
    expect(holder.top).toBeCloseTo(69.8, 5)
    expect(holder.position).toBe('absolute')
    const word = screen.getByText('COL-0007')
    expect(flat(word.props.style)).toMatchObject({ fontFamily: 'Poppins_600SemiBold', fontSize: 12, lineHeight: 18, color: f['text/strong'] })
  })

  it('the code is written only when selected', () => {
    render(<MapMarker testID="m" status="sent" label="x" code="COL-0003" />)
    expect(screen.queryByText('COL-0003')).toBeNull()
  })

  it('the place is the ground dot’s centre, at the same fraction of the box selected or not', () => {
    for (const selected of [false, true]) {
      render(<MapMarker testID="m" status="sent" label="x" selected={selected} />)
      const g = style('m-ground')
      const box = style('m')
      expect(((g.top as number) + (g.width as number) / 2) / (box.height as number)).toBeCloseTo(MAP_MARKER_ANCHOR.pin.y, 6)
      expect(((g.left as number) + (g.width as number) / 2) / (box.width as number)).toBeCloseTo(MAP_MARKER_ANCHOR.pin.x, 6)
    }
    expect(MAP_MARKER_ANCHOR.pin.y * 49).toBeCloseTo(46, 6)
  })
})

describe('MapMarker — choosing grows it, it does not cut (ADR-0268)', () => {
  let timing: jest.SpyInstance
  beforeEach(() => {
    jest.useFakeTimers()
    timing = jest.spyOn(Animated, 'timing')
  })
  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })
  const pin = (selected: boolean) => <MapMarker testID="m" status="sent" label="x" code="COL-0003" selected={selected} />
  const scale = () => (style('m-grow').transform as { scale: number }[])[0].scale
  const asks = () => timing.mock.calls.map((c) => c[1] as Animated.TimingAnimationConfig)

  it('grows around its place, from the size it had, over enter on easing out', () => {
    const { rerender } = render(pin(false))
    expect(timing).not.toHaveBeenCalled()
    expect(scale()).toBe(1)
    rerender(pin(true))
    // The ground dot's centre, at the chosen size: the place never moves.
    expect(style('m-grow').transformOrigin).toBe(`${17 * 1.3}px ${46 * 1.3}px`)
    expect(scale()).toBeCloseTo(1 / 1.3, 6)
    // Two travels to 1 over enter: the size, and the code's opacity — both on easing out.
    const enter = asks().filter((c) => c.toValue === 1 && c.duration === 200)
    expect(enter).toHaveLength(2)
    for (const c of enter) expect(c.easing!(0.5)).toBeCloseTo(curveOut(0.5), 6)
  })

  it('the code fades in as it is chosen, and leaves at once', () => {
    const { rerender } = render(pin(false))
    rerender(pin(true))
    expect(flat(screen.getByTestId('m-code-place', { includeHiddenElements: true }).props.style).opacity).toBe(0)
    rerender(pin(false))
    expect(screen.queryByText('COL-0003')).toBeNull()
  })

  it('deselected, it shrinks back from the chosen size', () => {
    const { rerender } = render(pin(true))
    expect(timing).not.toHaveBeenCalled()
    rerender(pin(false))
    expect(scale()).toBeCloseTo(1.3, 6)
    // Only the size travels back: the code has already gone.
    expect(asks()).toHaveLength(1)
    expect(asks()[0]).toMatchObject({ toValue: 1, duration: 200 })
  })

  it('under reduced motion the size is placed; the code still fades', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
    const { rerender } = render(pin(false))
    await act(async () => {})
    rerender(pin(true))
    expect(scale()).toBe(1)
    expect(asks()).toHaveLength(1)
    expect(flat(screen.getByTestId('m-code-place', { includeHiddenElements: true }).props.style).opacity).toBe(0)
  })
})

describe('MapMarker — from far away', () => {
  it.each(MODES)('%s — a 10 dot in the status colour, edged 2 in white whatever the mode, one short shadow', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <MapMarker testID="m" variant="dot" status="toFix" label="COL-0005, à corriger" />)
    expect(style('m-dot')).toMatchObject({ width: 14, height: 14, borderRadius: 9999, borderWidth: 2, borderColor: RAW.white, backgroundColor: f['bg/error-solid'], boxShadow: RAW.far })
    expect(MAP_MARKER_ANCHOR.dot).toEqual({ x: 0.5, y: 0.5 })
  })
})

describe('MapMarker — touch and name', () => {
  it('with onPress, a button named by its label, says it is chosen, and is touched 48', () => {
    const onPress = jest.fn()
    render(<MapMarker testID="m" status="sent" label="COL-0003, envoyée" selected={false} onPress={onPress} />)
    const b = screen.getByRole('button', { name: 'COL-0003, envoyée' })
    expect(b.props.accessibilityState).toMatchObject({ selected: false })
    expect(b.props.hitSlop).toEqual({ top: 0, bottom: 0, left: 7, right: 7 })
    fireEvent.press(b)
    expect(onPress).toHaveBeenCalledTimes(1)
    render(<MapMarker testID="d" variant="dot" status="sent" label="y" onPress={onPress} />)
    expect(screen.getByRole('button', { name: 'y' }).props.hitSlop).toEqual({ top: 17, bottom: 17, left: 17, right: 17 })
  })

  it('without, an image the map’s own touch handles — still named', () => {
    render(<MapMarker status="sent" label="COL-0003, envoyée" />)
    expect(screen.getByRole('image', { name: 'COL-0003, envoyée' })).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })
})

/** A point of the ring, clockwise from the top, as Figma's arcData places it (0 = east, y down). */
const figmaPoint = (c: number, r: number, figmaAngle: number) => [c + r * Math.cos(figmaAngle), c + r * Math.sin(figmaAngle)]
const ends = (d: string) => {
  const n = d.match(/-?\d+(?:\.\d+)?/g)!.map(Number)
  return { from: [n[0], n[1]], to: [n[n.length - 2], n[n.length - 1]] }
}

describe('MapCluster (A′)', () => {
  it.each([
    [1, 40], [9, 40], [10, 48], [99, 48], [100, 56], [1240, 56],
  ] as const)('%i objects → a disc of %i', (count, side) => {
    expect(mapClusterSide(count)).toBe(side)
    render(<MapCluster testID="g" count={count} label="x" />)
    expect(style('g-disc')).toMatchObject({ width: side, height: side, borderRadius: 9999 })
  })

  it.each([
    [6, '6', 15, 20], [42, '42', 18, 24], [128, '99+', 21, 28],
  ] as const)('%i — the figure « %s » at %i, semibold, scaled with its disc', (count, text, size, lh) => {
    render(<MapCluster testID="g" count={count} label="x" />)
    const t = screen.getByText(text)
    expect(flat(t.props.style)).toMatchObject({ fontFamily: 'Poppins_600SemiBold', fontSize: size, lineHeight: lh })
    expect(t.props.allowFontScaling).toBe(false)
  })

  it.each(MODES)('%s — the white disc, its halo at 55 % 1.24 ×, the shadow 0 2 6 at 40 scaled with the size', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <MapCluster testID="g" count={6} label="x" />)
    expect(style('g-disc')).toMatchObject({ backgroundColor: f['bg/default'], boxShadow: '0px 2px 6px 0px rgba(16, 24, 40, 0.22)' })
    expect(flat(screen.getByText('6').props.style).color).toBe(f['text/strong'])
    const halo = style('g-halo')
    expect(halo).toMatchObject({ position: 'absolute', borderRadius: 9999, backgroundColor: f.halo })
    expect(halo.width).toBeCloseTo(49.6, 5)
    expect(halo.top).toBeCloseTo(-4.8, 5)
    inMode(mode, <MapCluster testID="h" count={140} label="x" />)
    expect(style('h-disc').boxShadow).toBe('0px 2.8px 8.4px 0px rgba(16, 24, 40, 0.22)')
  })

  it.each(MODES)('%s — 4 of which 1 to fix: Figma’s two arcs, 3.8 thick, 0.12 rad apart', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <MapCluster testID="g" count={4} toFix={1} label="4 collectes, dont 1 à corriger" />)
    const sent = node('g-sent').props as Record<string, unknown>
    const bad = node('g-to-fix').props as Record<string, unknown>
    expect(sent.stroke).toEqual(paint(f['bg/brand-solid']))
    expect(bad.stroke).toEqual(paint(f['bg/error-solid']))
    expect(sent.strokeWidth).toBeCloseTo(3.8, 6)
    // Figma 1077:10978 / 10979: innerRadius 0.81, arcs −1.5108 → 3.0816 and 3.2016 → 4.6524.
    const r = 20 - 1.9
    const check = (d: string, a: number, b: number) => {
      const e = ends(d)
      figmaPoint(20, r, a).forEach((v, i) => expect(e.from[i]).toBeCloseTo(v, 2))
      figmaPoint(20, r, b).forEach((v, i) => expect(e.to[i]).toBeCloseTo(v, 2))
    }
    check(sent.d as string, -1.510796, 3.081593)
    check(bad.d as string, 3.201593, 4.652389)
  })

  it('all sent: a whole green ring; all to fix: a whole red one', () => {
    render(<MapCluster testID="g" count={6} label="x" />)
    expect(node('g-sent').props.stroke).toEqual(paint(FIGMA.light['bg/brand-solid']))
    expect(screen.queryByTestId('g-to-fix', { includeHiddenElements: true })).toBeNull()
    render(<MapCluster testID="h" count={3} toFix={3} label="x" />)
    expect(node('h-to-fix').props.stroke).toEqual(paint(FIGMA.light['bg/error-solid']))
    expect(screen.queryByTestId('h-sent', { includeHiddenElements: true })).toBeNull()
  })

  it('a button named by its sentence, touched 48', () => {
    const onPress = jest.fn()
    render(<MapCluster count={6} toFix={1} label="6 collectes, dont 1 à corriger" onPress={onPress} />)
    const b = screen.getByRole('button', { name: '6 collectes, dont 1 à corriger' })
    expect(b.props.hitSlop).toBe(4)
    fireEvent.press(b)
    expect(onPress).toHaveBeenCalledTimes(1)
    render(<MapCluster count={60} label="60 collectes" />)
    expect(screen.getByRole('image', { name: '60 collectes' })).toBeTruthy()
  })
})
