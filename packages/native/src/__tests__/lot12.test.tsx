import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { fireEvent, render, screen, within } from '@testing-library/react-native'
import { BasemapPicker, Icon, MapInstruction, MeasurementCard, ThemeProvider, type IconName, type MeasurementCardState } from '..'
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
const svgs = () => [...nodes(screen.toJSON() as Node | null)].filter((n) => n.type === 'RNSVGSvgView')
/** The reference glyph — call it BEFORE rendering the component: `screen` is the last render. */
const glyph = (name: IconName, size: number, weight: 1.5 | 2 | 2.5, color: string) =>
  JSON.stringify([...nodes(render(<Icon name={name} size={size} weight={weight} color={color} />).toJSON() as Node)].find((n) => n.type === 'RNSVGSvgView')!.children)

/** The Figma mobile file's variables, Clair / Sombre, resolved (read 19 Dec.). */
const FIGMA = {
  light: {
    'bg/map-read': 'rgba(255, 255, 255, 0.9)', 'border/map-edge': 'rgba(255, 255, 255, 0.55)',
    'text/strong': '#101828', 'text/subtle': '#475467', 'text/subtlest': '#667085',
    'bg/neutral-subtle': '#f9fafb', 'bg/neutral-strong': '#d0d5dd', 'bg/brand-subtle': '#e6f0eb', 'bg/warning-subtle': '#fffaeb',
    'map/gauge-neutral': '#d0d5dd', 'map/gauge-brand': '#8cbaa3', 'map/gauge-warning': '#fdb022', 'map/band-done': '#8cbaa3',
    'map/band-brand-text': '#044b28', 'map/band-warning-text': '#7a2e0e',
  },
  dark: {
    'bg/map-read': 'rgba(24, 32, 28, 0.9)', 'border/map-edge': 'rgba(255, 255, 255, 0.12)',
    'text/strong': '#d9e2de', 'text/subtle': '#a0b1a8', 'text/subtlest': '#7f948a',
    'bg/neutral-subtle': '#26312b', 'bg/neutral-strong': '#46584f', 'bg/brand-subtle': '#142e22', 'bg/warning-subtle': '#2c2a1a',
    'map/gauge-neutral': '#46584f', 'map/gauge-brand': '#056033', 'map/gauge-warning': '#93370d', 'map/band-done': '#056033',
    'map/band-brand-text': '#b2d1c1', 'map/band-warning-text': '#fec84b',
  },
} as const
const MODES = ['light', 'dark'] as const
/** Mobile/Verre carte — the code's dark shadow kept over Figma mobile's (ADR-0264, batch 9). */
const GLASS_SHADOW = {
  light: 'inset 0px 1px 0px 0px rgba(255, 255, 255, 0.85), 0px 12px 32px -8px rgba(16, 24, 40, 0.18), 0px 2px 6px 0px rgba(16, 24, 40, 0.05)',
  dark: 'inset 0px 1px 0px 0px rgba(255, 255, 255, 0.1), 0px 12px 32px -8px rgba(8, 12, 10, 0.6), 0px 2px 6px 0px rgba(8, 12, 10, 0.25)',
}

/** WCAG relative luminance and ratio, for opaque #rrggbb. */
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

describe('MapInstruction', () => {
  it.each(MODES)("%s — the map's reading glass, corners 24, 8 / 16 inside, at most 275; title over sentence in Figma's inks", (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <MapInstruction testID="i" />)
    expect(style('i')).toMatchObject({
      maxWidth: 275, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 24,
      backgroundColor: f['bg/map-read'], borderWidth: 1, borderColor: f['border/map-edge'],
    })
    expect(style('i').boxShadow).toBe(GLASS_SHADOW[mode])
    const title = screen.getByText('Vérification du GPS', { includeHiddenElements: true })
    expect(flat(title.props.style)).toMatchObject({ fontSize: 16, lineHeight: 24, fontFamily: 'Poppins_600SemiBold', color: f['text/strong'] })
    const sentence = screen.getByText('Nous vérifions la performance de votre téléphone.', { includeHiddenElements: true })
    expect(flat(sentence.props.style)).toMatchObject({ fontSize: 14, lineHeight: 20, fontFamily: 'Poppins_400Regular', color: f['text/subtle'] })
  })

  it('read as one, title then sentence, and announced again when it changes', () => {
    render(<MapInstruction testID="i" title="Restez immobile" instruction="La mesure dure 15 secondes." />)
    expect(screen.getByTestId('i').props).toMatchObject({ accessible: true, accessibilityLabel: 'Restez immobile. La mesure dure 15 secondes.', accessibilityLiveRegion: 'polite' })
  })
})

