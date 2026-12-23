import type { ReactElement } from 'react'
import { StyleSheet, processColor } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { ActionFooter, MapDownloadFrame, MapTopBar, ScrollFade, SearchField, ThemeProvider } from '..'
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
const all = () => [...nodes(screen.toJSON() as Node | Node[] | null)]
const inMode = (mode: ColorMode, el: ReactElement) => render(<ThemeProvider mode={mode}>{el}</ThemeProvider>)
const node = (id: string) => screen.getByTestId(id, { includeHiddenElements: true })
const style = (id: string) => flat(node(id).props.style)
const paint = (c: string) => ({ type: 0, payload: processColor(c) })
const MODES = ['light', 'dark'] as const
const noop = () => {}

/** Figma mobile, Clair / Sombre — the variables the map's chrome binds (959:11294, 767:5042, 154:607, 12:325, 27:267). */
const FIGMA = {
  light: {
    'bg/map-control': 'rgba(255, 255, 255, 0.72)',
    'bg/map-read': 'rgba(255, 255, 255, 0.9)',
    'border/map-edge': 'rgba(255, 255, 255, 0.55)',
    'border/inset': 'rgba(12, 17, 29, 0.08)',
    'map/frame-veil': 'rgba(255, 255, 255, 0.56)',
    'map/frame': '#fac720',
    'map/frame-casing': 'rgba(12, 17, 29, 0.5)',
    glass: '#ffffff',
  },
  dark: {
    'bg/map-control': 'rgba(24, 32, 28, 0.72)',
    'bg/map-read': 'rgba(24, 32, 28, 0.9)',
    'border/map-edge': 'rgba(255, 255, 255, 0.12)',
    'border/inset': 'rgba(244, 248, 246, 0.12)',
    'map/frame-veil': 'rgba(24, 32, 28, 0.56)',
    'map/frame': '#fac720',
    'map/frame-casing': 'rgba(0, 0, 0, 0.6)',
    glass: '#18201c',
  },
} as const
/** The kit's `elevation.mapGlass` (ADR-0264). Figma's dark rim and shadow (.06 / black .45) differ slightly: open, not this brief's. */
const GLASS_SHADOW = {
  light: 'inset 0px 1px 0px 0px rgba(255, 255, 255, 0.85), 0px 12px 32px -8px rgba(16, 24, 40, 0.18), 0px 2px 6px 0px rgba(16, 24, 40, 0.05)',
  dark: 'inset 0px 1px 0px 0px rgba(255, 255, 255, 0.1), 0px 12px 32px -8px rgba(8, 12, 10, 0.6), 0px 2px 6px 0px rgba(8, 12, 10, 0.25)',
} as const

