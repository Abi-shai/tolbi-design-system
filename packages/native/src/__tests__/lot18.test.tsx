import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { Icon, IconButton, MapButton, RemoveButton, SearchField, TextField, ThemeProvider, type IconName } from '..'
import type { ColorMode } from '../tokens/native.js'

/**
 * What the app asked for, adopting 0.1.0 (20 Dec.) — tracks A, validated by the owner: `selected`,
 * a red trash, `xs`, the `filled` disc, and the ✕ on a thumbnail. Values as drawn on the board, both modes.
 */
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
const drawing = (n: Node) => JSON.stringify(n.children)
const svgIn = (id: string) => {
  const box = [...nodes(screen.toJSON() as Node | null)].find((n) => n.props.testID === `${id}-glyph`)
  return [...nodes(box ?? null)].find((n) => n.type === 'RNSVGSvgView')
}
const glyph = (name: IconName, color: string, size: 14 | 16 | 22 | 24 = 24, weight: 2 | 2.5 = 2.5) =>
  drawing([...nodes(render(<Icon name={name} size={size} weight={weight} color={color} />).toJSON() as Node)].find((n) => n.type === 'RNSVGSvgView')!)
/** Pressable's own state is not reachable from a test event; its style function is the contract. */
const styleAt = (id: string, pressed: boolean) => {
  let p = screen.getByTestId(id) as unknown as { props: { style: unknown }; parent: unknown } | null
  while (p && typeof p.props.style !== 'function') p = p.parent as typeof p
  return flat((p!.props.style as (s: { pressed: boolean }) => unknown)({ pressed }))
}

const DRAWN = {
  light: { sel: '#e6f0eb', selDown: '#b2d1c1', onSel: '#044b28', error: '#d92d20', errTint: '#fef3f2', brand: '#056033', brandDown: '#044b28', onBrand: '#ffffff', off: '#f2f4f7', offInk: '#667085', subtle: '#475467', strong: '#101828', ground: '#ffffff', hairline: '#eaecf0', glass: 'rgba(255, 255, 255, 0.9)' },
  dark: { sel: '#142e22', selDown: '#0e472b', onSel: '#8cbaa3', error: '#f97066', errTint: '#372520', brand: '#066938', brandDown: '#056033', onBrand: '#ffffff', off: '#36453d', offInk: '#5c7066', subtle: '#a0b1a8', strong: '#d9e2de', ground: '#18201c', hairline: '#36453d', glass: 'rgba(24, 32, 28, 0.9)' },
} as const
const MODES = ['light', 'dark'] as const

describe('IconButton — selected (track A: the kit\'s chosen state)', () => {
  it.each(MODES)('%s: on, bg.selected under text.onBrandSubtle, pressed selected-hover; read as selected', (mode) => {
    const d = DRAWN[mode]
    const ref = glyph('zap', d.onSel)
    inMode(mode, <IconButton testID="b" icon="zap" label="Lampe torche" selected />)
    expect(styleAt('b', false).backgroundColor).toBe(d.sel)
    expect(styleAt('b', true).backgroundColor).toBe(d.selDown)
    expect(drawing(svgIn('b')!)).toBe(ref)
    expect(screen.getByTestId('b').props.accessibilityState).toMatchObject({ selected: true })
  })

  it('off, it is a plain standard button that says it is not selected; without the prop, says nothing', () => {
    const { rerender } = render(<IconButton testID="b" icon="zap" label="Lampe torche" selected={false} />)
    expect(styleAt('b', false).backgroundColor).toBe('transparent')
    expect(screen.getByTestId('b').props.accessibilityState).toMatchObject({ selected: false })
    rerender(<IconButton testID="b" icon="zap" label="Lampe torche" />)
    expect(screen.getByTestId('b').props.accessibilityState.selected).toBeUndefined()
  })

  it('is standard\'s alone: a tonal button ignores it', () => {
    render(<IconButton testID="b" variant="tonal" icon="zap" label="Lampe torche" selected />)
    expect(styleAt('b', false).backgroundColor).not.toBe(DRAWN.light.sel)
  })
})

describe('IconButton — tone danger (track A: red at rest)', () => {
  it.each(MODES)('%s: text.error at rest on no ground, bg.errorSubtle pressed', (mode) => {
    const d = DRAWN[mode]
    const ref = glyph('trash-2', d.error)
    inMode(mode, <IconButton testID="b" icon="trash-2" label="Supprimer le brouillon" tone="danger" />)
    expect(drawing(svgIn('b')!)).toBe(ref)
    expect(styleAt('b', false).backgroundColor).toBe('transparent')
    expect(styleAt('b', true).backgroundColor).toBe(d.errTint)
  })

  it('off, it greys like any button', () => {
    const ref = glyph('trash-2', DRAWN.light.offInk)
    render(<IconButton testID="b" icon="trash-2" label="Supprimer" tone="danger" disabled />)
    expect(drawing(svgIn('b')!)).toBe(ref)
  })
})

describe('IconButton — xs (track A: 32 drawn, 48 touched, glyph 16)', () => {
  it.each(MODES)('%s: a 32 disc, its glyph 16 at 2 in text.subtle, a hit slop to 48', (mode) => {
    const ref = glyph('thumbs-up', DRAWN[mode].subtle, 16, 2)
    inMode(mode, <IconButton testID="b" size="xs" icon="thumbs-up" label="Bonne réponse" />)
    expect(styleAt('b', false)).toMatchObject({ width: 32, height: 32, borderRadius: 9999 })
    expect(screen.getByTestId('b').props.hitSlop).toBe(8)
    expect(drawing(svgIn('b')!)).toBe(ref)
  })

  it('selected, the vote takes the chosen state at its small size', () => {
    const ref = glyph('thumbs-up', DRAWN.light.onSel, 16, 2)
    render(<IconButton testID="b" size="xs" icon="thumbs-up" label="Bonne réponse" selected />)
    expect(styleAt('b', false).backgroundColor).toBe(DRAWN.light.sel)
    expect(drawing(svgIn('b')!)).toBe(ref)
  })
})

