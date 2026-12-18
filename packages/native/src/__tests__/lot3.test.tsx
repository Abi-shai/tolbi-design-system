import type { ReactElement } from 'react'
import { AccessibilityInfo, Easing, Platform, StyleSheet, Vibration } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { CodeCell, Icon, KeypadKey, PinDots, ThemeProvider, typography } from '..'
import { waveOpacity } from '../PinDots/PinDots'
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
const svgOf = (id: string) => [...nodes(screen.toJSON() as Node | null)].find((n) => n.type === 'RNSVGSvgView' && n.props.testID === id)!
/** Renders the reference glyph — call it BEFORE rendering the component: `screen` is the last render. */
const glyph = (name: 'delete' | 'circle-alert', size: number, weight: 1.5 | 2, color: string) =>
  drawing([...nodes(render(<Icon name={name} size={size} weight={weight} color={color} />).toJSON() as Node)].find((n) => n.type === 'RNSVGSvgView')!)

/**
 * The Figma mobile file's variables, read in both modes (Clair / Sombre) on 18 Dec. — every
 * variable the three components bind. Asserted against THESE values, never against the tokens.
 */
const FIGMA = {
  light: {
    'bg/default': '#ffffff', 'bg/neutral-strong': '#d0d5dd', 'bg/disabled': '#f2f4f7', 'bg/brand-solid': '#056033',
    'text/default': '#344054', 'text/subtle': '#475467', 'text/subtlest': '#667085', 'text/error': '#d92d20',
    'border/default': '#d0d5dd', 'border/brand-solid': '#056033', 'border/error-solid': '#d92d20', 'border/disabled': '#d0d5dd',
  },
  dark: {
    'bg/default': '#18201c', 'bg/neutral-strong': '#46584f', 'bg/disabled': '#36453d', 'bg/brand-solid': '#066938',
    'text/default': '#c0cec7', 'text/subtle': '#a0b1a8', 'text/subtlest': '#7f948a', 'text/error': '#f97066',
    'border/default': '#46584f', 'border/brand-solid': '#066938', 'border/error-solid': '#d92d20', 'border/disabled': '#46584f',
  },
} as const
const MODES = ['light', 'dark'] as const

