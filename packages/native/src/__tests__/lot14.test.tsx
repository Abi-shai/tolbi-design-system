import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { Chip, ChipGroup, Icon, ThemeProvider } from '..'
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
const style = (id: string) => flat(screen.getByTestId(id).props.style)
const glyph = (color: string) =>
  JSON.stringify([...nodes(render(<Icon name="check" size={20} color={color} />).toJSON() as Node)].find((n) => n.type === 'RNSVGSvgView')!.children)
const glyphs = () => [...nodes(screen.toJSON() as Node | null)].filter((n) => n.type === 'RNSVGSvgView').map((n) => JSON.stringify(n.children))

/** The Figma mobile file's variables, Clair / Sombre, resolved (read 19 Dec.). */
const FIGMA = {
  light: { 'bg/selected': '#e6f0eb', 'bg/default': '#ffffff', 'border/default': '#d0d5dd', 'text/on-brand-subtle': '#044b28', 'text/default': '#344054' },
  dark: { 'bg/selected': '#142e22', 'bg/default': '#18201c', 'border/default': '#46584f', 'text/on-brand-subtle': '#8cbaa3', 'text/default': '#c0cec7' },
} as const
const MODES = ['light', 'dark'] as const
const PASSAGES = [
  { value: '1', label: 'Passage 1' },
  { value: '2', label: 'Passage 2' },
] as const

describe('Chip', () => {
  it.each(MODES)('%s — at rest, a field’s box: 48, curved 14, white and bordered, 12 a side (11 inside the border), the word labelLg in text/default', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <Chip testID="c" label="Passage 2" selected={false} onPress={() => {}} />)
    expect(style('c')).toMatchObject({
      height: 48, borderRadius: 14, backgroundColor: f['bg/default'], borderWidth: 1, borderColor: f['border/default'], paddingHorizontal: 11,
    })
    expect(screen.queryByTestId('c-check')).toBeNull()
    expect(flat(screen.getByText('Passage 2').props.style)).toMatchObject({ fontSize: 16, lineHeight: 24, fontFamily: 'Poppins_500Medium', color: f['text/default'] })
  })

  it.each(MODES)('%s — chosen, the kit’s active state: bg/selected, no border, 8 then a check of 20, 4, the word labelLgStrong, both in on-brand-subtle', (mode) => {
    const f = FIGMA[mode]
    const ref = glyph(f['text/on-brand-subtle'])
    inMode(mode, <Chip testID="c" label="Passage 1" selected onPress={() => {}} />)
    const s = style('c')
    expect(s).toMatchObject({ height: 48, borderRadius: 14, backgroundColor: f['bg/selected'], paddingLeft: 8, paddingRight: 12, gap: 4 })
    expect(s.borderWidth).toBeUndefined()
    expect(glyphs()).toEqual([ref])
    expect(flat(screen.getByText('Passage 1').props.style)).toMatchObject({ fontSize: 16, lineHeight: 24, fontFamily: 'Poppins_600SemiBold', color: f['text/on-brand-subtle'] })
  })
})

describe('ChipGroup', () => {
  it('a named radio group, chips 8 apart that wrap; the chosen one checked; touching another reports it, touching the chosen one nothing', () => {
    const onChange = jest.fn()
    render(<ChipGroup testID="g" options={PASSAGES} value="1" onChange={onChange} accessibilityLabel="Passage" />)
    expect(screen.getByTestId('g').props).toMatchObject({ accessibilityRole: 'radiogroup', accessibilityLabel: 'Passage' })
    expect(style('g')).toMatchObject({ flexDirection: 'row', flexWrap: 'wrap', gap: 8 })
    expect(screen.getByRole('radio', { name: 'Passage 1' }).props.accessibilityState).toMatchObject({ checked: true })
    expect(screen.getByRole('radio', { name: 'Passage 2' }).props.accessibilityState).toMatchObject({ checked: false })
    fireEvent.press(screen.getByRole('radio', { name: 'Passage 1' }))
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.press(screen.getByRole('radio', { name: 'Passage 2' }))
    expect(onChange).toHaveBeenCalledWith('2')
  })

  it('nothing chosen: every chip at rest', () => {
    render(<ChipGroup testID="g" options={PASSAGES} value={null} onChange={() => {}} />)
    for (const name of ['Passage 1', 'Passage 2']) expect(screen.getByRole('radio', { name }).props.accessibilityState).toMatchObject({ checked: false })
    expect(screen.queryByTestId('g-1-check')).toBeNull()
  })
})
