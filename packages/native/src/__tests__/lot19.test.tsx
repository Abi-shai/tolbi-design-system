import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { Checkbox, Composer, Icon, ListItem, SearchField, ThemeProvider, type IconName } from '..'
import type { ColorMode } from '../tokens/native.js'

/**
 * The fields, second round (20 Dec.) — tracks A, validated by the owner: the chat composer with its
 * disc inside, the multiple-choice row and its box, the action inside the search. Both modes.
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
  light: { brand: '#056033', onBrand: '#ffffff', edge: '#667085', rule: '#d0d5dd', strong: '#101828', ground: '#ffffff', focus: '#056033' },
  dark: { brand: '#066938', onBrand: '#ffffff', edge: '#7f948a', rule: '#46584f', strong: '#d9e2de', ground: '#18201c', focus: '#066938' },
} as const
const MODES = ['light', 'dark'] as const
const st = (id: string) => flat(screen.getByTestId(id, { includeHiddenElements: true }).props.style)
const noop = () => {}

describe('Composer — the disc inside the box (track A)', () => {
  it.each(MODES)('%s: a 52 box curved 26, the field\'s white and contour; the disc 44 inside, 4 from the edge', (mode) => {
    const d = DRAWN[mode]
    inMode(mode, <Composer testID="c" value="" onChangeText={noop} placeholder="Posez votre question" onSend={noop} onRecord={noop} />)
    expect(st('c-box')).toMatchObject({ minHeight: 52, borderRadius: 26, backgroundColor: d.ground, borderWidth: 1, paddingRight: 3, paddingVertical: 3, alignItems: 'flex-end' })
    expect(styleAt('c-action', false)).toMatchObject({ width: 44, height: 44, backgroundColor: d.brand })
  })

  it('the glyph says the state: mic while empty, send with text, stop while recording, send off with neither', () => {
    const mic = glyph('mic', DRAWN.light.onBrand)
    const send = glyph('arrow-up', DRAWN.light.onBrand)
    const stop = glyph('square', DRAWN.light.onBrand)
    const { rerender } = render(<Composer testID="c" value="" onChangeText={noop} placeholder="p" onSend={noop} onRecord={noop} />)
    expect(drawing(svgIn('c-action')!)).toBe(mic)
    expect(screen.getByRole('button').props.accessibilityLabel).toBe('Envoyer un vocal')
    rerender(<Composer testID="c" value="  Quelle pluie ?  " onChangeText={noop} placeholder="p" onSend={noop} onRecord={noop} />)
    expect(drawing(svgIn('c-action')!)).toBe(send)
    rerender(<Composer testID="c" value="" onChangeText={noop} placeholder="p" onSend={noop} onRecord={noop} recording />)
    expect(drawing(svgIn('c-action')!)).toBe(stop)
    expect(screen.getByRole('button').props.accessibilityLabel).toBe('Arrêter')
    rerender(<Composer testID="c" value="   " onChangeText={noop} placeholder="p" onSend={noop} />)
    expect(screen.getByRole('button').props.accessibilityState).toMatchObject({ disabled: true })
  })

  it('sends the text trimmed, and does not clear itself', () => {
    const onSend = jest.fn()
    const onChangeText = jest.fn()
    render(<Composer testID="c" value="  Quelle pluie ?  " onChangeText={onChangeText} placeholder="p" onSend={onSend} />)
    fireEvent.press(screen.getByRole('button'))
    expect(onSend).toHaveBeenCalledWith('Quelle pluie ?')
    expect(onChangeText).not.toHaveBeenCalled()
  })

  it('grows from one line to five, then scrolls; the placeholder names the field; focus is the brand contour', () => {
    render(<Composer testID="c" value="" onChangeText={noop} placeholder="Posez votre question" onSend={noop} />)
    const input = screen.getByTestId('c')
    expect(input.props.multiline).toBe(true)
    expect(input.props.accessibilityLabel).toBe('Posez votre question')
    expect(flat(input.props.style)).toMatchObject({ marginVertical: 10, height: 24 })
    fireEvent(input, 'contentSizeChange', { nativeEvent: { contentSize: { width: 300, height: 72 } } })
    expect(flat(screen.getByTestId('c').props.style).height).toBe(72)
    fireEvent(input, 'contentSizeChange', { nativeEvent: { contentSize: { width: 300, height: 400 } } })
    expect(flat(screen.getByTestId('c').props.style).height).toBe(120)
    expect(screen.getByTestId('c').props.scrollEnabled).toBe(true)
    fireEvent(input, 'focus')
    expect(st('c-box')).toMatchObject({ borderWidth: 2, borderColor: DRAWN.light.focus, paddingRight: 2 })
  })
})

describe('Checkbox and ListItem end="checkbox" — a box for several (track A)', () => {
  it.each(MODES)('%s: empty, a 20 box curved 6 edged 2 in text.subtlest; checked, the brand fill and a white check', (mode) => {
    const d = DRAWN[mode]
    const check = glyph('check', d.onBrand, 16)
    const { rerender } = inMode(mode, <Checkbox testID="k" />)
    expect(st('k')).toMatchObject({ width: 20, height: 20, borderRadius: 6, borderWidth: 2, borderColor: d.edge, backgroundColor: d.ground })
    expect(screen.queryByTestId('k-check', { includeHiddenElements: true })).toBeNull()
    rerender(<ThemeProvider mode={mode}><Checkbox testID="k" selected /></ThemeProvider>)
    expect(st('k')).toMatchObject({ backgroundColor: d.brand })
    expect(st('k').borderWidth).toBeUndefined()
    expect(drawing([...nodes(screen.toJSON() as Node)].find((n) => n.type === 'RNSVGSvgView')!)).toBe(check)
  })

  it('the row is the checkbox — role checkbox, checked = selected — and the mark is hidden', () => {
    const onPress = jest.fn()
    render(<ListItem testID="r" title="Arachide" end="checkbox" selected onPress={onPress} />)
    const row = screen.getByRole('checkbox')
    expect(row.props.accessibilityState).toMatchObject({ checked: true })
    expect(screen.getByTestId('r-checkbox', { includeHiddenElements: true }).props.accessibilityElementsHidden).toBe(true)
    fireEvent.press(row)
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('a check row stays a radio: one choice, a check glyph', () => {
    render(<ListItem testID="r" title="Arachide" end="check" selected onPress={noop} />)
    expect(screen.queryByRole('checkbox')).toBeNull()
    expect(screen.getByRole('radio')).toBeTruthy()
  })
})

describe('SearchField action — inside the search (track A)', () => {
  it.each(MODES)('%s: a rule 24 high, then a 24 glyph in a 48 target at the box\'s end', (mode) => {
    const d = DRAWN[mode]
    const ref = glyph('scan-line', d.strong, 24, 2)
    inMode(mode, <SearchField testID="s" placeholder="Rechercher un producteur" action={{ icon: 'scan-line', label: 'Scanner une carte', onPress: noop }} />)
    expect(st('s-rule')).toMatchObject({ width: 1, height: 24, backgroundColor: d.rule })
    expect(st('s-action')).toMatchObject({ width: 48, height: 48 })
    expect(st('s-box')).toMatchObject({ height: 56, paddingRight: 3 })
    expect(drawing([...nodes(screen.toJSON() as Node)].filter((n) => n.type === 'RNSVGSvgView').at(-1)!)).toBe(ref)
  })

  it('named by its label, it says it was pressed; « Effacer » takes its place while there is text', () => {
    const onPress = jest.fn()
    const { rerender } = render(<SearchField testID="s" placeholder="p" value="" action={{ icon: 'scan-line', label: 'Scanner une carte', onPress }} />)
    fireEvent.press(screen.getByRole('button', { name: 'Scanner une carte' }))
    expect(onPress).toHaveBeenCalledTimes(1)
    rerender(<SearchField testID="s" placeholder="p" value="Ndiaye" action={{ icon: 'scan-line', label: 'Scanner une carte', onPress }} />)
    expect(screen.queryByTestId('s-action')).toBeNull()
    expect(screen.getByTestId('s-clear')).toBeTruthy()
  })
})
