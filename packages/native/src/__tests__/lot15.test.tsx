import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { BottomSheetHeader, Icon, IconButton, ThemeProvider, TopAppBar, type IconName } from '..'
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
const drawing = (n: Node) => JSON.stringify(n.children)
const svgIn = (id: string) => {
  const box = [...nodes(screen.toJSON() as Node | null)].find((n) => n.props.testID === `${id}-glyph`)
  return [...nodes(box ?? null)].find((n) => n.type === 'RNSVGSvgView')
}
const glyph = (name: IconName, color: string) =>
  drawing([...nodes(render(<Icon name={name} size={24} weight={2.5} color={color} />).toJSON() as Node)].find((n) => n.type === 'RNSVGSvgView')!)
/** Pressable's own state is not reachable from a test event; its style function is the contract. */
const styleAt = (id: string, pressed: boolean) => {
  let p = screen.getByTestId(id) as unknown as { props: { style: unknown }; parent: unknown } | null
  while (p && typeof p.props.style !== 'function') p = p.parent as typeof p
  return flat((p!.props.style as (s: { pressed: boolean }) => unknown)({ pressed }))
}

/**
 * Figma « Bouton à icône » (page 09, 655:4327), Clair / Sombre (read 19 Dec.): standard ink text/strong,
 * pressed text/strong at 10 %; tonal white 14 %, pressed 24 %, ink text/on-brand-solid.
 */
const FIGMA = {
  light: { strong: '#101828', disabled: '#667085', onBrand: '#ffffff', veil: 'rgba(16, 24, 40, 0.1)' },
  dark: { strong: '#d9e2de', disabled: '#5c7066', onBrand: '#ffffff', veil: 'rgba(217, 226, 222, 0.1)' },
} as const
const MODES = ['light', 'dark'] as const

describe('IconButton', () => {
  it('sm is drawn 44 and touched 48, md 48, lg a 56 square with a 48 control’s curve', () => {
    render(
      <>
        <IconButton testID="s" size="sm" icon="arrow-left" label="Retour" />
        <IconButton testID="m" icon="x" label="Fermer" />
        <IconButton testID="l" size="lg" icon="settings" label="Paramètres" />
      </>,
    )
    expect(styleAt('s', false)).toMatchObject({ width: 44, height: 44, borderRadius: 9999 })
    expect(screen.getByTestId('s').props.hitSlop).toBe(2)
    expect(styleAt('m', false)).toMatchObject({ width: 48, height: 48, borderRadius: 9999 })
    expect(screen.getByTestId('m').props.hitSlop).toBeUndefined()
    expect(styleAt('l', false)).toMatchObject({ width: 56, height: 56, borderRadius: 14 })
  })

  it.each(MODES)('%s: standard — no ground, a text-strong veil under the finger, Figma’s inks', (mode) => {
    const f = FIGMA[mode]
    // `glyph` renders, so the expected drawings come first.
    const on = glyph('x', f.strong)
    const off = glyph('x', f.disabled)
    inMode(mode, <IconButton testID="b" icon="x" label="Fermer" />)
    expect(styleAt('b', false).backgroundColor).toBe('transparent')
    expect(styleAt('b', true).backgroundColor).toBe(f.veil)
    expect(drawing(svgIn('b')!)).toBe(on)

    inMode(mode, <IconButton testID="b" icon="x" label="Fermer" disabled />)
    expect(drawing(svgIn('b')!)).toBe(off)
    expect(styleAt('b', true).backgroundColor).toBe('transparent')
  })

  it.each(MODES)('%s: tonal — white 14 %%, 24 %% pressed, the band’s ink; off, the glyph fades', (mode) => {
    const f = FIGMA[mode]
    const on = glyph('arrow-left', f.onBrand)
    inMode(mode, <IconButton testID="b" variant="tonal" icon="arrow-left" label="Retour" />)
    expect(styleAt('b', false).backgroundColor).toBe('rgba(255, 255, 255, 0.14)')
    expect(styleAt('b', true).backgroundColor).toBe('rgba(255, 255, 255, 0.24)')
    expect(drawing(svgIn('b')!)).toBe(on)
    expect(flat(screen.getByTestId('b-glyph').props.style).opacity).toBe(1)

    inMode(mode, <IconButton testID="b" variant="tonal" icon="arrow-left" label="Retour" disabled />)
    expect(flat(screen.getByTestId('b-glyph').props.style).opacity).toBe(0.4)
    expect(styleAt('b', true).backgroundColor).toBe('rgba(255, 255, 255, 0.14)')
  })

  it('is a named button; a disabled one says so and does not press', () => {
    const onPress = jest.fn()
    const { rerender } = render(<IconButton icon="x" label="Fermer" onPress={onPress} />)
    fireEvent.press(screen.getByRole('button', { name: 'Fermer' }))
    expect(onPress).toHaveBeenCalledTimes(1)
    rerender(<IconButton icon="x" label="Fermer" onPress={onPress} disabled />)
    const b = screen.getByRole('button', { name: 'Fermer' })
    expect(b.props.accessibilityState).toMatchObject({ disabled: true })
    fireEvent.press(b)
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})

describe('IconButton is the one drawing (ADR-0001)', () => {
  it('TopAppBar renders it: settings lg tonal, back and ✕ sm tonal, the passage’s md standard', () => {
    render(<TopAppBar variant="home" testID="h" organisation={{ name: 'Coopérative de Thiès', initial: 'T' }} />)
    expect(styleAt('h-settings', false)).toMatchObject({ width: 56, borderRadius: 14, backgroundColor: 'rgba(255, 255, 255, 0.14)' })
    expect(styleAt('h-settings', true).backgroundColor).toBe('rgba(255, 255, 255, 0.24)')
    // The organisation beside it presses the same way.
    expect(styleAt('h-organisation', true).backgroundColor).toBe('rgba(255, 255, 255, 0.24)')

    render(<TopAppBar variant="page" testID="p" title="Survey" network="icon" onBack={() => {}} onClose={() => {}} />)
    for (const id of ['p-back', 'p-close']) {
      expect(styleAt(id, false)).toMatchObject({ width: 44, borderRadius: 9999 })
      expect(screen.getByTestId(id).props.hitSlop).toBe(2)
    }

    render(<TopAppBar variant="flow" testID="o" onBack={() => {}} onClose={() => {}} />)
    expect(styleAt('o-back', false)).toMatchObject({ width: 48, backgroundColor: 'transparent' })
    expect(styleAt('o-close', true).backgroundColor).toBe(FIGMA.light.veil)
  })

  it('BottomSheetHeader renders it: ✕ and back md standard', () => {
    render(<BottomSheetHeader testID="s" title="Titre de la feuille" onClose={() => {}} onBack={() => {}} />)
    for (const id of ['s-close', 's-back']) {
      expect(styleAt(id, false)).toMatchObject({ width: 48, height: 48, backgroundColor: 'transparent' })
      expect(styleAt(id, true).backgroundColor).toBe(FIGMA.light.veil)
    }
  })
})