const BAND: Record<MeasurementCardState, { ground: keyof (typeof FIGMA)['light']; gauge: keyof (typeof FIGMA)['light'] | null; ink: keyof (typeof FIGMA)['light']; icon: IconName; words: string }> = {
  calibrating: { ground: 'bg/neutral-subtle', gauge: 'map/gauge-neutral', ink: 'text/strong', icon: 'locate-fixed', words: 'Calibrage du GPS' },
  verifying: { ground: 'bg/brand-subtle', gauge: 'map/gauge-brand', ink: 'map/band-brand-text', icon: 'loader-circle', words: 'Vérification en cours' },
  weakSignal: { ground: 'bg/warning-subtle', gauge: 'map/gauge-warning', ink: 'map/band-warning-text', icon: 'triangle-alert', words: 'Signal faible' },
  done: { ground: 'map/band-done', gauge: null, ink: 'map/band-brand-text', icon: 'circle-check', words: 'Vérification 1 terminée' },
}
const CASES = MODES.flatMap((mode) => (Object.keys(BAND) as MeasurementCardState[]).map((state) => [mode, state] as const))

describe('MeasurementCard', () => {
  it.each(CASES)("%s / %s — the band's ground, gauge, glyph 18 at 1.5 and words in Figma's inks", (mode, state) => {
    const f = FIGMA[mode]
    const b = BAND[state]
    const ref = glyph(b.icon, 18, 1.5, f[b.ink])
    inMode(mode, <MeasurementCard testID="c" state={state} progress={0.6} verification={1} time="0:24" accuracy="9 m" count="1 / 4" />)
    expect(style('c-band')).toMatchObject({ height: 40, paddingHorizontal: 12, backgroundColor: f[b.ground], justifyContent: 'center' })
    expect(style('c-content')).toMatchObject({ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 })
    // The words come after the gauge, in a view of their own, so they paint over it on the web too.
    const band = screen.getByTestId('c-band', { includeHiddenElements: true })
    // (Their view sits in the step's handover, ADR-0265 — still the band's last child.)
    expect((band.children as { props: { testID?: string } }[]).map((c) => c.props.testID).at(-1)).toBe('c-words')
    expect(within(screen.getByTestId('c-words', { includeHiddenElements: true })).getByTestId('c-content', { includeHiddenElements: true })).toBeTruthy()
    if (b.gauge) expect(style('c-gauge')).toMatchObject({ position: 'absolute', left: 0, top: 0, bottom: 0, width: '60%', backgroundColor: f[b.gauge] })
    else expect(screen.queryByTestId('c-gauge', { includeHiddenElements: true })).toBeNull()
    expect(JSON.stringify(svgs()[0].children)).toBe(ref)
    expect(style('c-label')).toMatchObject({ fontSize: 16, lineHeight: 24, fontFamily: 'Poppins_600SemiBold', color: f[b.ink] })
    expect(screen.getByTestId('c-label', { includeHiddenElements: true }).props.children).toBe(b.words)
  })

  it.each(CASES)('%s / %s — the words read ≥ 4.5:1 over the band and over its gauge', (mode, state) => {
    const f = FIGMA[mode]
    const b = BAND[state]
    expect(ratio(f[b.ink], f[b.ground])).toBeGreaterThanOrEqual(4.5)
    if (b.gauge) expect(ratio(f[b.ink], f[b.gauge])).toBeGreaterThanOrEqual(4.5)
  })

  it.each(MODES)('%s — reading glass, corners 20, the band clipped to them; three figures in metric2xl over their names', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <MeasurementCard testID="c" state="verifying" time="0:24" accuracy="9 m" count="1 / 4" />)
    expect(style('c')).toMatchObject({ borderRadius: 20, backgroundColor: f['bg/map-read'], borderWidth: 1, borderColor: f['border/map-edge'] })
    expect(style('c').boxShadow).toBe(GLASS_SHADOW[mode])
    // The clip is a layer of its own, inside the edge: an overflow on the shadow's view cuts the shadow on iOS.
    expect(style('c').overflow).toBeUndefined()
    expect(style('c-clip')).toMatchObject({ borderRadius: 19, overflow: 'hidden' })
    expect(style('c-figures')).toMatchObject({ flexDirection: 'row', paddingTop: 14, paddingBottom: 16, paddingHorizontal: 8 })
    for (const [key, value, name] of [['time', '0:24', 'Temps'], ['accuracy', '9 m', 'Précision'], ['count', '1 / 4', 'Vérification']] as const) {
      expect(style(`c-${key}`)).toMatchObject({ flex: 1, alignItems: 'center', gap: 2 })
      expect(style(`c-${key}-value`)).toMatchObject({ fontSize: 40, lineHeight: 44, fontFamily: 'Poppins_600SemiBold', color: f['text/strong'] })
      expect(screen.getByTestId(`c-${key}-value`).props.children).toBe(value)
      expect(flat(screen.getByText(name).props.style)).toMatchObject({ fontSize: 14, lineHeight: 20, fontFamily: 'Poppins_500Medium', color: f['text/subtle'] })
    }
  })

  it.each(MODES)('%s — not measured is « — » in the subtlest ink; calibrating, the accuracy stays subtlest', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <MeasurementCard testID="c" state="calibrating" accuracy="9 m" />)
    expect(screen.getByTestId('c-time-value').props.children).toBe('—')
    expect(style('c-time-value')).toMatchObject({ color: f['text/subtlest'] })
    expect(style('c-accuracy-value')).toMatchObject({ color: f['text/subtlest'] })
    expect(screen.getByTestId('c-time').props.accessibilityLabel).toBe('Temps non mesuré')
    expect(screen.getByTestId('c-accuracy').props.accessibilityLabel).toBe('Précision 9 m')
  })

  it('the band is a progress bar for a reader, its value the gauge, heard when it changes; done has no value', () => {
    render(<MeasurementCard testID="c" state="weakSignal" progress={1.4} />)
    expect(screen.getByTestId('c-band').props).toMatchObject({ accessibilityRole: 'progressbar', accessibilityLabel: 'Signal faible', accessibilityValue: { min: 0, max: 100, now: 100 }, accessibilityLiveRegion: 'polite' })
    expect(style('c-gauge').width).toBe('100%')
    render(<MeasurementCard testID="c" state="done" />)
    expect(screen.getByTestId('c-band').props.accessibilityValue).toBeUndefined()
    expect(screen.getByTestId('c-label').props.children).toBe('Vérification terminée')
    render(<MeasurementCard testID="c" state="verifying" label="Vérification 2 en cours" timeLabel="Durée" />)
    expect(screen.getByTestId('c-label').props.children).toBe('Vérification 2 en cours')
    expect(screen.getByText('Durée')).toBeTruthy()
  })
})