describe('KeypadKey', () => {
  const vibrate = jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {})
  afterEach(() => vibrate.mockClear())

  it.each(MODES)('%s: a digit key is 104 × 52, radius 12, bg-default, the digit in heading-lg text-default', (mode) => {
    inMode(mode, <KeypadKey testID="k" digit="7" />)
    expect(style('k')).toMatchObject({ width: 104, height: 52, borderRadius: 12, backgroundColor: FIGMA[mode]['bg/default'] })
    const digit = screen.getByText('7')
    expect(flat(digit.props.style)).toMatchObject({ ...typography.headingLg, color: FIGMA[mode]['text/default'] })
    expect(typography.headingLg).toMatchObject({ fontFamily: 'Poppins_600SemiBold', fontSize: 20, lineHeight: 28 })
    expect(screen.getByRole('button', { name: '7' })).toBeTruthy()
  })

  it.each(MODES)('%s: pressed takes bg-neutral-strong for the time of the touch', (mode) => {
    inMode(mode, <KeypadKey testID="k" digit="7" />)
    fireEvent(screen.getByTestId('k'), 'pressIn')
    expect(style('k').backgroundColor).toBe(FIGMA[mode]['bg/neutral-strong'])
    fireEvent(screen.getByTestId('k'), 'pressOut')
    expect(style('k').backgroundColor).toBe(FIGMA[mode]['bg/default'])
  })

  it.each(MODES)('%s: erase has no ground at rest, Lucide delete 24 / stroke 2 in text-default, and the pressed ground', (mode) => {
    const expected = glyph('delete', 24, 2, FIGMA[mode]['text/default'])
    inMode(mode, <KeypadKey testID="k" kind="delete" />)
    expect(style('k').backgroundColor).toBe('transparent')
    expect(drawing(svgOf('k-glyph'))).toBe(expected)
    expect(screen.getByRole('button', { name: 'Effacer' })).toBeTruthy()
    fireEvent(screen.getByTestId('k'), 'pressIn')
    expect(style('k').backgroundColor).toBe(FIGMA[mode]['bg/neutral-strong'])
  })

  it('empty keeps the box, and has nothing to touch or read', () => {
    const onPress = jest.fn()
    inMode('light', <KeypadKey testID="k" kind="empty" onPress={onPress} />)
    expect(style('k')).toMatchObject({ width: 104, height: 52 })
    expect(style('k').backgroundColor).toBeUndefined()
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.queryByTestId('k')).toBeNull() // hidden from assistive technologies
  })

  it('presses write, a disabled key ignores the touch and keeps its ground', () => {
    const onPress = jest.fn()
    const { rerender } = inMode('light', <KeypadKey testID="k" digit="3" onPress={onPress} />)
    fireEvent.press(screen.getByTestId('k'))
    expect(onPress).toHaveBeenCalledTimes(1)
    rerender(<ThemeProvider mode="light"><KeypadKey testID="k" digit="3" onPress={onPress} disabled /></ThemeProvider>)
    fireEvent(screen.getByTestId('k'), 'pressIn')
    fireEvent.press(screen.getByTestId('k'))
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(style('k').backgroundColor).toBe(FIGMA.light['bg/default'])
    expect(vibrate).not.toHaveBeenCalled()
  })

  it('the 4th digit disables the pad under the finger: the pressed ground leaves at once', () => {
    const { rerender } = inMode('light', <KeypadKey testID="k" digit="9" />)
    fireEvent(screen.getByTestId('k'), 'pressIn')
    rerender(<ThemeProvider mode="light"><KeypadKey testID="k" digit="9" disabled /></ThemeProvider>)
    expect(style('k').backgroundColor).toBe(FIGMA.light['bg/default'])
  })

  it('a short tick on Android, none on iOS (its Vibration buzzes ~400ms) and none when haptics is off', () => {
    const os = Platform.OS
    try {
      Object.defineProperty(Platform, 'OS', { get: () => 'android', configurable: true })
      inMode('light', <KeypadKey testID="k" digit="1" />)
      fireEvent(screen.getByTestId('k'), 'pressIn')
      expect(vibrate).toHaveBeenCalledWith(10)
      vibrate.mockClear()
      inMode('light', <KeypadKey testID="h" digit="1" haptics={false} />)
      fireEvent(screen.getByTestId('h'), 'pressIn')
      expect(vibrate).not.toHaveBeenCalled()
      Object.defineProperty(Platform, 'OS', { get: () => 'ios', configurable: true })
      inMode('light', <KeypadKey testID="i" digit="1" />)
      fireEvent(screen.getByTestId('i'), 'pressIn')
      expect(vibrate).not.toHaveBeenCalled()
    } finally {
      Object.defineProperty(Platform, 'OS', { get: () => os, configurable: true })
    }
  })
})

