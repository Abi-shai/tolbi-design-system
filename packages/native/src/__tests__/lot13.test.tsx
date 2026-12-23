import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { Icon, SegmentedControl, ThemeProvider, type IconName } from '..'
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
/** The reference glyph — call it BEFORE rendering the component: `screen` is the last render. */
const glyph = (name: IconName, size: number, color: string) =>
  JSON.stringify([...nodes(render(<Icon name={name} size={size} color={color} />).toJSON() as Node)].find((n) => n.type === 'RNSVGSvgView')!.children)
const glyphs = () => [...nodes(screen.toJSON() as Node | null)].filter((n) => n.type === 'RNSVGSvgView').map((n) => JSON.stringify(n.children))

/** The Figma mobile file's variables, Clair / Sombre, resolved (read 19 Dec.). */
const FIGMA = {
  light: { 'mobile/segment-rail': '#d0d5dd', 'mobile/segment-thumb': '#ffffff', 'text/strong': '#101828', 'text/default': '#344054' },
  dark: { 'mobile/segment-rail': '#18201c', 'mobile/segment-thumb': '#46584f', 'text/strong': '#d9e2de', 'text/default': '#c0cec7' },
} as const
const MODES = ['light', 'dark'] as const
const SURFACE_SHADOW = {
  light: '0px 1px 3px 0px rgba(16, 24, 40, 0.1), 0px 1px 2px 0px rgba(16, 24, 40, 0.06)',
  dark: '0px 1px 3px 0px rgba(8, 12, 10, 0.5), 0px 1px 2px 0px rgba(8, 12, 10, 0.3)',
}
const OPTIONS = [
  { value: 'scan', label: 'Scanner', icon: 'scan-line' },
  { value: 'type', label: 'Saisir le numéro', icon: 'pencil' },
] as const

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

/** What the layout would report: the two segments of « S2 affiné » at 328 wide. */
const layOut = () =>
  act(() => {
    fireEvent(screen.getByTestId('s-scan'), 'layout', { nativeEvent: { layout: { x: 3, y: 3, width: 127, height: 42 } } })
    fireEvent(screen.getByTestId('s-type'), 'layout', { nativeEvent: { layout: { x: 133, y: 3, width: 192, height: 42 } } })
  })

describe('SegmentedControl', () => {
  it.each(MODES)('%s — a recessed rail of 48, curved 14, 3 around and between; the chosen segment raised in Figma’s thumb', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <SegmentedControl testID="s" options={OPTIONS} value="type" onChange={() => {}} />)
    expect(style('s')).toMatchObject({ height: 48, padding: 3, gap: 3, borderRadius: 14, backgroundColor: f['mobile/segment-rail'] })
    // Before the layout is known the chosen segment wears the thumb itself.
    expect(style('s-type')).toMatchObject({ backgroundColor: f['mobile/segment-thumb'], borderRadius: 10, boxShadow: SURFACE_SHADOW[mode] })
    expect(style('s-scan').backgroundColor).toBeUndefined()
  })

  it.each(MODES)('%s — chosen word labelLgStrong in text/strong, the other labelLg in text/default; each glyph 20 at its word’s ink', (mode) => {
    const f = FIGMA[mode]
    const refs = [glyph('scan-line', 20, f['text/default']), glyph('pencil', 20, f['text/strong'])]
    inMode(mode, <SegmentedControl testID="s" options={OPTIONS} value="type" onChange={() => {}} />)
    expect(flat(screen.getByText('Saisir le numéro').props.style)).toMatchObject({ fontSize: 16, lineHeight: 24, fontFamily: 'Poppins_600SemiBold', color: f['text/strong'] })
    expect(flat(screen.getByText('Scanner').props.style)).toMatchObject({ fontSize: 16, lineHeight: 24, fontFamily: 'Poppins_500Medium', color: f['text/default'] })
    expect(glyphs()).toEqual(refs)
  })

  it.each(MODES)('%s — both inks clear 4.5:1 on what they sit on', (mode) => {
    const f = FIGMA[mode]
    expect(ratio(f['text/strong'], f['mobile/segment-thumb'])).toBeGreaterThanOrEqual(4.5)
    expect(ratio(f['text/default'], f['mobile/segment-rail'])).toBeGreaterThanOrEqual(4.5)
  })

  it('content widths: each segment as wide as its content, the room left shared equally — never under 16 a side', () => {
    render(<SegmentedControl testID="s" options={OPTIONS} value="type" onChange={() => {}} segmentWidths="content" />)
    for (const id of ['s-scan', 's-type'])
      expect(style(id)).toMatchObject({ flexGrow: 1, flexShrink: 1, flexBasis: 'auto', paddingHorizontal: 16, gap: 8, flexDirection: 'row' })
  })

  it('once measured, one thumb sits under the chosen segment, and moves under the one touched', () => {
    const onChange = jest.fn()
    const { rerender } = render(<SegmentedControl testID="s" options={OPTIONS} value="type" onChange={onChange} />)
    expect(screen.queryByTestId('s-thumb', { includeHiddenElements: true })).toBeNull()
    layOut()
    expect(style('s-thumb')).toMatchObject({ position: 'absolute', top: 3, bottom: 3, left: 133, width: 192, backgroundColor: '#ffffff', borderRadius: 10 })
    expect(style('s-type').backgroundColor).toBeUndefined()
    fireEvent.press(screen.getByRole('radio', { name: 'Saisir le numéro' }))
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.press(screen.getByRole('radio', { name: 'Scanner' }))
    expect(onChange).toHaveBeenCalledWith('scan')
    jest.useFakeTimers()
    rerender(<SegmentedControl testID="s" options={OPTIONS} value="scan" onChange={onChange} />)
    act(() => jest.advanceTimersByTime(400))
    expect(style('s-thumb')).toMatchObject({ left: 3, width: 127 })
    jest.useRealTimers()
  })

  it('a radio group, named; each segment a radio, checked when chosen, its touch reaching the rail’s 48', () => {
    render(<SegmentedControl testID="s" options={OPTIONS} value="scan" onChange={() => {}} accessibilityLabel="Mode d’identification" />)
    expect(screen.getByTestId('s').props).toMatchObject({ accessibilityRole: 'radiogroup', accessibilityLabel: 'Mode d’identification' })
    expect(screen.getByRole('radio', { name: 'Scanner' }).props.accessibilityState).toMatchObject({ checked: true })
    expect(screen.getByRole('radio', { name: 'Saisir le numéro' }).props.accessibilityState).toMatchObject({ checked: false })
    expect(screen.getByTestId('s-scan').props.hitSlop).toEqual({ top: 3, bottom: 3 })
  })

  it.each(MODES)('%s — over the camera: a dark veil for the rail, a white thumb, white and dark words, the same in both modes', (mode) => {
    inMode(mode, <SegmentedControl testID="s" options={OPTIONS} value="scan" onChange={() => {}} surface="camera" />)
    expect(style('s').backgroundColor).toBe('rgba(16, 24, 40, 0.45)')
    expect(style('s-scan').backgroundColor).toBe('#ffffff')
    expect(flat(screen.getByText('Scanner').props.style).color).toBe('#101828')
    expect(flat(screen.getByText('Saisir le numéro').props.style).color).toBe('#ffffff')
  })
})
