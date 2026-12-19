import type { ReactElement } from 'react'
import { AccessibilityInfo, Animated, StyleSheet } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { FormField, Icon, Keypad, PhoneField, ThemeProvider, VerificationCode, groupDigits, typography, type IconName } from '..'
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
const textOf = (id: string) => {
  const n = screen.getByTestId(id, { includeHiddenElements: true })
  return flat(n.props.style)
}

/** The Figma mobile file's variables, Clair / Sombre (read 18 Dec.) — what the three sets bind. */
const FIGMA = {
  light: {
    'bg/default': '#ffffff', 'bg/disabled': '#f2f4f7',
    'text/default': '#344054', 'text/subtle': '#475467', 'text/placeholder': '#667085',
    'text/disabled': '#667085', 'text/error': '#d92d20', 'text/brand': '#056033',
    'border/default': '#d0d5dd', 'border/brand-solid': '#056033', 'border/error-solid': '#d92d20', 'border/disabled': '#d0d5dd',
  },
  dark: {
    'bg/default': '#18201c', 'bg/disabled': '#36453d',
    'text/default': '#c0cec7', 'text/subtle': '#a0b1a8', 'text/placeholder': '#7f948a',
    'text/disabled': '#5c7066', 'text/error': '#f97066', 'text/brand': '#8cbaa3',
    'border/default': '#46584f', 'border/brand-solid': '#066938', 'border/error-solid': '#d92d20', 'border/disabled': '#46584f',
  },
} as const
const MODES = ['light', 'dark'] as const

