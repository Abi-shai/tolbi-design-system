import { AccessibilityInfo, Animated, StyleSheet, Text as RNText } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import {
  Chip, CodeCell, DropdownField, FormField, LocationMarker, MarkTransition, MeasurementCard, ProgressBar, ProgressStep,
  RadioButton, RevealTransition, SwapTransition, ThemeProvider, TopAppBar,
} from '..'
import { colors, motion } from '../tokens/native.js'

/**
 * ADR-0265, lot 2 — what changes keeps a duration: the web's three transitions ported (Mark, Swap,
 * Reveal) and applied to the components that changed state in one frame. The opacities run on the
 * native driver, which a test cannot watch: the contract is the animation each change asks for.
 */
const flat = (style: unknown) => (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>
const style = (id: string) => flat(screen.getByTestId(id, { includeHiddenElements: true }).props.style)
const noop = () => {}

let timing: jest.SpyInstance
beforeEach(() => {
  jest.useFakeTimers()
  timing = jest.spyOn(Animated, 'timing')
})
afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
})
const asks = () => timing.mock.calls.map((c) => c[1] as Animated.TimingAnimationConfig)
const asked = (match: Partial<Animated.TimingAnimationConfig>) => asks().some((c) => Object.entries(match).every(([k, v]) => (c as unknown as Record<string, unknown>)[k] === v))
const settle = (ms = 1000) => act(() => jest.advanceTimersByTime(ms))
const reduceMotion = () => jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)

describe('MarkTransition — a mark stamps (ADR-0023)', () => {
  const mark = (show: boolean, appear?: boolean) => (
    <MarkTransition testID="m" show={show} appear={appear}>
      <RNText testID="m-check">✓</RNText>
    </MarkTransition>
  )

  it('there on mount, it is in place: nothing plays, opacity 1, full size', () => {
    render(mark(true))
    expect(asks()).toHaveLength(0)
    expect(style('m')).toMatchObject({ opacity: 1, transform: [{ scale: 1 }] })
  })

  it('earned after mount, it stamps from 60 % over `quick` on `out`; undone, it leaves over `exit` on `in`, then unmounts', () => {
    const { rerender } = render(mark(false))
    expect(screen.queryByTestId('m-check')).toBeNull()
    rerender(mark(true))
    expect(style('m')).toMatchObject({ opacity: 0, transform: [{ scale: motion.scale.mark }] })
    expect(asks().at(-1)).toMatchObject({ toValue: 1, duration: motion.duration.quick })
    settle()
    rerender(mark(false))
    expect(asks().at(-1)).toMatchObject({ toValue: 0, duration: motion.duration.exit })
    expect(screen.getByTestId('m-check')).toBeTruthy()
    settle()
    expect(screen.queryByTestId('m-check')).toBeNull()
  })

  it('`appear` stamps on mount too', () => {
    render(mark(true, true))
    expect(asks().at(-1)).toMatchObject({ toValue: 1, duration: motion.duration.quick })
  })

  it('under reduced motion it only fades — the scale is the movement', async () => {
    reduceMotion()
    const { rerender } = render(mark(false))
    await act(async () => {})
    rerender(mark(true))
    expect(style('m').transform).toEqual([])
    expect(asks().at(-1)).toMatchObject({ toValue: 1, duration: motion.duration.quick })
  })
})

describe('SwapTransition — one thing handed over to another (ADR-0026)', () => {
  const swap = (k: string, mode?: 'sequence' | 'overlap') => (
    <SwapTransition testID="s" swapKey={k} mode={mode}>
      <RNText>{k}</RNText>
    </SwapTransition>
  )

  it('nothing plays on the first render', () => {
    render(swap('a'))
    expect(asks()).toHaveLength(0)
  })

  it('`sequence`: the leaver goes over `quick`, then the arriver comes over `quick` — never both at once', () => {
    const { rerender } = render(swap('a'))
    rerender(swap('b'))
    expect(screen.getByText('a')).toBeTruthy()
    expect(screen.queryByText('b')).toBeNull()
    expect(asks().at(-1)).toMatchObject({ toValue: 0, duration: motion.duration.quick })
    settle(200)
    expect(screen.queryByText('a')).toBeNull()
    expect(screen.getByText('b')).toBeTruthy()
    expect(asks().at(-1)).toMatchObject({ toValue: 1, duration: motion.duration.quick })
  })

  it('`overlap`: the two cross in the same box, the leaver laid over and hidden from a reader', () => {
    const { rerender } = render(swap('a', 'overlap'))
    rerender(swap('b', 'overlap'))
    expect(screen.getByText('b')).toBeTruthy()
    expect(screen.queryByText('a')).toBeNull() // hidden from the reader…
    expect(screen.getByText('a', { includeHiddenElements: true })).toBeTruthy() // …but still drawn
    expect(asks().filter((c) => c.duration === motion.duration.quick).map((c) => c.toValue)).toEqual([0, 1])
    settle()
    expect(screen.queryByText('a', { includeHiddenElements: true })).toBeNull()
  })
})

