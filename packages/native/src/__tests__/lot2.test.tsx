import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { render, screen } from '@testing-library/react-native'
import { Flag, Icon, IconTile, RadioButton, ScrollFade, SectionHeader, ThemeProvider, flags, typography } from '..'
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
const tree = (r: ReturnType<typeof render>) => [...nodes(r.toJSON() as Node | null)]
const inMode = (mode: ColorMode, el: ReactElement) => render(<ThemeProvider mode={mode}>{el}</ThemeProvider>)
const style = (id: string) => flat(screen.getByTestId(id, { includeHiddenElements: true }).props.style)

/**
 * The Figma mobile file's variables, read in both of its modes (Clair / Sombre) on 18 Dec. —
 * every variable the five components bind. The components are asserted against THESE values,
 * not against the tokens they read: a test that compared a component with its own source would
 * pass whatever the source said.
 */
const FIGMA = {
  light: {
    'mobile/ground': '#eaecf0', 'mobile/ground-fade': 'rgba(234, 236, 240, 0)',
    'bg/default': '#ffffff', 'bg/disabled': '#f2f4f7', 'bg/neutral': '#f2f4f7', 'bg/brand-solid': '#056033',
    'bg/success-subtle': '#ecfdf3', 'bg/error-subtle': '#fef3f2', 'bg/warning-subtle': '#fffaeb',
    'text/subtlest': '#667085', 'text/subtle': '#475467', 'text/strong': '#101828',
    'text/on-success-subtle': '#067647', 'text/on-error-subtle': '#b42318', 'text/on-warning-subtle': '#b54708',
    'border/disabled': '#d0d5dd', 'border/error-solid': '#d92d20', 'border/brand-solid': '#056033',
  },
  dark: {
    'mobile/ground': '#080c0a', 'mobile/ground-fade': 'rgba(8, 12, 10, 0)',
    'bg/default': '#18201c', 'bg/disabled': '#36453d', 'bg/neutral': '#36453d', 'bg/brand-solid': '#066938',
    'bg/success-subtle': '#182e23', 'bg/error-subtle': '#372520', 'bg/warning-subtle': '#2c2a1a',
    'text/subtlest': '#7f948a', 'text/subtle': '#a0b1a8', 'text/strong': '#d9e2de',
    'text/on-success-subtle': '#17b26a', 'text/on-error-subtle': '#f97066', 'text/on-warning-subtle': '#f79009',
    'border/disabled': '#46584f', 'border/error-solid': '#d92d20', 'border/brand-solid': '#066938',
  },
} as const
const MODES = ['light', 'dark'] as const

describe('RadioButton', () => {
  const mark = (mode: ColorMode, props: Parameters<typeof RadioButton>[0]) => inMode(mode, <RadioButton testID="r" {...props} />)

  it.each(MODES)('%s: rest is a 2px text-subtlest ring on bg-default, 20 × 20, no dot', (mode) => {
    mark(mode, {})
    expect(style('r')).toMatchObject({ width: 20, height: 20 })
    expect(style('r-ring')).toMatchObject({ width: 20, height: 20, borderWidth: 2, borderColor: FIGMA[mode]['text/subtlest'], backgroundColor: FIGMA[mode]['bg/default'] })
    expect(screen.queryByTestId('r-dot', { includeHiddenElements: true })).toBeNull()
    expect(screen.queryByTestId('r-halo', { includeHiddenElements: true })).toBeNull()
  })

  it.each(MODES)('%s: chosen is a brand ring and a 10px brand dot', (mode) => {
    mark(mode, { selected: true })
    expect(style('r-ring').borderColor).toBe(FIGMA[mode]['border/brand-solid'])
    expect(style('r-dot')).toMatchObject({ width: 10, height: 10, backgroundColor: FIGMA[mode]['bg/brand-solid'] })
  })

  it.each(MODES)('%s: pressed draws a 40px halo behind, centred — ink 8 %%, the brand 12 %% once chosen', (mode) => {
    const { rerender } = mark(mode, { pressed: true })
    expect(style('r-halo')).toMatchObject({ width: 40, height: 40, top: -10, left: -10, backgroundColor: FIGMA[mode]['text/strong'], opacity: 0.08 })
    rerender(<ThemeProvider mode={mode}><RadioButton testID="r" pressed selected /></ThemeProvider>)
    expect(style('r-halo')).toMatchObject({ backgroundColor: FIGMA[mode]['bg/brand-solid'], opacity: 0.12 })
  })

  it.each(MODES)('%s: disabled greys the ground, the ring and the dot, and never haloes', (mode) => {
    mark(mode, { disabled: true, selected: true, pressed: true })
    expect(style('r-ring')).toMatchObject({ borderColor: FIGMA[mode]['border/disabled'], backgroundColor: FIGMA[mode]['bg/disabled'] })
    expect(style('r-dot').backgroundColor).toBe(FIGMA[mode]['border/disabled'])
    expect(screen.queryByTestId('r-halo', { includeHiddenElements: true })).toBeNull()
  })

  it.each(MODES)('%s: invalid reddens the empty marks only — a chosen one keeps its green', (mode) => {
    const { rerender } = mark(mode, { invalid: true })
    expect(style('r-ring').borderColor).toBe(FIGMA[mode]['border/error-solid'])
    rerender(<ThemeProvider mode={mode}><RadioButton testID="r" invalid selected /></ThemeProvider>)
    expect(style('r-ring').borderColor).toBe(FIGMA[mode]['border/brand-solid'])
  })

  it('is a mark, not a control: hidden from a screen reader, the row carries the role', () => {
    render(<RadioButton testID="r" selected />)
    const root = screen.getByTestId('r', { includeHiddenElements: true })
    expect(root.props.accessible).toBe(false)
    expect(root.props.importantForAccessibility).toBe('no-hide-descendants')
    expect(screen.queryByRole('radio')).toBeNull()
  })
})

