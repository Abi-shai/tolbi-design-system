import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { DropdownField, FormField, Icon, SearchField, TextArea, TextField, ThemeProvider, typography, type IconName } from '..'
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
const props = (id: string) => screen.getByTestId(id, { includeHiddenElements: true }).props
const drawing = (n: Node) => JSON.stringify(n.children)
const svgOf = (id: string) => drawing([...nodes(screen.toJSON() as Node | null)].find((n) => n.type === 'RNSVGSvgView' && n.props.testID === id)!)
/** The reference glyph — call it BEFORE rendering the component: `screen` is the last render. */
const glyph = (name: IconName, size: number, weight: 1.5 | 2, color: string) =>
  drawing([...nodes(render(<Icon name={name} size={size} weight={weight} color={color} />).toJSON() as Node)].find((n) => n.type === 'RNSVGSvgView')!)

/**
 * The Figma mobile file's variables, read in both modes (Clair / Sombre) on 18 Dec. — every
 * variable the four field sets bind. Asserted against THESE values, never against the tokens.
 */
const FIGMA = {
  light: {
    'bg/default': '#ffffff', 'bg/disabled': '#f2f4f7',
    'text/default': '#344054', 'text/subtle': '#475467', 'text/subtlest': '#667085', 'text/placeholder': '#667085',
    'text/disabled': '#667085', 'text/error': '#d92d20', 'text/brand': '#056033',
    'border/default': '#d0d5dd', 'border/brand-solid': '#056033', 'border/error-solid': '#d92d20', 'border/disabled': '#d0d5dd',
  },
  dark: {
    'bg/default': '#18201c', 'bg/disabled': '#36453d',
    'text/default': '#c0cec7', 'text/subtle': '#a0b1a8', 'text/subtlest': '#7f948a', 'text/placeholder': '#7f948a',
    'text/disabled': '#5c7066', 'text/error': '#f97066', 'text/brand': '#8cbaa3',
    'border/default': '#46584f', 'border/brand-solid': '#066938', 'border/error-solid': '#d92d20', 'border/disabled': '#46584f',
  },
} as const
const MODES = ['light', 'dark'] as const
const { lineHeight: _lh, ...bodyLgNoLine } = typography.bodyLg

describe('FormField', () => {
  it.each(MODES)('%s: label label-md-strong text-subtle, « (facultatif) » label-md text-subtlest, 4 apart, 6 above the box', (mode) => {
    inMode(mode, <FormField testID="f" label="Nom" optional hint="Une phrase d’aide."><TextField testID="t" /></FormField>)
    expect(style('f')).toMatchObject({ gap: 6 })
    expect(style('f-label')).toMatchObject({ ...typography.labelMdStrong, color: FIGMA[mode]['text/subtle'] })
    expect(style('f-optional')).toMatchObject({ ...typography.labelMd, color: FIGMA[mode]['text/subtlest'] })
    expect(screen.getByText('(facultatif)', { includeHiddenElements: true })).toBeTruthy()
    expect(style('f-hint')).toMatchObject({ ...typography.bodySm, color: FIGMA[mode]['text/subtle'] })
    expect(typography.labelMdStrong).toMatchObject({ fontFamily: 'Poppins_600SemiBold', fontSize: 14, lineHeight: 20 })
  })

  it.each(MODES)('%s: the error takes the hint’s place — circle-alert 16 and body-sm in text-error', (mode) => {
    const expected = glyph('circle-alert', 16, 1.5, FIGMA[mode]['text/error'])
    inMode(mode, <FormField testID="f" label="Nom" hint="Une phrase d’aide." error="Il faut une valeur pour continuer."><TextField testID="t" /></FormField>)
    expect(screen.queryByTestId('f-hint', { includeHiddenElements: true })).toBeNull()
    expect(flat(screen.getByText('Il faut une valeur pour continuer.').props.style)).toMatchObject({ ...typography.bodySm, color: FIGMA[mode]['text/error'] })
    expect(svgOf('f-glyph')).toBe(expected)
    expect(style('f-error')).toMatchObject({ flexDirection: 'row', gap: 6 })
  })

  it.each(MODES)('%s: disabled greys the label, its « (facultatif) » and the hint — and silences an error', (mode) => {
    inMode(mode, <FormField testID="f" label="Nom" optional hint="Aide" error="Erreur" disabled><TextField testID="t" /></FormField>)
    for (const id of ['f-label', 'f-optional']) expect(style(id).color).toBe(FIGMA[mode]['text/disabled'])
    expect(style('f-hint').color).toBe(FIGMA[mode]['text/disabled'])
    expect(screen.queryByText('Erreur')).toBeNull()
  })

  it('the label names the control and the hint — or the error — describes it; the label row is read once', () => {
    const { rerender } = render(<FormField label="Nom" hint="Votre nom de famille"><TextField testID="t" /></FormField>)
    expect(props('t')).toMatchObject({ accessibilityLabel: 'Nom', accessibilityHint: 'Votre nom de famille' })
    expect(screen.queryByText('Nom')).toBeNull()
    rerender(<FormField label="Nom" hint="Votre nom de famille" error="Il faut une valeur."><TextField testID="t" /></FormField>)
    expect(props('t').accessibilityHint).toBe('Il faut une valeur.')
  })
})