describe('MapTopBar — En-tête de carte', () => {
  const close = { icon: 'x' as const, label: 'Fermer', onPress: noop }
  const layers = { icon: 'layers' as const, label: 'Affichage de la carte', onPress: noop }

  it.each(MODES)('%s — the controls’ glass with the inset rule at its foot, no fade, under the status bar', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <MapTopBar testID="b" topInset={44} leading={close} trailing={layers} title="Vérification du GPS" />)
    expect(style('b')).toMatchObject({ paddingTop: 44, backgroundColor: f['bg/map-control'], borderBottomWidth: 1, borderBottomColor: f['border/inset'] })
    expect(all().some((n) => n.type === 'RNSVGLinearGradient')).toBe(false)
  })

  it('a title: row 16 at the sides, 12 apart, 4 above and below (the rule inside) — the 52 of Figma', () => {
    render(<MapTopBar testID="b" topInset={44} leading={close} trailing={layers} title="Vérification du GPS" />)
    expect(style('b-row')).toMatchObject({ flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingTop: 4, paddingBottom: 3 })
    expect(style('b-titles')).toMatchObject({ paddingVertical: 10, paddingHorizontal: 16, alignItems: 'center' })
    expect(style('b-title')).toMatchObject({ fontSize: 16, lineHeight: 24 })
    expect(node('b-title').props.numberOfLines).toBe(1)
    // Figma cuts a long title (« Recensement pro… »): the middle may shrink below its text, the line stays centred.
    expect(style('b-titles')).toMatchObject({ alignSelf: 'stretch' })
    expect(style('b-middle')).toMatchObject({ flex: 1, minWidth: 0 })
    expect(style('b-title')).toMatchObject({ textAlign: 'center' })
    expect(node('b-title').props.accessibilityRole).toBe('header')
    expect(screen.queryByTestId('b-description')).toBeNull()
  })

  it('a description under the title, bodySm in the subtle ink', () => {
    render(<MapTopBar testID="b" topInset={44} leading={close} title="Recensement producteurs du sud" description="12 collectes" />)
    expect(screen.getByText('12 collectes')).toBeTruthy()
    expect(style('b-description')).toMatchObject({ fontSize: 14, lineHeight: 20 })
  })

  it('an action is an IconButton standard 44 in a 44 slot, named', () => {
    const onPress = jest.fn()
    render(<MapTopBar testID="b" topInset={44} leading={{ ...close, onPress }} title="Vérification du GPS" />)
    expect(style('b-leading')).toMatchObject({ width: 44, height: 44 })
    fireEvent.press(screen.getByLabelText('Fermer'))
    expect(onPress).toHaveBeenCalled()
  })

  it('around a title or nothing, an absent action keeps its place; with a search it gives it to the field', () => {
    render(<MapTopBar testID="b" topInset={44} leading={close} title="Vérification du GPS" />)
    expect(style('b-trailing')).toMatchObject({ width: 44, height: 44 })
    render(<MapTopBar testID="b" topInset={44} leading={close} />)
    expect(style('b-trailing')).toMatchObject({ width: 44, height: 44 })
    render(<MapTopBar testID="b" topInset={44} leading={close} search={{ placeholder: 'Rechercher un lieu', testID: 'q' }} />)
    expect(screen.queryByTestId('b-trailing', { includeHiddenElements: true })).toBeNull()
  })

  it.each(MODES)('%s — a search: the map’s field at 56, 12 above and below', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <MapTopBar testID="b" topInset={44} leading={close} search={{ placeholder: 'Rechercher un lieu', testID: 'q' }} />)
    expect(style('b-row')).toMatchObject({ paddingTop: 12, paddingBottom: 11 })
    expect(style('q-box')).toMatchObject({ height: 56, backgroundColor: f['bg/map-read'] })
  })

  it('reads the status bar from the safe area when not told', () => {
    render(<MapTopBar testID="b" title="Vérification du GPS" />)
    expect(style('b').paddingTop).toBe(0)
  })
})

describe('SearchField surface="map" — Recherche Surface=Carte', () => {
  it.each(MODES)('%s — the reading glass at 56, its white edge, the glass shadow', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <SearchField testID="q" surface="map" placeholder="Rechercher un lieu" />)
    expect(style('q-box')).toMatchObject({ height: 56, backgroundColor: f['bg/map-read'], borderColor: f['border/map-edge'], boxShadow: GLASS_SHADOW[mode] })
  })

  it.each(MODES)('%s — focused, the field’s own contour comes back over the glass', (mode) => {
    inMode(mode, <SearchField testID="p" placeholder="Rechercher un lieu" />)
    fireEvent(node('p'), 'focus')
    const page = style('p-box').borderColor
    inMode(mode, <SearchField testID="q" surface="map" placeholder="Rechercher un lieu" />)
    fireEvent(node('q'), 'focus')
    expect(style('q-box').borderColor).toBe(page)
    expect(style('q-box').backgroundColor).toBe(FIGMA[mode]['bg/map-read'])
  })

  it('the page’s field is untouched', () => {
    inMode('light', <SearchField testID="q" placeholder="Rechercher" />)
    expect(style('q-box').boxShadow).toBeUndefined()
  })
})

describe('ActionFooter surface="map" — Pied d’actions Surface=Carte', () => {
  it.each(MODES)('%s — the controls’ glass, its fade from the same glass', (mode) => {
    inMode(mode, <ActionFooter testID="f" surface="map" action={{ label: 'Télécharger', onPress: noop }} />)
    expect(style('f').backgroundColor).toBe(FIGMA[mode]['bg/map-control'])
    const g = all().find((n) => n.type === 'RNSVGLinearGradient')!.props.gradient as number[]
    const glass = processColor(FIGMA[mode].glass) as number
    expect(g[3] >>> 0).toBe((((Math.round(0.72 * 255) << 24) | (glass & 0xffffff)) >>> 0))
  })
})