describe('CodeCell', () => {
  const cell = (mode: ColorMode, props: Parameters<typeof CodeCell>[0]) => inMode(mode, <CodeCell testID="c" {...props} />)

  it.each(MODES)('%s: empty is 48 × 56, radius 12, bg-default, 1px border-default, nothing inside', (mode) => {
    cell(mode, {})
    expect(style('c')).toMatchObject({ width: 48, height: 56, borderRadius: 12, borderWidth: 1, borderColor: FIGMA[mode]['border/default'], backgroundColor: FIGMA[mode]['bg/default'] })
    expect(screen.queryByTestId('c-digit', { includeHiddenElements: true })).toBeNull()
    expect(screen.queryByTestId('c-cursor', { includeHiddenElements: true })).toBeNull()
  })

  it.each(MODES)('%s: active is a 2px brand contour and a 2 × 28 brand cursor', (mode) => {
    cell(mode, { active: true })
    expect(style('c')).toMatchObject({ borderWidth: 2, borderColor: FIGMA[mode]['border/brand-solid'] })
    expect(style('c-cursor')).toMatchObject({ width: 2, height: 28, backgroundColor: FIGMA[mode]['border/brand-solid'] })
  })

  it.each(MODES)('%s: filled shows the digit in clear, metric-lg text-default, on the 1px contour', (mode) => {
    cell(mode, { digit: '4' })
    expect(style('c')).toMatchObject({ borderWidth: 1, borderColor: FIGMA[mode]['border/default'] })
    expect(style('c-digit')).toMatchObject({ ...typography.metricLg, color: FIGMA[mode]['text/default'] })
    expect(typography.metricLg).toMatchObject({ fontFamily: 'Poppins_600SemiBold', fontSize: 28, lineHeight: 32, letterSpacing: -0.28 })
  })

  it.each(MODES)('%s: invalid is a 2px error contour, no cursor even when active', (mode) => {
    cell(mode, { invalid: true, active: true })
    expect(style('c')).toMatchObject({ borderWidth: 2, borderColor: FIGMA[mode]['border/error-solid'] })
    expect(screen.queryByTestId('c-cursor', { includeHiddenElements: true })).toBeNull()
  })

  it.each(MODES)('%s: disabled is the system disabled, the digit kept readable in text-subtle', (mode) => {
    cell(mode, { digit: '4', disabled: true, invalid: true, active: true })
    expect(style('c')).toMatchObject({ borderWidth: 1, borderColor: FIGMA[mode]['border/disabled'], backgroundColor: FIGMA[mode]['bg/disabled'] })
    expect(style('c-digit').color).toBe(FIGMA[mode]['text/subtle'])
  })

  it('is a mark: hidden from assistive technologies, the row carries the field', () => {
    cell('light', { digit: '4' })
    expect(screen.queryByTestId('c')).toBeNull()
    expect(screen.queryByText('4')).toBeNull()
  })
})