describe('IconButton — filled (track A: the brand disc, the glyph says the state)', () => {
  it.each(MODES)('%s: bg.brandSolid under text.onBrandSolid, pressed brand-solid-hover; off bg.disabled', (mode) => {
    const d = DRAWN[mode]
    const on = glyph('mic', d.onBrand)
    const off = glyph('arrow-up', d.offInk)
    const { rerender } = inMode(mode, <IconButton testID="b" variant="filled" icon="mic" label="Dicter" />)
    expect(styleAt('b', false)).toMatchObject({ width: 48, height: 48, backgroundColor: d.brand })
    expect(styleAt('b', true).backgroundColor).toBe(d.brandDown)
    expect(drawing(svgIn('b')!)).toBe(on)
    rerender(<ThemeProvider mode={mode}><IconButton testID="b" variant="filled" icon="arrow-up" label="Envoyer" disabled /></ThemeProvider>)
    expect(styleAt('b', false).backgroundColor).toBe(d.off)
    expect(drawing(svgIn('b')!)).toBe(off)
  })
})

describe('MapButton — selected (track A)', () => {
  it.each(MODES)('%s: the glass gives way to bg.selected, the glyph text.onBrandSubtle; edge and shadow stay', (mode) => {
    const d = DRAWN[mode]
    const ref = glyph('navigation', d.onSel, 24, 2)
    inMode(mode, <MapButton testID="m" icon="navigation" label="Suivre ma position" onPress={() => {}} selected />)
    const st = flat(screen.getByTestId('m').props.style)
    expect(st).toMatchObject({ backgroundColor: d.sel, borderWidth: 1 })
    expect(String(st.boxShadow)).toContain('inset')
    expect(drawing([...nodes(screen.toJSON() as Node)].find((n) => n.type === 'RNSVGSvgView')!)).toBe(ref)
    expect(screen.getByTestId('m').props.accessibilityState).toMatchObject({ selected: true })
  })

  it('off, the reading glass as before', () => {
    render(<MapButton testID="m" icon="navigation" label="Suivre ma position" onPress={() => {}} selected={false} />)
    expect(flat(screen.getByTestId('m').props.style).backgroundColor).toBe(DRAWN.light.glass)
  })
})

describe('RemoveButton — the ✕ on a thumbnail (track A)', () => {
  it.each(MODES)('%s: a 24 white disc, hairline, short shadow, ✕ 14 at 2.5 in text.strong, over the corner by 8', (mode) => {
    const d = DRAWN[mode]
    const ref = glyph('x', d.strong, 14, 2.5)
    inMode(mode, <RemoveButton testID="r" label="Retirer la photo" onPress={() => {}} />)
    expect(flat(screen.getByTestId('r').props.style)).toMatchObject({
      position: 'absolute', top: -8, right: -8, width: 24, height: 24, borderRadius: 9999,
      backgroundColor: d.ground, borderWidth: 1, borderColor: d.hairline,
    })
    expect(flat(screen.getByTestId('r').props.style).boxShadow).toBeTruthy()
    expect(drawing(svgIn('r')!)).toBe(ref)
  })

  it('touched 44, named by its label, and says it was pressed', () => {
    const onPress = jest.fn()
    render(<RemoveButton testID="r" label="Retirer la photo" onPress={onPress} />)
    const b = screen.getByRole('button', { name: 'Retirer la photo' })
    expect(b.props.hitSlop).toBe(10)
    fireEvent.press(b)
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})

describe('the keyboards\' defaults (adoption, 20 Dec.)', () => {
  const input = (id: string) => screen.getByTestId(id).props as Record<string, unknown>

  it('a search is never capitalised nor corrected — and the product can still say otherwise', () => {
    const { rerender } = render(<SearchField testID="s" placeholder="Rechercher un producteur" />)
    expect(input('s')).toMatchObject({ autoCapitalize: 'none', autoCorrect: false })
    rerender(<SearchField testID="s" placeholder="Rechercher" autoCapitalize="words" />)
    expect(input('s').autoCapitalize).toBe('words')
  })

  it('an e-mail field is never capitalised nor corrected, and offers the autofill; a prop still wins', () => {
    const { rerender } = render(<TextField testID="t" keyboardType="email-address" />)
    expect(input('t')).toMatchObject({ autoCapitalize: 'none', autoCorrect: false, autoComplete: 'email', textContentType: 'emailAddress' })
    rerender(<TextField testID="t" keyboardType="email-address" autoComplete="off" />)
    expect(input('t').autoComplete).toBe('off')
  })

  it('a phone keyboard offers the number\'s autofill; a plain field keeps React Native\'s defaults', () => {
    const { rerender } = render(<TextField testID="t" keyboardType="phone-pad" />)
    expect(input('t')).toMatchObject({ autoComplete: 'tel', textContentType: 'telephoneNumber', autoCorrect: false })
    rerender(<TextField testID="t" />)
    expect(input('t').autoCapitalize).toBeUndefined()
  })
})
