import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { BlockTitle, Callout, EmptyState, Icon, LoadingIndicator, ThemeProvider, typography, type IconName } from '..'
import { radius } from '../tokens/native.js'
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
const svgs = () => [...nodes(screen.toJSON() as Node | null)].filter((n) => n.type === 'RNSVGSvgView')
/** The reference glyph — call it BEFORE rendering the component: `screen` is the last render. */
const glyph = (name: IconName, size: number, weight: 1.5 | 2 | 2.5, color: string) =>
  drawing([...nodes(render(<Icon name={name} size={size} weight={weight} color={color} />).toJSON() as Node)].find((n) => n.type === 'RNSVGSvgView')!)

/** The Figma mobile file's variables, Clair / Sombre (read 19 Dec.) — what the four sets bind. */
const FIGMA = {
  light: {
    'bg/default': '#ffffff', 'bg/warning-subtle': '#fffaeb', 'bg/error-subtle': '#fef3f2', 'bg/success-subtle': '#ecfdf3',
    'text/default': '#344054', 'text/strong': '#101828', 'text/subtle': '#475467', 'text/subtlest': '#667085', 'text/brand': '#056033',
    'text/on-warning-subtle': '#b54708', 'text/on-error-subtle': '#b42318', 'text/on-success-subtle': '#067647', 'text/on-brand-subtle': '#044b28',
    'border/map-edge': 'rgba(255, 255, 255, 0.55)',
  },
  dark: {
    'bg/default': '#18201c', 'bg/warning-subtle': '#2c2a1a', 'bg/error-subtle': '#372520', 'bg/success-subtle': '#182e23',
    'text/default': '#c0cec7', 'text/strong': '#d9e2de', 'text/subtle': '#a0b1a8', 'text/subtlest': '#7f948a', 'text/brand': '#8cbaa3',
    'text/on-warning-subtle': '#f79009', 'text/on-error-subtle': '#f97066', 'text/on-success-subtle': '#17b26a', 'text/on-brand-subtle': '#8cbaa3',
    'border/map-edge': 'rgba(255, 255, 255, 0.12)',
  },
} as const
const MODES = ['light', 'dark'] as const

