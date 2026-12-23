import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { SegmentedControl, ThemeProvider } from '..'
import type { ColorMode } from '../tokens/native.js'

/**
 * SegmentedControl, the owner's decisions of 23 Dec. on Figma « Contrôle segmenté » (set 1029:34698,
 * section 1040:10289 track A): equal widths by default, glyphs alone, the map's glass, the height of
 * the field beside it.
 */
const flat = (style: unknown) => StyleSheet.flatten(style as never) as Record<string, unknown>
const inMode = (mode: ColorMode, el: ReactElement) => render(<ThemeProvider mode={mode}>{el}</ThemeProvider>)
const style = (id: string) => flat(screen.getByTestId(id, { includeHiddenElements: true }).props.style)
const noop = () => {}
const MODES = ['light', 'dark'] as const

const WORDS = [
  { value: 'scan', label: 'Scanner', icon: 'scan-line' },
  { value: 'type', label: 'Saisir le numéro', icon: 'pencil' },
] as const
const VIEWS = [
  { value: 'list', label: 'Liste', icon: 'list' },
  { value: 'map', label: 'Carte', icon: 'map' },
] as const

/** The Figma mobile file's variables, Clair / Sombre, resolved (read 23 Dec.). */
const FIGMA = {
  light: { 'bg/map-control': 'rgba(255, 255, 255, 0.72)', 'border/map-edge': 'rgba(255, 255, 255, 0.55)', 'mobile/segment-thumb': '#ffffff', 'text/strong': '#101828', 'text/default': '#344054' },
  dark: { 'bg/map-control': 'rgba(24, 32, 28, 0.72)', 'border/map-edge': 'rgba(255, 255, 255, 0.12)', 'mobile/segment-thumb': '#46584f', 'text/strong': '#d9e2de', 'text/default': '#c0cec7' },
} as const
/** Figma « Mobile/Verre carte », as MapButton carries it. */
const MAP_GLASS = {
  light: 'inset 0px 1px 0px 0px rgba(255, 255, 255, 0.85), 0px 12px 32px -8px rgba(16, 24, 40, 0.18), 0px 2px 6px 0px rgba(16, 24, 40, 0.05)',
  dark: 'inset 0px 1px 0px 0px rgba(255, 255, 255, 0.1), 0px 12px 32px -8px rgba(8, 12, 10, 0.6), 0px 2px 6px 0px rgba(8, 12, 10, 0.25)',
}