describe('TextField', () => {
  it.each(MODES)('%s: a 56 box, radius 14, 1px border-default on bg-default; the text body-lg text-default', (mode) => {
    inMode(mode, <TextField testID="t" placeholder="Ex. Awa" />)
    expect(style('t-box')).toMatchObject({ height: 56, borderRadius: 14, borderWidth: 1, borderColor: FIGMA[mode]['border/default'], backgroundColor: FIGMA[mode]['bg/default'], paddingHorizontal: 15, gap: 10 })
    expect(style('t')).toMatchObject({ ...bodyLgNoLine, height: 24, color: FIGMA[mode]['text/default'] })
    expect(props('t').placeholderTextColor).toBe(FIGMA[mode]['text/placeholder'])
    expect(typography.bodyLg).toMatchObject({ fontFamily: 'Poppins_400Regular', fontSize: 17, lineHeight: 24 })
  })

  it.each(MODES)('%s: focus is a 2px brand contour; the text stays put (16 from the outer edge)', (mode) => {
    inMode(mode, <TextField testID="t" />)
    fireEvent(screen.getByTestId('t'), 'focus')
    expect(style('t-box')).toMatchObject({ borderWidth: 2, borderColor: FIGMA[mode]['border/brand-solid'], paddingHorizontal: 14 })
    fireEvent(screen.getByTestId('t'), 'blur')
    expect(style('t-box')).toMatchObject({ borderWidth: 1, borderColor: FIGMA[mode]['border/default'] })
  })

  it.each(MODES)('%s: inside a field with an error, a 2px error contour — red even while focused', (mode) => {
    inMode(mode, <FormField error="Erreur"><TextField testID="t" /></FormField>)
    fireEvent(screen.getByTestId('t'), 'focus')
    expect(style('t-box')).toMatchObject({ borderWidth: 2, borderColor: FIGMA[mode]['border/error-solid'] })
  })

  it.each(MODES)('%s: disabled is bg-disabled, border-disabled, text and placeholder text-disabled', (mode) => {
    inMode(mode, <FormField disabled><TextField testID="t" icon="map-pin" unit="ha" /></FormField>)
    expect(style('t-box')).toMatchObject({ borderWidth: 1, borderColor: FIGMA[mode]['border/disabled'], backgroundColor: FIGMA[mode]['bg/disabled'] })
    expect(style('t').color).toBe(FIGMA[mode]['text/disabled'])
    expect(props('t')).toMatchObject({ placeholderTextColor: FIGMA[mode]['text/disabled'], editable: false })
    expect(style('t-unit').color).toBe(FIGMA[mode]['text/disabled'])
  })

  it.each(MODES)('%s: a glyph at the start (20, stroke 2, text-subtle) and a unit in body-lg text-subtle', (mode) => {
    const expected = glyph('map-pin', 20, 2, FIGMA[mode]['text/subtle'])
    inMode(mode, <TextField testID="t" icon="map-pin" unit="ha" />)
    expect(svgOf('t-icon')).toBe(expected)
    expect(style('t-unit')).toMatchObject({ ...typography.bodyLg, color: FIGMA[mode]['text/subtle'] })
  })

  it.each(MODES)('%s: read-only shows a lock (20, stroke 1.5, text-subtlest), keeps its contour when focused', (mode) => {
    const expected = glyph('lock', 20, 1.5, FIGMA[mode]['text/subtlest'])
    inMode(mode, <TextField testID="t" readOnly value="Awa" action={{ icon: 'eye', label: 'Afficher', onPress: () => {} }} />)
    expect(svgOf('t-lock')).toBe(expected)
    expect(screen.queryByTestId('t-action')).toBeNull()
    expect(props('t').editable).toBe(false)
    // A read-only value can still take the focus (to select, to copy): RNTL refuses `focus` on a
    // non-editable input, so the handler is called as the platform would.
    act(() => (props('t').onFocus as (e: unknown) => void)({}))
    expect(style('t-box')).toMatchObject({ borderWidth: 1, borderColor: FIGMA[mode]['border/default'] })
  })

  it('an action at the end is a named button', () => {
    const onPress = jest.fn()
    render(<TextField testID="t" secureTextEntry action={{ icon: 'eye', label: 'Afficher le mot de passe', onPress }} />)
    fireEvent.press(screen.getByRole('button', { name: 'Afficher le mot de passe' }))
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})

describe('DropdownField', () => {
  it.each(MODES)('%s: the text field’s box, 12 between its parts; « Choisir… » in text-placeholder; a chevron, stroke 1.5, text-subtle', (mode) => {
    const expected = glyph('chevron-down', 20, 1.5, FIGMA[mode]['text/subtle'])
    inMode(mode, <DropdownField testID="d" />)
    expect(style('d')).toMatchObject({ height: 56, borderRadius: 14, borderWidth: 1, borderColor: FIGMA[mode]['border/default'], backgroundColor: FIGMA[mode]['bg/default'], gap: 12, paddingHorizontal: 15 })
    expect(style('d-text')).toMatchObject({ ...typography.bodyLg, color: FIGMA[mode]['text/placeholder'] })
    expect(screen.getByText('Choisir…')).toBeTruthy()
    expect(svgOf('d-glyph')).toBe(expected)
  })

  it.each(MODES)('%s: a value reads in text-default', (mode) => {
    inMode(mode, <DropdownField testID="d" value="Arachide" />)
    expect(style('d-text').color).toBe(FIGMA[mode]['text/default'])
  })

  it.each(MODES)('%s: open is the brand contour and the chevron turned up, in text-brand', (mode) => {
    const expected = glyph('chevron-down', 20, 1.5, FIGMA[mode]['text/brand'])
    inMode(mode, <DropdownField testID="d" open />)
    expect(style('d')).toMatchObject({ borderWidth: 2, borderColor: FIGMA[mode]['border/brand-solid'] })
    expect(style('d-end').transform).toEqual([{ rotate: '180deg' }])
    expect(svgOf('d-glyph')).toBe(expected)
    expect(props('d').accessibilityState).toMatchObject({ expanded: true })
  })

  it.each(MODES)('%s: a date opens a calendar — its glyph does not turn', (mode) => {
    const expected = glyph('calendar', 20, 2, FIGMA[mode]['text/brand'])
    inMode(mode, <DropdownField testID="d" kind="date" open />)
    expect(svgOf('d-glyph')).toBe(expected)
    expect(props('d-end').style).toBeUndefined()
  })

  it.each(MODES)('%s: disabled greys the box, the text and the chevron, and ignores the touch', (mode) => {
    const expected = glyph('chevron-down', 20, 1.5, FIGMA[mode]['text/disabled'])
    const onPress = jest.fn()
    inMode(mode, <DropdownField testID="d" disabled onPress={onPress} />)
    expect(style('d')).toMatchObject({ borderColor: FIGMA[mode]['border/disabled'], backgroundColor: FIGMA[mode]['bg/disabled'] })
    expect(style('d-text').color).toBe(FIGMA[mode]['text/disabled'])
    expect(svgOf('d-glyph')).toBe(expected)
    fireEvent.press(screen.getByTestId('d'))
    expect(onPress).not.toHaveBeenCalled()
  })

  it.each(MODES)('%s: in a field with an error, the red contour', (mode) => {
    inMode(mode, <FormField label="Culture" error="Choisissez une valeur pour continuer."><DropdownField testID="d" /></FormField>)
    expect(style('d')).toMatchObject({ borderWidth: 2, borderColor: FIGMA[mode]['border/error-solid'] })
  })

  it('a glyph or a flag at the start; the field is a combobox named by its label, its value read', () => {
    render(<FormField label="Pays"><DropdownField testID="d" flag="SN" value="Sénégal" /></FormField>)
    expect(screen.getByTestId('d-flag', { includeHiddenElements: true })).toBeTruthy()
    expect(screen.getByRole('combobox', { name: 'Pays' }).props.accessibilityValue).toEqual({ text: 'Sénégal' })
    render(<DropdownField testID="e" icon="sprout" />)
    expect(screen.getByTestId('e-icon', { includeHiddenElements: true })).toBeTruthy()
  })
})

describe('SearchField', () => {
  it.each(MODES)('%s: a 56 box (the fields’ height, not Figma’s 48), 16 / 12 inside, a 20 magnifier in text-subtle, no label — the placeholder names it', (mode) => {
    const expected = glyph('search', 20, 2, FIGMA[mode]['text/subtle'])
    inMode(mode, <SearchField testID="s" placeholder="Rechercher un producteur" />)
    expect(style('s-box')).toMatchObject({ height: 56, borderRadius: 14, borderWidth: 1, borderColor: FIGMA[mode]['border/default'], paddingLeft: 15, paddingRight: 11, gap: 10 })
    expect(svgOf('s-icon')).toBe(expected)
    expect(props('s')).toMatchObject({ accessibilityLabel: 'Rechercher un producteur', placeholderTextColor: FIGMA[mode]['text/placeholder'] })
    expect(screen.queryByTestId('s-clear')).toBeNull()
  })

  it.each(MODES)('%s: focus is the brand contour, the insides kept', (mode) => {
    inMode(mode, <SearchField testID="s" />)
    fireEvent(screen.getByTestId('s'), 'focus')
    expect(style('s-box')).toMatchObject({ borderWidth: 2, borderColor: FIGMA[mode]['border/brand-solid'], paddingLeft: 14, paddingRight: 10 })
  })

  it.each(MODES)('%s: with text, « Effacer » — circle-x 20 in text-subtlest, a 32 target — empties it', (mode) => {
    const expected = glyph('circle-x', 20, 2, FIGMA[mode]['text/subtlest'])
    const onChangeText = jest.fn()
    const onClear = jest.fn()
    inMode(mode, <SearchField testID="s" value="Awa" onChangeText={onChangeText} onClear={onClear} />)
    expect(style('s-clear')).toMatchObject({ width: 32, height: 32 })
    expect(svgOf('s-clear-glyph')).toBe(expected)
    fireEvent.press(screen.getByRole('button', { name: 'Effacer' }))
    expect(onChangeText).toHaveBeenCalledWith('')
    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it('uncontrolled, the clear button appears with the first letter and leaves with the last', () => {
    render(<SearchField testID="s" />)
    expect(screen.queryByTestId('s-clear')).toBeNull()
    fireEvent.changeText(screen.getByTestId('s'), 'A')
    expect(screen.getByTestId('s-clear')).toBeTruthy()
    fireEvent.press(screen.getByTestId('s-clear'))
    expect(screen.queryByTestId('s-clear')).toBeNull()
  })
})

describe('TextArea', () => {
  it.each(MODES)('%s: the box at least 120 high, 16 all round, the text body-lg with its line height', (mode) => {
    inMode(mode, <TextArea testID="a" />)
    expect(style('a-box')).toMatchObject({ minHeight: 120, padding: 15, borderRadius: 14, borderWidth: 1, borderColor: FIGMA[mode]['border/default'] })
    expect(style('a')).toMatchObject({ ...typography.bodyLg, color: FIGMA[mode]['text/default'] })
    expect(props('a')).toMatchObject({ multiline: true, textAlignVertical: 'top' })
  })

  it.each(MODES)('%s: with a limit, the field writes the count at the foot’s end in body-sm text-subtle', (mode) => {
    inMode(mode, <FormField testID="f" label="Observation" hint="Une phrase d’aide."><TextArea testID="a" maxLength={500} /></FormField>)
    expect(screen.getByText('0 / 500')).toBeTruthy()
    expect(style('f-counter')).toMatchObject({ ...typography.bodySm, color: FIGMA[mode]['text/subtle'] })
    fireEvent.changeText(screen.getByTestId('a'), 'Feuilles jaunies')
    expect(screen.getByText('16 / 500')).toBeTruthy()
  })

  it.each(MODES)('%s: the count turns red with the error, grey when disabled', (mode) => {
    const { rerender } = inMode(mode, <FormField testID="f" error="Décrivez ce que vous avez vu pour continuer."><TextArea testID="a" maxLength={500} /></FormField>)
    expect(style('f-counter').color).toBe(FIGMA[mode]['text/error'])
    expect(style('a-box')).toMatchObject({ borderWidth: 2, borderColor: FIGMA[mode]['border/error-solid'] })
    rerender(<ThemeProvider mode={mode}><FormField testID="f" disabled><TextArea testID="a" maxLength={500} /></FormField></ThemeProvider>)
    expect(style('f-counter').color).toBe(FIGMA[mode]['text/disabled'])
    expect(style('a-box').backgroundColor).toBe(FIGMA[mode]['bg/disabled'])
  })

  it('no limit, no count; alone, the area writes its own count', () => {
    render(<FormField testID="f" label="Note"><TextArea testID="a" /></FormField>)
    expect(screen.queryByTestId('f-counter')).toBeNull()
    render(<TextArea testID="b" maxLength={200} value="abc" />)
    expect(screen.getByText('3 / 200')).toBeTruthy()
  })
})