describe('IconTile', () => {
  const tile = (mode: ColorMode, el: ReactElement) => {
    const r = inMode(mode, el)
    const svg = tree(r).find((n) => n.type === 'RNSVGSvgView')!
    return { box: style('t'), svg }
  }
  const drawing = (n: Node) => JSON.stringify(n.children)
  const glyph = (name: Parameters<typeof Icon>[0]['name'], size: number, color: string) =>
    drawing(tree(render(<Icon name={name} size={size} weight={2} color={color} />)).find((n) => n.type === 'RNSVGSvgView')!)

  it.each(MODES)('%s: md 40 / curve 10 / glyph 20 and lg 56 / 14 / 24, neutral: bg-neutral, text-subtle', (mode) => {
    const md = tile(mode, <IconTile testID="t" icon="building-2" />)
    expect(md.box).toMatchObject({ width: 40, height: 40, borderRadius: 10, backgroundColor: FIGMA[mode]['bg/neutral'] })
    expect(md.svg.props).toMatchObject({ width: 20, height: 20 })
    expect(drawing(md.svg)).toBe(glyph('building-2', 20, FIGMA[mode]['text/subtle']))
    screen.unmount()
    const lg = tile(mode, <IconTile testID="t" size="lg" icon="building-2" />)
    expect(lg.box).toMatchObject({ width: 56, height: 56, borderRadius: 14 })
    expect(drawing(lg.svg)).toBe(glyph('building-2', 24, FIGMA[mode]['text/subtle']))
  })

  it.each(MODES)('%s: xl is a 72 round tile; a tone picks ground, ink AND glyph', (mode) => {
    const cases = [
      ['success', 'circle-check', 'bg/success-subtle', 'text/on-success-subtle'],
      ['error', 'circle-x', 'bg/error-subtle', 'text/on-error-subtle'],
      ['warning', 'triangle-alert', 'bg/warning-subtle', 'text/on-warning-subtle'],
    ] as const
    for (const [tone, name, ground, ink] of cases) {
      const t = tile(mode, <IconTile testID="t" size="xl" tone={tone} />)
      expect(t.box).toMatchObject({ width: 72, height: 72, borderRadius: 9999, backgroundColor: FIGMA[mode][ground] })
      expect(drawing(t.svg)).toBe(glyph(name, 32, FIGMA[mode][ink]))
      screen.unmount()
    }
    const neutral = tile(mode, <IconTile testID="t" size="xl" icon="layout-grid" />)
    expect(neutral.box.backgroundColor).toBe(FIGMA[mode]['bg/neutral'])
    expect(drawing(neutral.svg)).toBe(glyph('layout-grid', 32, FIGMA[mode]['text/subtle']))
  })

  it('is decoration unless named', () => {
    render(<IconTile icon="building-2" label="Organisation" />)
    expect(screen.getByRole('image', { name: 'Organisation' })).toBeTruthy()
  })
})

describe('SectionHeader', () => {
  it.each(MODES)('%s: label-md in capitals, text-subtle, 16 above and 4 below, a header', (mode) => {
    inMode(mode, <SectionHeader testID="h" title="Pays fréquents" />)
    expect(style('h')).toMatchObject({ paddingTop: 16, paddingBottom: 4 })
    const title = screen.getByRole('header', { name: 'Pays fréquents' })
    // the words are written as a sentence; the capitals are a transform, so a reader says words, not letters
    expect(title.props.children).toBe('Pays fréquents')
    expect(flat(title.props.style)).toMatchObject({ ...typography.labelMd, color: FIGMA[mode]['text/subtle'], textTransform: 'uppercase' })
    expect(typography.labelMd).toMatchObject({ fontSize: 14, lineHeight: 20, fontFamily: 'Poppins_500Medium' })
  })
})