describe('RevealTransition — a surface opens its own height (ADR-0032)', () => {
  const reveal = (show: boolean) => (
    <RevealTransition testID="r" show={show}>
      <RNText>Bandeau</RNText>
    </RevealTransition>
  )
  const laidOut = (height: number) =>
    fireEvent(screen.getByTestId('r').children[0] as never, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 360, height } } })

  it('absent on mount, absent from the tree; shown after, the height opens over `ambient` on `in-out`, the content one `enter` later over `considered`', () => {
    const { rerender } = render(reveal(false))
    expect(screen.queryByText('Bandeau')).toBeNull()
    rerender(reveal(true))
    expect(style('r')).toMatchObject({ height: 0, overflow: 'hidden' })
    laidOut(48)
    expect(asked({ toValue: 48, duration: motion.duration.ambient, useNativeDriver: false })).toBe(true)
    expect(asked({ toValue: 1, duration: motion.duration.considered, delay: motion.duration.enter })).toBe(true)
    settle()
    expect(style('r').overflow).toBeUndefined() // at rest: in the flow, a content that grows is never cut
  })

  it('leaving, the content goes over `exit` while the height closes; then it unmounts', () => {
    const { rerender } = render(reveal(true))
    rerender(reveal(false))
    expect(asked({ toValue: 0, duration: motion.duration.exit })).toBe(true)
    expect(asked({ toValue: 0, duration: motion.duration.ambient })).toBe(true)
    settle()
    expect(screen.queryByText('Bandeau')).toBeNull()
  })

  it('under reduced motion the space is taken at once and the content fades in place', async () => {
    reduceMotion()
    const { rerender } = render(reveal(false))
    await act(async () => {})
    rerender(reveal(true))
    laidOut(48)
    expect(asked({ toValue: 48, duration: 0 })).toBe(true)
    expect(asked({ toValue: 1, duration: motion.duration.considered, delay: 0 })).toBe(true)
  })
})