describe('BlockTitle', () => {
  it.each(MODES)('heading-lg in text/strong, a header, one line (%s)', (mode) => {
    inMode(mode, <BlockTitle testID="t" title="Mes visites" />)
    expect(style('t')).toMatchObject({ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' })
    expect(style('t-title')).toMatchObject({ ...typography.headingLg, color: FIGMA[mode]['text/strong'] })
    expect(screen.getByTestId('t-title').props).toMatchObject({ accessibilityRole: 'header', numberOfLines: 1 })
    expect(screen.queryByTestId('t-count')).toBeNull()
  })

  it.each(MODES)('the count is label-md-strong in text/subtlest (%s)', (mode) => {
    inMode(mode, <BlockTitle testID="t" title="Mes visites" count={4} />)
    expect(style('t-count')).toMatchObject({ ...typography.labelMdStrong, color: FIGMA[mode]['text/subtlest'] })
    expect(screen.getByText('4')).toBeTruthy()
  })

  it('a link outweighs the count, and says it was pressed', () => {
    const onPress = jest.fn()
    render(<BlockTitle testID="t" title="Mes visites" count={4} action={{ label: 'Tout voir', onPress }} />)
    expect(screen.queryByTestId('t-count')).toBeNull()
    fireEvent.press(screen.getByTestId('t-action'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})

describe('BlockTitle — what the product asked for (adoption, 20 Dec.)', () => {
  it.each(MODES)('a few words in the count\'s place and style — « 7 derniers jours » (%s)', (mode) => {
    inMode(mode, <BlockTitle testID="t" title="Fiches envoyées" meta="7 derniers jours" />)
    expect(style('t-meta')).toMatchObject({ ...typography.labelMdStrong, color: FIGMA[mode]['text/subtlest'], flexShrink: 0 })
    expect(screen.getByTestId('t-meta').props.numberOfLines).toBe(1)
    expect(style('t')).toMatchObject({ gap: 12 })
  })

  it('the count outweighs the words, the link outweighs both — one end at a time', () => {
    const { rerender } = render(<BlockTitle testID="t" title="t" count={3} meta="À reprendre" />)
    expect(screen.queryByTestId('t-meta')).toBeNull()
    expect(screen.getByTestId('t-count')).toBeTruthy()
    rerender(<BlockTitle testID="t" title="t" meta="À reprendre" action={{ label: 'Tout voir', onPress: () => {} }} />)
    expect(screen.queryByTestId('t-meta')).toBeNull()
    expect(screen.getByTestId('t-action')).toBeTruthy()
  })
})

describe('Callout', () => {
  const TONES = [
    ['neutral', 'bg/default', 'text/default', 'text/subtle', 'info'],
    ['warning', 'bg/warning-subtle', 'text/on-warning-subtle', 'text/on-warning-subtle', 'triangle-alert'],
    ['error', 'bg/error-subtle', 'text/on-error-subtle', 'text/on-error-subtle', 'circle-alert'],
    ['success', 'bg/success-subtle', 'text/on-success-subtle', 'text/on-success-subtle', 'circle-check'],
  ] as const

  for (const mode of MODES) {
    it.each(TONES)(`%s: its ground, its exact ink, its glyph (${mode})`, (tone, ground, ink, glyphInk, name) => {
      const ref = glyph(name, 20, 2, FIGMA[mode][glyphInk])
      inMode(mode, <Callout testID="c" tone={tone} title="Hors ligne" message="Vos réponses restent sur le téléphone." action={{ label: 'Réessayer', onPress: () => {} }} />)
      expect(style('c').backgroundColor).toBe(FIGMA[mode][ground])
      expect(style('c-title')).toMatchObject({ ...typography.labelMdStrong, color: FIGMA[mode][ink] })
      expect(style('c-message')).toMatchObject({ ...typography.bodySm, color: FIGMA[mode][ink] })
      expect(flat(screen.getByText('Réessayer').props.style)).toMatchObject({ ...typography.labelMdStrong, color: FIGMA[mode][ink] })
      expect(drawing(svgs()[0])).toBe(ref)
    })
  }

  it('12 × 14 inside, 10 between glyph and words, radius 14, no border on the page', () => {
    render(<Callout testID="c" message="m" />)
    expect(style('c')).toMatchObject({ flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 14 })
    expect(style('c').borderWidth).toBeUndefined()
    expect(screen.queryByTestId('c-title')).toBeNull()
  })

  it('a glyph that says the cause replaces the tone’s', () => {
    const ref = glyph('wifi-off', 20, 2, FIGMA.light['text/subtle'])
    render(<Callout message="m" icon="wifi-off" />)
    expect(drawing(svgs()[0])).toBe(ref)
  })

  it.each(MODES)('on a map: the glass edge inside the box, the map’s shadows, the ground kept (%s)', (mode) => {
    inMode(mode, <Callout testID="c" tone="warning" surface="map" message="m" />)
    expect(style('c')).toMatchObject({
      borderWidth: 1,
      borderColor: FIGMA[mode]['border/map-edge'],
      paddingVertical: 11,
      paddingHorizontal: 13,
      backgroundColor: FIGMA[mode]['bg/warning-subtle'],
    })
    expect(String(style('c').boxShadow)).toContain('inset')
  })

  it('the action says it was pressed', () => {
    const onPress = jest.fn()
    render(<Callout message="m" action={{ label: 'Réessayer', onPress }} />)
    fireEvent.press(screen.getByRole('button', { name: 'Réessayer' }))
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})

describe('LoadingIndicator', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it.each(MODES)('the sign: loader-circle 32 at 2.5 in text/on-brand-subtle, busy (%s)', (mode) => {
    const ref = glyph('loader-circle', 32, 2.5, FIGMA[mode]['text/on-brand-subtle'])
    inMode(mode, <LoadingIndicator testID="l" />)
    expect(drawing(svgs()[0])).toBe(ref)
    expect(screen.getByTestId('l-sign').props).toMatchObject({ accessibilityRole: 'progressbar', accessibilityLabel: 'Chargement', accessibilityState: { busy: true } })
    expect(style('l')).toMatchObject({ alignItems: 'center', gap: 16 })
    expect(screen.queryByTestId('l-line')).toBeNull()
  })

  it.each(MODES)('5 s: a line in body-sm text/subtle; 15 s: still going, and « Réessayer » in the brand (%s)', (mode) => {
    const onRetry = jest.fn()
    inMode(mode, <LoadingIndicator testID="l" onRetry={onRetry} />)
    act(() => jest.advanceTimersByTime(4999))
    expect(screen.queryByTestId('l-line')).toBeNull()
    act(() => jest.advanceTimersByTime(1))
    expect(screen.getByText('Cela prendra quelques secondes…')).toBeTruthy()
    expect(style('l-text')).toMatchObject({ ...typography.bodySm, color: FIGMA[mode]['text/subtle'] })
    expect(screen.queryByTestId('l-retry')).toBeNull()
    // The words hand over in sequence (ADR-0265): the old ones leave over `quick` (100, and a frame or two of the clock), then the new arrive.
    act(() => jest.advanceTimersByTime(10000))
    expect(screen.getByText('Cela prendra quelques secondes…')).toBeTruthy()
    act(() => jest.advanceTimersByTime(200))
    expect(screen.getByText('Toujours en cours…')).toBeTruthy()
    expect(style('l-line')).toMatchObject({ flexDirection: 'row', gap: 8 })
    expect(flat(screen.getByText('Réessayer').props.style)).toMatchObject({ ...typography.labelMdStrong, color: FIGMA[mode]['text/brand'] })
    fireEvent.press(screen.getByTestId('l-retry'))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('without onRetry, 15 s says it is still going and offers nothing', () => {
    render(<LoadingIndicator testID="l" />)
    act(() => jest.advanceTimersByTime(15000))
    expect(screen.getByText('Toujours en cours…')).toBeTruthy()
    expect(screen.queryByTestId('l-retry')).toBeNull()
  })
})

describe('EmptyState', () => {
  it.each(MODES)('block: the screen at the block size — white card, radius/block 20, 24 16 inside, centred (%s)', (mode) => {
    inMode(mode, <EmptyState testID="e" variant="block" title="Aucune visite en cours" description="Une visite commencée et laissée apparaîtra ici." />)
    expect(radius.block).toBe(20)
    expect(style('e')).toMatchObject({ alignItems: 'center', backgroundColor: FIGMA[mode]['bg/default'], borderRadius: 20, paddingVertical: 24, paddingHorizontal: 16, gap: 12 })
    expect(style('e-title')).toMatchObject({ ...typography.labelLgStrong, color: FIGMA[mode]['text/strong'], textAlign: 'center' })
    expect(style('e-description')).toMatchObject({ ...typography.bodySm, color: FIGMA[mode]['text/subtle'], textAlign: 'center' })
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('block: a lg tile, 56, list-checks by default, or the glyph of what the block holds', () => {
    const checks = glyph('list-checks', 24, 2, FIGMA.light['text/subtle'])
    const user = glyph('user', 24, 2, FIGMA.light['text/subtle'])
    const { rerender } = render(<EmptyState testID="e" variant="block" title="t" />)
    expect(style('e-tile')).toMatchObject({ width: 56, height: 56 })
    expect(drawing(svgs()[0])).toBe(checks)
    rerender(<EmptyState testID="e" variant="block" icon="user" title="t" />)
    expect(drawing(svgs()[0])).toBe(user)
  })

  it.each([
    ['noResults', 'search'],
    ['offline', 'wifi-off'],
    ['done', 'circle-check'],
  ] as const)('block: kind %s takes its glyph on the neutral lg tile — never a tone at lg', (kind, name) => {
    const ref = glyph(name, 24, 2, FIGMA.light['text/subtle']) // before the render: `glyph` renders its own
    render(<EmptyState testID="e" variant="block" kind={kind} icon="user" title="t" />)
    expect(drawing(svgs()[0])).toBe(ref)
    expect(style('e-tile')).toMatchObject({ width: 56, height: 56 })
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('block: framed={false} drops the white card — one card, not a card in a card — and keeps its insides', () => {
    render(<EmptyState testID="e" variant="block" framed={false} title="t" />)
    expect(style('e').backgroundColor).toBeUndefined()
    expect(style('e').borderRadius).toBeUndefined()
    expect(style('e')).toMatchObject({ paddingVertical: 24, paddingHorizontal: 16, gap: 12 })
  })

  it.each(MODES)('block: on a map, the glass edge and shadows, the ground kept opaque, as Callout (%s)', (mode) => {
    inMode(mode, <EmptyState testID="e" variant="block" surface="map" title="Aucune parcelle" />)
    expect(style('e')).toMatchObject({
      backgroundColor: FIGMA[mode]['bg/default'],
      borderWidth: 1,
      borderColor: FIGMA[mode]['border/map-edge'],
      paddingVertical: 23,
      paddingHorizontal: 15,
    })
    expect(String(style('e').boxShadow)).toContain('inset')
  })

  it.each(MODES)('screen: centred, 32 40 inside, gap 12; heading-md strong, a header; body-md subtle (%s)', (mode) => {
    inMode(mode, <EmptyState testID="e" title="Pas encore de réponse" description="Les réponses que vous recueillez apparaîtront ici." />)
    expect(style('e')).toMatchObject({ alignItems: 'center', paddingVertical: 32, paddingHorizontal: 40, gap: 12 })
    expect(style('e-title')).toMatchObject({ ...typography.headingMd, color: FIGMA[mode]['text/strong'], textAlign: 'center' })
    expect(screen.getByTestId('e-title').props.accessibilityRole).toBe('header')
    expect(style('e-description')).toMatchObject({ ...typography.bodyMd, color: FIGMA[mode]['text/subtle'], textAlign: 'center' })
  })

  it.each([
    ['empty', 'list-checks', 'text/subtle'],
    ['noResults', 'search', 'text/subtle'],
    ['offline', 'wifi-off', 'text/subtle'],
    ['done', 'circle-check', 'text/on-success-subtle'],
  ] as const)('%s draws its glyph on the round tile', (kind, name, ink) => {
    const ref = glyph(name, 32, 2, FIGMA.light[ink])
    render(<EmptyState testID="e" kind={kind} title="t" />)
    expect(drawing(svgs()[0])).toBe(ref)
    expect(style('e-tile')).toMatchObject({ width: 72, height: 72, borderRadius: radius.pill })
  })

  it('the action: primary to create, secondary otherwise, none when all is done', () => {
    const onPress = jest.fn()
    const action = { label: 'Agir', onPress }
    const { rerender } = render(<EmptyState testID="e" title="t" action={action} />)
    const primaryBg = style('e-action').backgroundColor
    fireEvent.press(screen.getByTestId('e-action'))
    expect(onPress).toHaveBeenCalledTimes(1)
    rerender(<EmptyState testID="e" kind="offline" title="t" action={action} />)
    expect(style('e-action').backgroundColor).not.toBe(primaryBg)
    rerender(<EmptyState testID="e" kind="done" title="t" action={action} />)
    expect(screen.queryByTestId('e-action')).toBeNull()
  })

  it('the action carries its glyph before the words (Figma: plus, refresh-cw)', () => {
    render(<EmptyState kind="offline" title="t" action={{ label: 'Réessayer', onPress: () => {} }} />)
    const without = svgs().length
    render(<EmptyState kind="offline" title="t" action={{ label: 'Réessayer', icon: 'refresh-cw', onPress: () => {} }} />)
    expect(svgs()).toHaveLength(without + 1)
  })
})