describe('PinDots', () => {
  const dot = (i: number) => style(`p-dot-${i}`)
  const ease = Easing.bezier(0.4, 0, 0.2, 1)

  it.each(MODES)('%s: empty is a 24 ring, 2px text-subtlest; typed a bg-brand-solid disc — 24 apart', (mode) => {
    inMode(mode, <PinDots testID="p" filled={2} />)
    for (const i of [0, 1]) expect(dot(i)).toMatchObject({ width: 24, height: 24, borderRadius: 9999, backgroundColor: FIGMA[mode]['bg/brand-solid'] })
    for (const i of [2, 3]) expect(dot(i)).toMatchObject({ width: 24, height: 24, borderWidth: 2, borderColor: FIGMA[mode]['text/subtlest'] })
    for (const i of [2, 3]) expect(dot(i).backgroundColor).toBeUndefined()
    const row = screen.getByLabelText('Code PIN')
    expect(flat(row.props.style)).toMatchObject({ flexDirection: 'row', gap: 24 })
    expect(row.props.accessibilityValue).toEqual({ min: 0, max: 4, now: 2 })
    expect(screen.queryByTestId('p-dot-4', { includeHiddenElements: true })).toBeNull()
  })

  it.each(MODES)('%s: refused is four red rings, emptied, and the sentence under them', (mode) => {
    const expected = glyph('circle-alert', 16, 1.5, FIGMA[mode]['text/error'])
    inMode(mode, <PinDots testID="p" filled={4} invalid message="Code incorrect. Il vous reste 2 essais avant une pause d’1 minute." />)
    for (const i of [0, 1, 2, 3]) expect(dot(i)).toMatchObject({ borderWidth: 2, borderColor: FIGMA[mode]['border/error-solid'] })
    expect(flat(screen.getByTestId('p').props.style)).toMatchObject({ alignItems: 'center', gap: 16 })
    expect(flat(screen.getByTestId('p-message').props.style)).toMatchObject({ flexDirection: 'row', gap: 6 })
    const text = screen.getByText(/Il vous reste 2 essais/)
    expect(flat(text.props.style)).toMatchObject({ ...typography.bodySm, color: FIGMA[mode]['text/error'], maxWidth: 280, textAlign: 'center' })
    expect(drawing(svgOf('p-glyph'))).toBe(expected)
    expect(screen.getByRole('alert')).toBeTruthy()
  })

  it('refused says « Code incorrect. » unless the product says the consequence', () => {
    inMode('light', <PinDots invalid />)
    expect(screen.getByText('Code incorrect.')).toBeTruthy()
  })

  it.each(MODES)('%s: checking turns the four discs grey (text-subtle), the wave starting on the first', (mode) => {
    inMode(mode, <PinDots testID="p" filled={4} verifying />)
    for (const i of [0, 1, 2, 3]) expect(dot(i)).toMatchObject({ width: 24, height: 24, backgroundColor: FIGMA[mode]['text/subtle'] })
    expect(dot(0).opacity).toBe(1)
    for (const i of [1, 2, 3]) expect(dot(i).opacity).toBeCloseTo(0.2)
    expect(screen.getByLabelText('Code PIN').props.accessibilityState).toMatchObject({ busy: true })
  })

  it("the wave is Figma's keyframes: lit, 20 % at a quarter, held, lit again — each dot a quarter late", () => {
    // Figma Motion (201:3843…3846): dot k reaches 1 at k × 200ms and 0.2 one quarter later.
    const at = (t: number, k: number) => waveOpacity(t, k, ease)
    expect([0, 200, 400, 600, 800].map((t) => at(t, 0))).toEqual([1, 0.2, 0.2, 0.2, 1].map((v) => expect.closeTo(v, 5)))
    expect([0, 200, 400, 600].map((t) => at(t, 1))).toEqual([0.2, 1, 0.2, 0.2].map((v) => expect.closeTo(v, 5)))
    expect([0, 200, 400, 600].map((t) => at(t, 2))).toEqual([0.2, 0.2, 1, 0.2].map((v) => expect.closeTo(v, 5)))
    expect([0, 200, 400, 600].map((t) => at(t, 3))).toEqual([0.2, 0.2, 0.2, 1].map((v) => expect.closeTo(v, 5)))
    // easing-inOut on both halves, not linear: at half a fall the curve is past the middle.
    expect(at(100, 0)).toBeCloseTo(1 - 0.8 * ease(0.5), 5)
    expect(at(100, 0)).not.toBeCloseTo(0.6, 2)
    expect(at(700, 0)).toBeCloseTo(0.2 + 0.8 * ease(0.5), 5)
    // One period: the wrap is seamless.
    expect(at(1000, 2)).toBeCloseTo(at(200, 2), 10)
  })

  it('under reduced motion the discs stay full and still', async () => {
    const spy = jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
    inMode('light', <PinDots testID="p" filled={4} verifying />)
    await act(async () => {})
    for (const i of [0, 1, 2, 3]) expect(dot(i).opacity).toBe(1)
    spy.mockRestore()
  })
})

describe('loopDriver', () => {
  it('a loop takes the native driver on the phone, never on the web (it would play once and stop)', () => {
    const at = (os: string) => {
      let value: boolean | undefined
      jest.isolateModules(() => {
        jest.doMock('react-native', () => ({ Platform: { OS: os } }))
        value = require('../internal/loopDriver').loopDriver
      })
      jest.dontMock('react-native')
      return value
    }
    expect(at('android')).toBe(true)
    expect(at('ios')).toBe(true)
    expect(at('web')).toBe(false)
  })
})