describe('Flag', () => {
  it('draws country-flag-icons\' 3:2 drawing cropped to 24 × 18, curve 2, never an emoji', () => {
    const r = render(<Flag testID="f" code="SN" />)
    expect(style('f')).toMatchObject({ width: 24, height: 18, borderRadius: 2, overflow: 'hidden' })
    const svg = tree(r).find((n) => n.type === 'RNSVGSvgView')!
    // preserveAspectRatio="xMidYMid slice", as react-native-svg packs it: centred, cropped
    expect(svg.props).toMatchObject({ width: 24, height: 18, align: 'xMidYMid', meetOrSlice: 1 })
    expect(svg.props.vbWidth).toBe(512)
    expect(JSON.stringify(r.toJSON())).not.toMatch(/\u{1F1F8}/u)
  })

  it.each(MODES)('%s: a border-inset hairline keeps a white band on a white field — lighter in dark', (mode) => {
    const r = inMode(mode, <Flag code="CI" />)
    const edge = tree(r).find((n) => flat(n.props.style)?.position === 'absolute')!
    const expected = mode === 'light' ? 'rgba(12, 17, 29, 0.08)' : 'rgba(244, 248, 246, 0.12)'
    expect(flat(edge.props.style)).toMatchObject({ borderWidth: 1, borderColor: expected, borderRadius: 2 })
  })

  it('carries the nine countries Figma draws, and the whole manifest', () => {
    for (const c of ['SN', 'CI', 'ML', 'BF', 'GN', 'NE', 'TG', 'BJ', 'FR']) expect(c in flags).toBe(true)
    expect(Object.keys(flags)).toHaveLength(249)
  })

  it('an unknown code keeps the box, empty; a lower-case code still finds its flag', () => {
    const r = render(<Flag testID="f" code="ZZ" />)
    expect(tree(r).some((n) => n.type === 'RNSVGSvgView')).toBe(false)
    expect(style('f')).toMatchObject({ width: 24, height: 18 })
    screen.unmount()
    expect(tree(render(<Flag code="sn" />)).some((n) => n.type === 'RNSVGSvgView')).toBe(true)
  })

  it('is decoration unless named', () => {
    render(<Flag code="SN" label="Sénégal" />)
    expect(screen.getByRole('image', { name: 'Sénégal' })).toBeTruthy()
  })
})

describe('ScrollFade', () => {
  const stops = (r: ReturnType<typeof render>) => tree(r).filter((n) => n.type === 'RNSVGLinearGradient')
  /** react-native-svg packs a gradient as [offset, ARGB int, …]: read the colours back as rgba. */
  const argb = (n: number) => {
    const u = n >>> 0
    return `rgba(${(u >> 16) & 255}, ${(u >> 8) & 255}, ${u & 255}, ${Math.round(((u >>> 24) / 255) * 100) / 100})`
  }
  const rgba = (c: string) =>
    c.startsWith('#') ? `rgba(${[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).join(', ')}, 1)` : c

  it.each(MODES)('%s: end is 64 high, from the ground at no opacity to the ground, at the bottom', (mode) => {
    const r = inMode(mode, <ScrollFade testID="s" />)
    expect(style('s')).toMatchObject({ position: 'absolute', left: 0, right: 0, bottom: 0, height: 64 })
    const g = stops(r)[0].props.gradient as number[]
    expect([g[0], argb(g[1]), g[2], argb(g[3])]).toEqual([0, rgba(FIGMA[mode]['mobile/ground-fade']), 1, rgba(FIGMA[mode]['mobile/ground'])])
  })

  it.each(MODES)('%s: start is 24 high, from the ground to nothing, at the top', (mode) => {
    const r = inMode(mode, <ScrollFade testID="s" edge="start" />)
    expect(style('s')).toMatchObject({ top: 0, height: 24 })
    const g = stops(r)[0].props.gradient as number[]
    expect([argb(g[1]), argb(g[3])]).toEqual([rgba(FIGMA[mode]['mobile/ground']), rgba(FIGMA[mode]['mobile/ground-fade'])])
  })

  it('never takes a touch, is never read, and two fades never share a gradient', () => {
    const r = render(<><ScrollFade testID="a" edge="start" /><ScrollFade testID="b" /></>)
    expect(screen.getByTestId('a', { includeHiddenElements: true }).props.pointerEvents).toBe('none')
    const ids = stops(r).map((n) => n.props.name)
    expect(new Set(ids).size).toBe(2)
  })

  it('says « there is more » only while there is: hidden, it fades out', () => {
    render(<ScrollFade testID="s" visible={false} />)
    expect(style('s').opacity).toBe(0)
  })
})