describe('Keypad', () => {
  it('twelve places, 8 apart: 1–9 by rows, then the empty place, 0, « Effacer »', () => {
    render(<Keypad testID="k" />)
    expect(style('k')).toMatchObject({ gap: 8 })
    const rows = screen.getByTestId('k').children as { props: { style: unknown } }[]
    expect(rows).toHaveLength(4)
    for (const row of rows) expect(flat(row.props.style)).toMatchObject({ flexDirection: 'row', gap: 8 })
    const keys = screen.getAllByRole('button')
    expect(keys.map((k) => k.props.accessibilityLabel)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Effacer'])
    for (const id of ['k-1', 'k-0', 'k-delete']) expect(style(id)).toMatchObject({ width: 104, height: 52 })
  })

  it('says which key was pressed; it holds no value', () => {
    const onDigit = jest.fn()
    const onDelete = jest.fn()
    render(<Keypad testID="k" onDigit={onDigit} onDelete={onDelete} />)
    fireEvent.press(screen.getByTestId('k-7'))
    fireEvent.press(screen.getByTestId('k-0'))
    fireEvent.press(screen.getByTestId('k-delete'))
    expect(onDigit.mock.calls).toEqual([['7'], ['0']])
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('during a check the whole pad dims to 40 % and no key answers', () => {
    const onDigit = jest.fn()
    render(<Keypad testID="k" disabled onDigit={onDigit} />)
    expect(style('k').opacity).toBe(0.4)
    fireEvent.press(screen.getByTestId('k-5'))
    expect(onDigit).not.toHaveBeenCalled()
    expect(props('k-5').accessibilityState).toMatchObject({ disabled: true })
    render(<Keypad testID="k2" />)
    expect(style('k2').opacity).toBe(1)
  })
})

describe('VerificationCode', () => {
  it.each(MODES)('%s: six cells 48 × 56, 8 apart; the one after the last digit is active while focused', (mode) => {
    inMode(mode, <VerificationCode testID="v" value="482" />)
    expect(style('v-cells')).toMatchObject({ flexDirection: 'row', gap: 8 })
    for (let i = 0; i < 6; i++) expect(style(`v-cell-${i}`)).toMatchObject({ width: 48, height: 56 })
    expect(style('v-cell-3')).toMatchObject({ borderWidth: 1, borderColor: FIGMA[mode]['border/default'] })
    fireEvent(screen.getByTestId('v-input'), 'focus')
    expect(style('v-cell-3')).toMatchObject({ borderWidth: 2, borderColor: FIGMA[mode]['border/brand-solid'] })
    expect(screen.getByTestId('v-cell-3-cursor', { includeHiddenElements: true })).toBeTruthy()
    for (const i of [2, 4]) expect(style(`v-cell-${i}`)).toMatchObject({ borderWidth: 1 })
    expect(screen.getByText('4', { includeHiddenElements: true })).toBeTruthy()
  })

  it('one hidden input carries the keyboard and the SMS autofill, named for the reader', () => {
    render(<VerificationCode testID="v" value="" />)
    expect(props('v-input')).toMatchObject({
      keyboardType: 'number-pad',
      textContentType: 'oneTimeCode',
      autoComplete: 'sms-otp',
      maxLength: 6,
      accessibilityLabel: 'Code reçu par SMS',
    })
    expect(style('v-input')).toMatchObject({ position: 'absolute', opacity: 0 })
    expect(props('v-cell-0').accessibilityElementsHidden).toBe(true)
  })

  it('digits only, never past the length; the sixth checks at once — no button', () => {
    const onChangeText = jest.fn()
    const onComplete = jest.fn()
    const { rerender } = render(<VerificationCode testID="v" value="48291" onChangeText={onChangeText} onComplete={onComplete} />)
    fireEvent.changeText(screen.getByTestId('v-input'), '48291')
    expect(onChangeText).not.toHaveBeenCalled()
    fireEvent.changeText(screen.getByTestId('v-input'), '4829a')
    expect(onComplete).not.toHaveBeenCalled()
    fireEvent.changeText(screen.getByTestId('v-input'), '482 913 7')
    expect(onChangeText).toHaveBeenLastCalledWith('482913')
    expect(onComplete).toHaveBeenCalledWith('482913')
    rerender(<VerificationCode testID="v" value="" onChangeText={onChangeText} onComplete={onComplete} />)
    fireEvent.changeText(screen.getByTestId('v-input'), '4')
    expect(onChangeText).toHaveBeenLastCalledWith('4')
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it.each(MODES)('%s: a refusal turns the cells red and says what to do — circle-alert 16 + body-sm text-error, 8 under', (mode) => {
    const expected = glyph('circle-alert', 16, 1.5, FIGMA[mode]['text/error'])
    inMode(mode, <VerificationCode testID="v" value="" error="Code incorrect. Vérifiez le SMS et réessayez." />)
    for (let i = 0; i < 6; i++) expect(style(`v-cell-${i}`)).toMatchObject({ borderWidth: 2, borderColor: FIGMA[mode]['border/error-solid'] })
    expect(style('v')).toMatchObject({ gap: 8 })
    expect(svgOf('v-error-glyph')).toBe(expected)
    expect(flat(screen.getByText('Code incorrect. Vérifiez le SMS et réessayez.').props.style)).toMatchObject({ ...typography.bodySm, color: FIGMA[mode]['text/error'] })
    expect(props('v-error')).toMatchObject({ accessibilityRole: 'alert' })
    expect(props('v-input').accessibilityHint).toBe('Code incorrect. Vérifiez le SMS et réessayez.')
    fireEvent(screen.getByTestId('v-input'), 'focus')
    expect(screen.queryByTestId('v-cell-0-cursor', { includeHiddenElements: true })).toBeNull()
  })

  describe('the shake', () => {
    afterEach(() => jest.restoreAllMocks())

    it('once on a refusal: six legs, each smaller, over motion.process (300ms), back to 0', async () => {
      const timing = jest.spyOn(Animated, 'timing')
      const { rerender } = render(<VerificationCode value="" />)
      await act(async () => {})
      expect(timing).not.toHaveBeenCalled()
      rerender(<VerificationCode value="" error="Code incorrect." />)
      await act(async () => {})
      const legs = timing.mock.calls.map(([, c]) => c as { toValue: number; duration: number })
      expect(legs.map((l) => l.toValue)).toEqual([-8, 8, -6, 6, -3, 0])
      expect(legs.reduce((s, l) => s + l.duration, 0)).toBe(300)
      for (let i = 2; i < legs.length; i++) expect(Math.abs(legs[i].toValue)).toBeLessThanOrEqual(Math.abs(legs[i - 2].toValue))
    })

    it('nothing shakes under reduced motion', async () => {
      jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
      const timing = jest.spyOn(Animated, 'timing')
      const { rerender } = render(<VerificationCode value="" />)
      await act(async () => {})
      rerender(<VerificationCode value="" error="Code incorrect." />)
      await act(async () => {})
      expect(timing.mock.calls.filter(([, c]) => (c as { toValue: number }).toValue === -8)).toHaveLength(0)
    })
  })

  describe('while the code is checked', () => {
    beforeEach(() => jest.useFakeTimers())
    afterEach(() => jest.useRealTimers())

    it.each(MODES)('%s: the cells are the system’s disabled, digits readable in text-subtle; no active cell', (mode) => {
      inMode(mode, <VerificationCode testID="v" value="482913" verifying />)
      fireEvent(screen.getByTestId('v-input'), 'focus')
      for (let i = 0; i < 6; i++)
        expect(style(`v-cell-${i}`)).toMatchObject({ borderWidth: 1, borderColor: FIGMA[mode]['border/disabled'], backgroundColor: FIGMA[mode]['bg/disabled'] })
      expect(flat(screen.getByText('9', { includeHiddenElements: true }).props.style).color).toBe(FIGMA[mode]['text/subtle'])
      expect(props('v-input').accessibilityState).toMatchObject({ busy: true })
    })

    it('a typed digit is ignored; erasing passes — the screen cancels; it never completes', () => {
      const onChangeText = jest.fn()
      const onComplete = jest.fn()
      render(<VerificationCode testID="v" value="482913" verifying onChangeText={onChangeText} onComplete={onComplete} />)
      fireEvent.changeText(screen.getByTestId('v-input'), '4829135')
      fireEvent.changeText(screen.getByTestId('v-input'), '482914')
      expect(onChangeText).not.toHaveBeenCalled()
      fireEvent.changeText(screen.getByTestId('v-input'), '48291')
      expect(onChangeText).toHaveBeenCalledWith('48291')
      expect(onComplete).not.toHaveBeenCalled()
    })

    it.each(MODES)('%s: a status line 16 under the cells, 40 high, centred: a 16 spinner and body-sm text-subtle', (mode) => {
      const spinner = glyph('loader-circle', 16, 2, FIGMA[mode]['text/subtle'])
      inMode(mode, <VerificationCode testID="v" value="482913" verifying />)
      expect(style('v')).toMatchObject({ gap: 16 })
      expect(style('v-status')).toMatchObject({ height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 })
      expect(textOf('v-status-text')).toMatchObject({ ...typography.bodySm, color: FIGMA[mode]['text/subtle'] })
      expect(screen.getByText('Vérification du code…')).toBeTruthy()
      const svgs = [...nodes(screen.toJSON() as Node | null)].filter((n) => n.type === 'RNSVGSvgView')
      expect(svgs.some((n) => drawing(n) === spinner)).toBe(true)
    })

    it.each(MODES)('%s: 5 s — the network is slow; 15 s — still going, and « Réessayer » in label-md-strong text-brand', (mode) => {
      const onRetry = jest.fn()
      inMode(mode, <VerificationCode testID="v" value="482913" verifying onRetry={onRetry} />)
      act(() => jest.advanceTimersByTime(4999))
      expect(screen.getByText('Vérification du code…')).toBeTruthy()
      // The words hand over in sequence (ADR-0265): the old ones leave over `quick` (100, and a frame or two of the clock), then the new arrive.
      act(() => jest.advanceTimersByTime(1))
      expect(screen.getByText('Vérification du code…')).toBeTruthy()
      act(() => jest.advanceTimersByTime(200))
      expect(screen.getByText('Vérification… le réseau est lent')).toBeTruthy()
      expect(screen.queryByTestId('v-retry')).toBeNull()
      act(() => jest.advanceTimersByTime(10000))
      act(() => jest.advanceTimersByTime(200))
      expect(screen.getByText('Toujours en cours…')).toBeTruthy()
      expect(flat(screen.getByText('Réessayer').props.style)).toMatchObject({ ...typography.labelMdStrong, color: FIGMA[mode]['text/brand'] })
      fireEvent.press(screen.getByTestId('v-retry'))
      expect(onRetry).toHaveBeenCalled()
    })

    it('a check outweighs a refusal still on screen: disabled cells, no red, no sentence', () => {
      render(<VerificationCode testID="v" value="482913" verifying error="Code incorrect." />)
      expect(style('v-cell-0')).toMatchObject({ borderWidth: 1, borderColor: FIGMA.light['border/disabled'] })
      expect(screen.queryByText('Code incorrect.')).toBeNull()
      expect(props('v-input').accessibilityHint).toBeUndefined()
    })

    it('no « Réessayer » without onRetry; a new check counts again from zero', () => {
      const { rerender } = render(<VerificationCode testID="v" value="482913" verifying />)
      act(() => jest.advanceTimersByTime(15000))
      // The words hand over once the step has rendered: out over `quick`, then in (ADR-0265).
      act(() => jest.advanceTimersByTime(200))
      expect(screen.getByText('Toujours en cours…')).toBeTruthy()
      expect(screen.queryByTestId('v-retry')).toBeNull()
      rerender(<VerificationCode testID="v" value="482913" />)
      expect(screen.queryByTestId('v-status')).toBeNull()
      rerender(<VerificationCode testID="v" value="482913" verifying />)
      expect(screen.getByText('Vérification du code…')).toBeTruthy()
    })
  })
})

describe('PhoneField', () => {
  const SN = { code: 'SN', dialCode: '+221', name: 'Sénégal' }

  it('groups as Figma draws a Senegalese mobile: 2 3 2 2', () => {
    expect(groupDigits('772061056', [2, 3, 2, 2])).toBe('77 206 10 56')
    expect(groupDigits('77206', [2, 3, 2, 2])).toBe('77 206')
    expect(groupDigits('772', [2, 3, 2, 2])).toBe('77 2')
    expect(groupDigits('', [2, 3, 2, 2])).toBe('')
  })

  it.each(MODES)('%s: the text field’s box — 56, radius 14, 16 in, 12 between country, rule and number', (mode) => {
    inMode(mode, <PhoneField testID="p" country={SN} value="" />)
    expect(style('p-box')).toMatchObject({ height: 56, borderRadius: 14, borderWidth: 1, borderColor: FIGMA[mode]['border/default'], backgroundColor: FIGMA[mode]['bg/default'], paddingHorizontal: 15, gap: 12 })
    expect(props('p')).toMatchObject({ keyboardType: 'phone-pad', placeholder: '77 123 45 67', placeholderTextColor: FIGMA[mode]['text/placeholder'] })
  })

  it.each(MODES)('%s: the country — flag, dial code label-lg-strong text-default, chevron 16 at 1.5 text-subtle, 8 apart', (mode) => {
    const chevron = glyph('chevron-down', 16, 1.5, FIGMA[mode]['text/subtle'])
    inMode(mode, <PhoneField testID="p" country={SN} value="" onCountryPress={() => {}} />)
    expect(style('p-country')).toMatchObject({ flexDirection: 'row', gap: 8 })
    expect(style('p-flag').opacity).toBe(1)
    expect(textOf('p-dial')).toMatchObject({ ...typography.labelLgStrong, color: FIGMA[mode]['text/default'] })
    expect(svgOf('p-chevron')).toBe(chevron)
  })

  it.each(MODES)('%s: a 1px rule in border-default cuts the box from top to bottom', (mode) => {
    inMode(mode, <PhoneField testID="p" country={SN} value="" />)
    expect(style('p-rule')).toMatchObject({ width: 1, alignSelf: 'stretch', backgroundColor: FIGMA[mode]['border/default'] })
  })

  it('the country opens the screen’s sheet, named with its dial code; without onCountryPress it is fixed', () => {
    const onCountryPress = jest.fn()
    const { rerender } = render(<PhoneField testID="p" country={SN} value="" onCountryPress={onCountryPress} />)
    expect(props('p-country')).toMatchObject({ accessibilityRole: 'button', accessibilityLabel: 'Sénégal +221', accessibilityHint: 'Choisir le pays' })
    fireEvent.press(screen.getByTestId('p-country'))
    expect(onCountryPress).toHaveBeenCalled()
    rerender(<PhoneField testID="p" country={SN} value="" />)
    expect(props('p-country').accessibilityState).toMatchObject({ disabled: true })
  })

  it('shows the number grouped and gives the digits back; an erased space takes its digit; nine at most', () => {
    const onChangeText = jest.fn()
    const { rerender } = render(<PhoneField testID="p" country={SN} value="7712345" onChangeText={onChangeText} />)
    expect(props('p').value).toBe('77 123 45')
    fireEvent.changeText(screen.getByTestId('p'), '77 123 456')
    expect(onChangeText).toHaveBeenLastCalledWith('77123456')
    fireEvent.changeText(screen.getByTestId('p'), '77 12345')
    expect(onChangeText).toHaveBeenLastCalledWith('771234')
    rerender(<PhoneField testID="p" country={SN} value="771234567" onChangeText={onChangeText} />)
    fireEvent.changeText(screen.getByTestId('p'), '77 123 45 678')
    expect(onChangeText).toHaveBeenCalledTimes(2)
  })

  it('a number filled with its dial code (the system’s autofill) loses it', () => {
    const onChangeText = jest.fn()
    render(<PhoneField testID="p" country={SN} value="" onChangeText={onChangeText} />)
    fireEvent.changeText(screen.getByTestId('p'), '+221 77 123 45 67')
    expect(onChangeText).toHaveBeenLastCalledWith('771234567')
  })

  it.each(MODES)('%s: focus is the 2px brand contour; in a field with an error, the whole box is red', (mode) => {
    inMode(mode, <PhoneField testID="p" country={SN} value="" />)
    fireEvent(screen.getByTestId('p'), 'focus')
    expect(style('p-box')).toMatchObject({ borderWidth: 2, borderColor: FIGMA[mode]['border/brand-solid'], paddingHorizontal: 14 })
    inMode(mode, <FormField label="Numéro de téléphone" error="Numéro incomplet : il faut 9 chiffres."><PhoneField testID="q" country={SN} value="77" /></FormField>)
    expect(style('q-box')).toMatchObject({ borderWidth: 2, borderColor: FIGMA[mode]['border/error-solid'] })
    expect(props('q')).toMatchObject({ accessibilityLabel: 'Numéro de téléphone', accessibilityHint: 'Numéro incomplet : il faut 9 chiffres.' })
  })

  it.each(MODES)('%s: disabled — bg-disabled, border-disabled, the rule too; dial code, chevron and number text-disabled', (mode) => {
    const chevron = glyph('chevron-down', 16, 1.5, FIGMA[mode]['text/disabled'])
    inMode(mode, <FormField disabled><PhoneField testID="p" country={SN} value="771234567" onCountryPress={() => {}} /></FormField>)
    expect(style('p-box')).toMatchObject({ borderWidth: 1, borderColor: FIGMA[mode]['border/disabled'], backgroundColor: FIGMA[mode]['bg/disabled'] })
    expect(style('p-rule').backgroundColor).toBe(FIGMA[mode]['border/disabled'])
    expect(textOf('p-dial').color).toBe(FIGMA[mode]['text/disabled'])
    expect(svgOf('p-chevron')).toBe(chevron)
    expect(style('p').color).toBe(FIGMA[mode]['text/disabled'])
    expect(props('p').editable).toBe(false)
    expect(props('p-country').accessibilityState).toMatchObject({ disabled: true })
    expect(style('p-flag').opacity).toBe(0.5)
  })
})