describe('SegmentedControl — 23 Dec.', () => {
  it('equal widths by default: every segment a share of the rail, whatever its word', () => {
    render(<SegmentedControl testID="s" options={WORDS} value="scan" onChange={noop} />)
    for (const id of ['s-scan', 's-type']) expect(style(id)).toMatchObject({ flexGrow: 1, flexShrink: 1, flexBasis: 0, paddingHorizontal: 16 })
  })

  it.each([
    ['md', 48, 14, 10],
    ['lg', 56, 16, 13],
  ] as const)('%s — %i high, the rail curved %i, the thumb %i', (size, height, rail, thumb) => {
    render(<SegmentedControl testID="s" options={WORDS} value="scan" onChange={noop} size={size} />)
    expect(style('s')).toMatchObject({ height, borderRadius: rail, padding: 3 })
    expect(style('s-scan')).toMatchObject({ borderRadius: thumb })
    act(() => {
      fireEvent(screen.getByTestId('s-scan'), 'layout', { nativeEvent: { layout: { x: 3, y: 3, width: 100, height: height - 6 } } })
      fireEvent(screen.getByTestId('s-type'), 'layout', { nativeEvent: { layout: { x: 106, y: 3, width: 100, height: height - 6 } } })
    })
    expect(style('s-thumb')).toMatchObject({ borderRadius: thumb, top: 3, bottom: 3 })
  })

  it('the touch reaches the rail, and 48 at least', () => {
    render(<SegmentedControl testID="s" options={VIEWS} value="map" onChange={noop} size="lg" surface="map" labels={false} />)
    // 56 − 2 × (1 edge + 3 rail) = 48 drawn, 4 above and below to reach the rail.
    expect(screen.getByTestId('s-map').props.hitSlop).toEqual({ top: 4, bottom: 4 })
    render(<SegmentedControl testID="u" options={VIEWS} value="map" onChange={noop} labels={false} />)
    // 48 − 6 = 42 drawn, 3 to reach the rail's 48.
    expect(screen.getByTestId('u-map').props.hitSlop).toEqual({ top: 3, bottom: 3 })
    render(<SegmentedControl testID="t" options={VIEWS} value="map" onChange={noop} size="lg" labels={false} />)
    expect(screen.getByTestId('t-map').props.hitSlop).toEqual({ top: 3, bottom: 3 })
  })

  it('glyphs alone: no word drawn, the word still the name; each segment as wide as the control is high, the rail hugging them', () => {
    render(<SegmentedControl testID="s" options={VIEWS} value="list" onChange={noop} size="lg" labels={false} accessibilityLabel="Affichage" />)
    expect(screen.queryByText('Liste')).toBeNull()
    expect(screen.queryByText('Carte')).toBeNull()
    expect(screen.getByRole('radio', { name: 'Liste' }).props.accessibilityState).toMatchObject({ checked: true })
    expect(screen.getByRole('radio', { name: 'Carte' })).toBeTruthy()
    // Figma A · Liste: 121 = 3 + 56 + 3 + 56 + 3.
    for (const id of ['s-list', 's-map']) {
      expect(style(id)).toMatchObject({ width: 56 })
      expect(style(id).flexGrow).toBeUndefined()
    }
    expect(style('s')).toMatchObject({ alignSelf: 'flex-start' })
  })

  it.each(MODES)('%s — on the map: the controls’ glass, its edge and shadow, a 5 % veil of ink over the rail; words and thumb as on the ground', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <SegmentedControl testID="s" options={VIEWS} value="map" onChange={noop} surface="map" size="lg" labels={false} />)
    // 56 on the map since ADR-0266: everything that floats on it is the search's height.
    expect(style('s')).toMatchObject({ height: 56, backgroundColor: f['bg/map-control'], borderWidth: 1, borderColor: f['border/map-edge'], boxShadow: MAP_GLASS[mode], borderRadius: 16 })
    // Figma: #101828 at 5 % in both modes — the glass is white, the thumb must stand off it.
    expect(style('s-veil')).toMatchObject({ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(16, 24, 40, 0.05)', borderRadius: 15 })
    expect(screen.getByTestId('s-veil', { includeHiddenElements: true }).props.pointerEvents).toBe('none')
    // 119 = 1 + 3 + 55 + 3 + 55 + 3 + 1: a segment is the control's height less its edge.
    expect(style('s-map')).toMatchObject({ width: 55, backgroundColor: f['mobile/segment-thumb'], borderRadius: 13 })
  })

  it('on the map the thumb is placed inside the edge: a segment measured at 4 sits at 3', () => {
    render(<SegmentedControl testID="s" options={VIEWS} value="map" onChange={noop} surface="map" size="lg" labels={false} />)
    act(() => {
      fireEvent(screen.getByTestId('s-list'), 'layout', { nativeEvent: { layout: { x: 4, y: 4, width: 55, height: 48 } } })
      fireEvent(screen.getByTestId('s-map'), 'layout', { nativeEvent: { layout: { x: 62, y: 4, width: 55, height: 48 } } })
    })
    expect(style('s-thumb')).toMatchObject({ left: 61, width: 55, top: 3, bottom: 3 })
  })

  it.each(MODES)('%s — on the map, words take the ground’s inks: chosen text/strong, the other text/default', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <SegmentedControl testID="s" options={WORDS} value="type" onChange={noop} surface="map" />)
    expect(flat(screen.getByText('Saisir le numéro').props.style).color).toBe(f['text/strong'])
    expect(flat(screen.getByText('Scanner').props.style).color).toBe(f['text/default'])
  })

  it('off the map, no veil and no edge', () => {
    render(<SegmentedControl testID="s" options={WORDS} value="scan" onChange={noop} />)
    expect(screen.queryByTestId('s-veil', { includeHiddenElements: true })).toBeNull()
    expect(style('s').borderWidth).toBeUndefined()
    expect(style('s').alignSelf).toBeUndefined()
  })
})
