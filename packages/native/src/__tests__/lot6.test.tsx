import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { AccountCard, Avatar, Flag, Icon, ListGroup, ListItem, ThemeProvider, typography, type IconName } from '..'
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

/** The Figma mobile file's variables, Clair / Sombre (read 19 Dec.) — what the two sets bind. */
const FIGMA = {
  light: {
    'bg/default': '#ffffff', 'bg/selected': '#e6f0eb',
    'text/strong': '#101828', 'text/default': '#344054', 'text/subtle': '#475467', 'text/brand': '#056033', 'text/on-brand-subtle': '#044b28',
  },
  dark: {
    'bg/default': '#18201c', 'bg/selected': '#142e22',
    'text/strong': '#d9e2de', 'text/default': '#c0cec7', 'text/subtle': '#a0b1a8', 'text/brand': '#8cbaa3', 'text/on-brand-subtle': '#8cbaa3',
  },
} as const
const MODES = ['light', 'dark'] as const

describe('ListItem', () => {
  it.each(MODES)('a row: 56 at least, 12 / 16 inside, 12 between, corners of 6, white (%s)', (mode) => {
    inMode(mode, <ListItem testID="r" title="Sénégal" description="Afrique de l’Ouest" detail="+221" />)
    expect(style('r')).toMatchObject({
      flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56,
      paddingVertical: 12, paddingHorizontal: 16, borderRadius: 6, backgroundColor: FIGMA[mode]['bg/default'],
    })
    expect(style('r-title')).toMatchObject({ ...typography.labelLg, color: FIGMA[mode]['text/strong'] })
    expect(style('r-description')).toMatchObject({ ...typography.bodySm, color: FIGMA[mode]['text/subtle'] })
    expect(screen.getByTestId('r-description').props).toMatchObject({ numberOfLines: 2, ellipsizeMode: 'tail' })
    expect(style('r-detail')).toMatchObject({ ...typography.bodyMd, color: FIGMA[mode]['text/subtle'] })
  })

  it.each(MODES)('chosen: bg/selected, every word on-brand-subtle, the title semibold (%s)', (mode) => {
    inMode(mode, <ListItem testID="r" title="Sénégal" description="Afrique de l’Ouest" detail="+221" end="radio" selected />)
    expect(style('r')).toMatchObject({ backgroundColor: FIGMA[mode]['bg/selected'] })
    expect(style('r-title')).toMatchObject({ ...typography.labelLgStrong, color: FIGMA[mode]['text/on-brand-subtle'] })
    expect(style('r-description')).toMatchObject({ color: FIGMA[mode]['text/on-brand-subtle'] })
    expect(style('r-detail')).toMatchObject({ color: FIGMA[mode]['text/on-brand-subtle'] })
  })

  it('no description, no detail: the title alone', () => {
    render(<ListItem testID="r" title="Sénégal" />)
    expect(screen.queryByTestId('r-description')).toBeNull()
    expect(screen.queryByTestId('r-detail')).toBeNull()
  })

  it('radio: the whole row is a radio, checked when chosen, and the mark follows', () => {
    const onPress = jest.fn()
    render(<ListItem testID="r" title="Agent terrain" end="radio" selected onPress={onPress} />)
    expect(screen.getByTestId('r').props).toMatchObject({ accessibilityRole: 'radio', accessibilityState: { checked: true } })
    expect(style('r-radio-ring')).toMatchObject({ width: 20, height: 20 })
    expect(screen.queryByTestId('r-radio-dot', { includeHiddenElements: true })).toBeTruthy()
    fireEvent.press(screen.getByTestId('r'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it("the radio's halo is the row's touch", () => {
    render(<ListItem testID="r" title="Agent terrain" end="radio" onPress={() => {}} />)
    expect(screen.queryByTestId('r-radio-halo', { includeHiddenElements: true })).toBeNull()
    // Pressable's own state is not reachable from a test event; its children function is the contract.
    let pressable = screen.getByRole('radio').parent
    while (pressable && typeof pressable.props.children !== 'function') pressable = pressable.parent
    const content = pressable?.props.children as (s: { pressed: boolean }) => ReactElement
    render(<ThemeProvider mode="light">{content({ pressed: true })}</ThemeProvider>)
    expect(screen.queryByTestId('r-radio-halo', { includeHiddenElements: true })).toBeTruthy()
  })

  it.each(MODES)('check: a 20 place kept empty, then the check in text/strong — even chosen (%s)', (mode) => {
    const check = glyph('check', 20, 2, FIGMA[mode]['text/strong'])
    inMode(mode, <ListItem testID="r" title="Français" end="check" />)
    expect(style('r-end')).toMatchObject({ width: 20, height: 20 })
    expect(svgs()).toHaveLength(0)
    expect(screen.getByTestId('r').props).toMatchObject({ accessibilityRole: 'radio', accessibilityState: { checked: false } })
    inMode(mode, <ListItem testID="r" title="Français" end="check" selected />)
    expect(svgs().map(drawing)).toEqual([check])
  })

  it.each(MODES)('chevron: a button, the chevron 20 at 1.5 in text/strong (%s)', (mode) => {
    const chevron = glyph('chevron-right', 20, 1.5, FIGMA[mode]['text/strong'])
    inMode(mode, <ListItem testID="r" title="Langue" end="chevron" selected />)
    expect(screen.getByTestId('r').props.accessibilityRole).toBe('button')
    expect(svgs().map(drawing)).toEqual([chevron])
  })

  it('no end and no onPress: read, not touched', () => {
    render(<ListItem testID="r" title="Version" detail="2.4.0" />)
    expect(screen.getByTestId('r').props.accessibilityRole).toBeUndefined()
    expect(screen.getByTestId('r').props.onClick).toBeUndefined()
  })

  it.each(MODES)("a setting's glyph: 24 at 2 in text/strong, at the head (%s)", (mode) => {
    const settings = glyph('settings', 24, 2, FIGMA[mode]['text/strong'])
    inMode(mode, <ListItem testID="r" title="Réglages" icon="settings" />)
    expect(svgs().map(drawing)).toEqual([settings])
  })

  it('leading outweighs icon: the object listed, at its true size', () => {
    render(<ListItem testID="r" title="Sénégal" icon="settings" leading={<Flag code="SN" testID="flag" />} />)
    expect(screen.queryByTestId('r-icon', { includeHiddenElements: true })).toBeNull()
    expect(style('flag')).toMatchObject({ width: 24, height: 18 })
  })

  it.each(MODES)('an Avatar takes its ring of white by itself on a chosen row — never on a white one (%s)', (mode) => {
    inMode(mode, <ListItem title="Coopérative de Thiès" end="radio" selected leading={<Avatar testID="a" initials="T" shape="square" hue="blue" size={48} />} />)
    expect(style('a')).toMatchObject({ borderWidth: 2, borderColor: FIGMA[mode]['bg/default'] })
    inMode(mode, <ListItem title="Coopérative de Thiès" end="radio" leading={<Avatar testID="a" initials="T" shape="square" hue="blue" size={48} />} />)
    expect(style('a')).toMatchObject({ borderWidth: 1 })
    expect(style('a').borderColor).not.toBe(FIGMA[mode]['bg/default'])
  })

  it('an explicit ring wins over the ground', () => {
    render(<ListItem title="Awa Ndiaye" selected leading={<Avatar testID="a" initials="AN" hue="pink" ring={false} />} />)
    expect(style('a')).toMatchObject({ borderWidth: 1 })
  })
})

describe('ListGroup', () => {
  it('3 between the rows, outer corners of 20, the rows clipped to them', () => {
    render(
      <ListGroup testID="g">
        <ListItem title="Un" />
        <ListItem title="Deux" />
      </ListGroup>,
    )
    expect(style('g')).toMatchObject({ gap: 3, borderRadius: 20, overflow: 'hidden' })
    expect(style('g').backgroundColor).toBeUndefined()
  })
})

describe('AccountCard', () => {
  const card = (extra: Partial<Parameters<typeof AccountCard>[0]> = {}) => (
    <AccountCard testID="c" name="Awa Ndiaye" phone="+221 77 ••• •• 56" initials="AN" {...extra} />
  )

  it.each(MODES)('a white block: 14 / 16 inside, 12 between, corners of 20 (%s)', (mode) => {
    inMode(mode, card())
    expect(style('c')).toMatchObject({
      flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16,
      borderRadius: 20, backgroundColor: FIGMA[mode]['bg/default'],
    })
    expect(style('c-avatar')).toMatchObject({ width: 40, height: 40 })
    expect(style('c-name')).toMatchObject({ ...typography.labelLgStrong, color: FIGMA[mode]['text/default'] })
    expect(style('c-phone')).toMatchObject({ ...typography.bodySm, color: FIGMA[mode]['text/subtle'] })
    expect(screen.queryByTestId('c-role')).toBeNull()
    expect(style('c-action-label')).toMatchObject({ ...typography.labelMdStrong, color: FIGMA[mode]['text/brand'] })
    expect(screen.getByText('Changer')).toBeTruthy()
  })

  it.each(MODES)('the role, when known, under the number (%s)', (mode) => {
    inMode(mode, card({ role: 'Agent terrain · Coopérative de Thiès' }))
    expect(style('c-role')).toMatchObject({ ...typography.bodySm, color: FIGMA[mode]['text/subtle'] })
  })

  it('the action is a button whose target reaches 48', () => {
    const onAction = jest.fn()
    render(card({ onAction, actionLabel: 'Changer de compte' }))
    const action = screen.getByTestId('c-action')
    expect(action.props.accessibilityRole).toBe('button')
    expect(action.props.hitSlop).toMatchObject({ top: 14, bottom: 14 })
    expect(screen.getByText('Changer de compte')).toBeTruthy()
    fireEvent.press(action)
    expect(onAction).toHaveBeenCalledTimes(1)
  })

  it('disabled: the action fades to 40 % and answers nothing; the card stays', () => {
    const onAction = jest.fn()
    render(card({ onAction, disabled: true }))
    expect(style('c-action')).toMatchObject({ opacity: 0.4 })
    expect(screen.getByTestId('c-action').props.accessibilityState).toMatchObject({ disabled: true })
    fireEvent.press(screen.getByTestId('c-action'))
    expect(onAction).not.toHaveBeenCalled()
    expect(style('c-name').opacity).toBeUndefined()
  })
})