describe('BasemapPicker', () => {
  const OPTIONS = [
    { value: 'day', label: 'Jour', source: { uri: 'a' } },
    { value: 'night', label: 'Nuit', source: { uri: 'b' } },
    { value: 'satellite', label: 'Satellite', source: { uri: 'c' } },
  ] as const

  it('three tiles spread across the row with 4 above, the value the one chosen', () => {
    render(<BasemapPicker testID="p" options={OPTIONS} value="night" onChange={() => {}} />)
    expect(style('p')).toMatchObject({ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 4 })
    expect(style('p-night-frame')).toMatchObject({ borderWidth: 2 })
    expect(style('p-day-frame')).toMatchObject({ borderWidth: 0 })
  })

  it('a radio group named by its sheet; one touch reports the choice and nothing else', () => {
    const onChange = jest.fn()
    render(<BasemapPicker testID="p" options={OPTIONS} value="day" onChange={onChange} />)
    // A group, not one element: accessible, it would swallow its radios on iOS.
    expect(screen.getByTestId('p').props).toMatchObject({ accessibilityRole: 'radiogroup', accessibilityLabel: 'Affichage de la carte' })
    expect(screen.getByTestId('p').props.accessible).toBeUndefined()
    expect(screen.getByRole('radio', { name: 'Jour' }).props.accessibilityState).toMatchObject({ checked: true })
    fireEvent.press(screen.getByRole('radio', { name: 'Satellite' }))
    expect(onChange).toHaveBeenCalledWith('satellite')
    expect(screen.getByRole('radio', { name: 'Jour' }).props.accessibilityState).toMatchObject({ checked: true })
  })
})