describe('the components that changed in one frame', () => {
  it('Chip — chosen after mount, its check stamps; there on mount, it does not', () => {
    const chip = (selected: boolean) => <Chip testID="c" label="Passage 1" selected={selected} onPress={noop} />
    const { rerender } = render(chip(true))
    expect(asked({ duration: motion.duration.quick, toValue: 1 })).toBe(false)
    rerender(chip(false))
    expect(screen.queryByTestId('c-check')).toBeNull() // unchosen: the check goes with the ground
    rerender(chip(true))
    expect(asks().at(-1)).toMatchObject({ toValue: 1, duration: motion.duration.quick })
  })

  it('RadioButton — the dot stamps in, and leaves over `exit`', () => {
    const { rerender } = render(<RadioButton testID="r" />)
    rerender(<RadioButton testID="r" selected />)
    expect(asks().at(-1)).toMatchObject({ toValue: 1, duration: motion.duration.quick })
    rerender(<RadioButton testID="r" />)
    expect(asks().at(-1)).toMatchObject({ toValue: 0, duration: motion.duration.exit })
    expect(screen.getByTestId('r-dot', { includeHiddenElements: true })).toBeTruthy()
    settle()
    expect(screen.queryByTestId('r-dot', { includeHiddenElements: true })).toBeNull()
  })

  it('ProgressBar — a step reached fills from its start over `process` on `out`, then is one flat colour again', () => {
    const bar = (done: number) => <ProgressBar steps={5} done={done} />
    const pieces = () => (screen.getByRole('progressbar').children as unknown as { props: { style: unknown } }[]).map((c) => flat(c.props.style))
    const { rerender } = render(bar(2))
    expect(asks()).toHaveLength(0)
    rerender(bar(3))
    expect(asks().at(-1)).toMatchObject({ toValue: 3, duration: motion.duration.process, useNativeDriver: false })
    expect(pieces()[2]).toMatchObject({ overflow: 'hidden' })
    expect(pieces()[2].backgroundColor).toBeUndefined()
    settle()
    expect(pieces().map((p) => p.backgroundColor)).toEqual([
      colors.light.bg.brandSolid, colors.light.bg.brandSolid, colors.light.bg.brandSolid, colors.light.bg.neutral, colors.light.bg.neutral,
    ])
  })

  it('ProgressStep — a change of state crosses the marker in place; a step just done stamps its check', () => {
    const step = (state: 'current' | 'done') => <ProgressStep testID="p" state={state} index={1} title="GPS" />
    const { rerender } = render(step('current'))
    expect(asks()).toHaveLength(0)
    rerender(step('done'))
    // Both markers drawn while they cross — never a step without one.
    expect(screen.getAllByTestId('p-marker', { includeHiddenElements: true })).toHaveLength(2)
    expect(asks().filter((c) => c.duration === motion.duration.quick).map((c) => c.toValue)).toEqual(expect.arrayContaining([0, 1, 1]))
    settle()
    expect(screen.getAllByTestId('p-marker', { includeHiddenElements: true })).toHaveLength(1)
    expect(style('p-marker').backgroundColor).toBe(colors.light.bg.default)
  })

  it('FormField — an error arriving after mount opens its space over `quick` (ADR-0025)', () => {
    const field = (error?: string) => (
      <FormField testID="f" label="Culture" error={error}>
        <DropdownField placeholder="Choisir" onPress={noop} />
      </FormField>
    )
    const { rerender } = render(field())
    expect(screen.queryByTestId('f-error')).toBeNull()
    rerender(field('Choisissez une valeur pour continuer.'))
    expect(screen.getByTestId('f-error')).toBeTruthy()
    fireEvent(screen.getByTestId('f-error').parent!.parent!.parent!.parent as never, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 328, height: 28 } } })
    expect(asked({ toValue: 28, duration: motion.duration.quick, useNativeDriver: false })).toBe(true)
  })

  it.each(['light', 'dark'] as const)('%s — TopAppBar: the band turns over `moderate` when the network changes, then is its plain colour', (mode) => {
    const org = { name: 'Coopérative de Thiès', initial: 'T' }
    const bar = (offline: boolean) => (
      <ThemeProvider mode={mode}>
        <TopAppBar testID="t" variant="home" organisation={org} offline={offline} />
      </ThemeProvider>
    )
    const { rerender } = render(bar(false))
    expect(style('t').backgroundColor).toBe(colors[mode].bg.header)
    rerender(bar(true))
    expect(asked({ toValue: 1, duration: motion.duration.moderate, useNativeDriver: false })).toBe(true)
    settle()
    expect(style('t').backgroundColor).toBe(colors[mode].bg.headerOffline)
    expect(screen.getByText('Pas connecté à internet')).toBeTruthy()
  })

  it('MeasurementCard — the gauge glides to each new progress over `process`; at rest a plain percentage', () => {
    const card = (progress: number) => <MeasurementCard testID="m" state="verifying" progress={progress} />
    const { rerender } = render(card(0.4))
    expect(style('m-gauge').width).toBe('40%')
    rerender(card(0.6))
    expect(asked({ toValue: 0.6, duration: motion.duration.process, useNativeDriver: false })).toBe(true)
    settle()
    expect(style('m-gauge').width).toBe('60%')
  })

  it('LocationMarker — a change of state crosses in place: both drawings while they cross, never none', () => {
    const marker = (state: 'reliable' | 'moving') => <LocationMarker testID="l" state={state} />
    const { rerender } = render(marker('reliable'))
    rerender(marker('moving'))
    expect(screen.getByTestId('l-dot', { includeHiddenElements: true })).toBeTruthy()
    expect(screen.getByTestId('l-arrow', { includeHiddenElements: true })).toBeTruthy()
    settle()
    expect(screen.queryByTestId('l-dot', { includeHiddenElements: true })).toBeNull()
  })

  it('CodeCell — the cursor blinks as the system caret: a loop of a 1 s period, its edges over `quick`', () => {
    const loop = jest.spyOn(Animated, 'loop')
    render(<CodeCell testID="k" active />)
    expect(loop).toHaveBeenCalledTimes(1)
    expect(asks().map((c) => [c.toValue, c.duration])).toEqual([[0, motion.duration.quick], [1, motion.duration.quick]])
  })
})