describe('ScrollFade surface="map" — Fondu de défilement Surface=Carte', () => {
  /** The stop's colour is opaque and its alpha is the stopOpacity: react-native-svg drops a colour's alpha. */
  const stops = () => {
    const g = all().find((n) => n.type === 'RNSVGLinearGradient')!.props.gradient as number[]
    return [g[1] >>> 0, g[3] >>> 0]
  }
  const argb = (hex: string, alpha: number) => (((Math.round(alpha * 255) << 24) | ((processColor(hex) as number) & 0xffffff)) >>> 0)

  it.each(MODES)('%s — end: nothing to the glass at 72 %%, 64 high', (mode) => {
    inMode(mode, <ScrollFade testID="s" edge="end" surface="map" />)
    expect(style('s')).toMatchObject({ height: 64 })
    expect(stops()).toEqual([argb(FIGMA[mode].glass, 0), argb(FIGMA[mode].glass, 0.72)])
  })

  it.each(MODES)('%s — start: the glass at 72 %% to nothing, 24 high', (mode) => {
    inMode(mode, <ScrollFade testID="s" edge="start" surface="map" />)
    expect(style('s')).toMatchObject({ height: 24 })
    expect(stops()).toEqual([argb(FIGMA[mode].glass, 0.72), argb(FIGMA[mode].glass, 0)])
  })
})

describe('MapDownloadFrame — Cadre de téléchargement', () => {
  const laidOut = (mode: ColorMode) => {
    inMode(mode, <MapDownloadFrame testID="d" />)
    act(() => fireEvent(node('d'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 328, height: 390 } } }))
  }

  it.each(MODES)('%s — the outside veiled to the screen’s edges, the window left clear', (mode) => {
    laidOut(mode)
    const veil = FIGMA[mode]['map/frame-veil']
    for (const part of ['top', 'bottom', 'start', 'end']) expect(style(`d-veil-${part}`).backgroundColor).toBe(veil)
    expect(style('d-veil-top')).toMatchObject({ bottom: '100%', left: -2000, right: -2000, height: 2000 })
    expect(style('d-veil-start')).toMatchObject({ top: 0, bottom: 0, right: '100%', width: 2000 })
    // The four corners outside the window's curve of 12.
    for (const c of ['tl', 'tr', 'bl', 'br']) expect(style(`d-corner-${c}`)).toMatchObject({ position: 'absolute' })
    const corners = all().filter((n) => n.type === 'RNSVGPath' && JSON.stringify(n.props.fill) === JSON.stringify(paint(veil)))
    expect(corners).toHaveLength(4)
    expect(corners[0].props.d).toBe('M0 0 H12 A12 12 0 0 0 0 12 Z')
  })

  it.each(MODES)('%s — the edge: yellow 2 over a casing 5, inside, curved 12', (mode) => {
    const f = FIGMA[mode]
    laidOut(mode)
    expect(node('d-casing').props).toMatchObject({ x: 6, y: 6, width: 323, height: 385, rx: 9.5, strokeWidth: 5 })
    expect(node('d-casing').props.stroke).toEqual(paint(f['map/frame-casing']))
    expect(node('d-border').props).toMatchObject({ x: 4.5, y: 4.5, width: 326, height: 388, rx: 11, strokeWidth: 2 })
    expect(node('d-border').props.stroke).toEqual(paint(f['map/frame']))
  })

  it.each(MODES)('%s — four handles, 26 along each side, yellow 4 over a casing 7, round caps, at the corners', (mode) => {
    const f = FIGMA[mode]
    laidOut(mode)
    const handles = all().filter((n) => n.type === 'RNSVGPath' && n.props.d === 'M0 26.54 L0 12.25 C0 4.08 4 0 12 0 L26 0')
    expect(handles).toHaveLength(8)
    expect(handles.slice(0, 4).every((h) => JSON.stringify(h.props.stroke) === JSON.stringify(paint(f['map/frame-casing'])) && h.props.strokeWidth === 7)).toBe(true)
    expect(handles.slice(4).every((h) => JSON.stringify(h.props.stroke) === JSON.stringify(paint(f['map/frame'])) && h.props.strokeWidth === 4)).toBe(true)
    expect(handles.every((h) => h.props.strokeLinecap === 1)).toBe(true)
  })

  it('takes no touch and says nothing', () => {
    laidOut('light')
    expect(node('d').props.pointerEvents).toBe('none')
    expect(node('d').props.importantForAccessibility).toBe('no-hide-descendants')
  })
})
