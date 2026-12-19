import type { ReactElement } from 'react'
import { Animated, StyleSheet } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import {
  ActivityRow, Banner, BasemapTile, BottomSheet, Callout, Chip, DropdownField, ListItem, LoadingIndicator, MapButton,
  ModuleTile, PhoneField, SearchField, SegmentedControl, ShutterButton, TextField, ThemeProvider, VerificationCode,
} from '..'
import { travel } from '../internal/motion'
import { usePressVeil } from '../internal/PressVeil'
import { motion } from '../tokens/native.js'
import type { ColorMode } from '../tokens/native.js'

/**
 * ADR-0265, the phone's motion — chosen on filmed tracks (Figma 659:2, section 6):
 * question 1 track B (springs without bounce for what travels), question 2 track A (one veil).
 */
const flat = (style: unknown) => StyleSheet.flatten(style as never) as Record<string, unknown>
const inMode = (mode: ColorMode, el: ReactElement) => render(<ThemeProvider mode={mode}>{el}</ThemeProvider>)
const veil = (id: string) => flat(screen.getByTestId(id, { includeHiddenElements: true }).props.style)
const VEIL: Record<ColorMode, string> = { light: 'rgba(16, 24, 40, 0.1)', dark: 'rgba(217, 226, 222, 0.1)' }

const noop = () => {}
const SN = { code: 'SN', dialCode: '+221', name: 'Sénégal' }
/** Every element the kit lets a finger press without a veil of its own (the 15 of the inventory, and the rows). */
const PRESSED: [string, ReactElement, string, string][] = [
  ['ActivityRow', <ActivityRow testID="x" module="Survey" title="Enquête semis" time="11:40" subject="Fatou" change="demande 2 corrections" onPress={noop} />, 'x', 'x-veil'],
  ['Chip', <Chip testID="x" label="Passage 1" selected={false} onPress={noop} />, 'x', 'x-veil'],
  ['ModuleTile', <ModuleTile testID="x" module="Yield" onPress={noop} />, 'x', 'x-veil'],
  ['MapButton', <MapButton testID="x" icon="layers" label="Fond de carte" onPress={noop} />, 'x', 'x-veil'],
  ['BasemapTile', <BasemapTile testID="x" label="Jour" source={{ uri: 'jour.png' }} onPress={noop} />, 'x', 'x-veil'],
  ['ShutterButton', <ShutterButton testID="x" onPress={noop} />, 'x', 'x-veil'],
  ['ListItem', <ListItem testID="x" title="Agent terrain" end="chevron" onPress={noop} />, 'x', 'x-veil'],
  ['DropdownField', <DropdownField testID="x" placeholder="Choisir" onPress={noop} />, 'x', 'x-veil'],
  ['PhoneField', <PhoneField testID="x" country={SN} value="" onCountryPress={noop} />, 'x-country', 'x-country-veil'],
  ['Banner', <Banner testID="x" kind="pending" message="3 réponses attendent le réseau" onPress={noop} />, 'x', 'x-veil'],
  ['Callout', <Callout testID="x" tone="error" message="Envoi impossible." action={{ label: 'Réessayer', onPress: noop }} />, 'x-action', 'x-action-veil'],
  ['TextField', <TextField testID="x" action={{ icon: 'eye', label: 'Afficher', onPress: noop }} />, 'x-action', 'x-action-veil'],
  ['SearchField', <SearchField testID="x" value="Ndiaye" />, 'x-clear', 'x-clear-veil'],
  ['SegmentedControl', <SegmentedControl testID="x" options={[{ value: 'scan', label: 'Scanner' }, { value: 'type', label: 'Saisir le numéro' }]} value="scan" onChange={noop} />, 'x-type', 'x-type-veil'],
]

describe('the press: one veil, the same everywhere (question 2, track A)', () => {
  // The veil's opacity runs on the native driver, which a test cannot watch: the contract is the
  // animation each press asks for.
  let timing: jest.SpyInstance
  beforeEach(() => {
    timing = jest.spyOn(Animated, 'timing')
  })
  afterEach(() => jest.restoreAllMocks())
  const asked = () => timing.mock.calls.at(-1)?.[1] as Animated.TimingAnimationConfig | undefined

  it.each(PRESSED)('%s — veiled while pressed, in over `instant`, out over `quick`', (_, el, target, id) => {
    for (const mode of ['light', 'dark'] as ColorMode[]) {
      inMode(mode, el)
      expect(veil(id)).toMatchObject({ position: 'absolute', backgroundColor: VEIL[mode], opacity: 0 })
      timing.mockClear()
      fireEvent(screen.getByTestId(target), 'pressIn')
      expect(asked()).toMatchObject({ toValue: 1, duration: motion.duration.instant })
      // A tap too short to see still shows: the veil leaves over `quick`, it is not switched off.
      fireEvent(screen.getByTestId(target), 'pressOut')
      expect(asked()).toMatchObject({ toValue: 0, duration: motion.duration.quick })
      screen.unmount()
    }
  })

  it.each([
    ['LoadingIndicator', <LoadingIndicator testID="x" onRetry={noop} />],
    ['VerificationCode', <VerificationCode testID="x" value="482913" verifying onRetry={noop} />],
  ])('%s — its « Réessayer », once it shows at 15 s, takes the same veil', (_, el) => {
    jest.useFakeTimers()
    render(el)
    // 15 s, then the words' handover (`quick` out, ADR-0265).
    act(() => jest.advanceTimersByTime(15000))
    act(() => jest.advanceTimersByTime(2 * motion.duration.quick))
    timing.mockClear()
    fireEvent(screen.getByTestId('x-retry'), 'pressIn')
    expect(asked()).toMatchObject({ toValue: 1, duration: motion.duration.instant })
    expect(veil('x-retry-veil')).toMatchObject({ top: -4, left: -6, borderRadius: 10 })
    jest.useRealTimers()
  })

  it('the veil keeps to the element’s curve, its border included', () => {
    render(<Chip testID="x" label="Passage 1" selected={false} onPress={noop} />)
    expect(veil('x-veil')).toMatchObject({ borderRadius: 14, top: -1, left: -1, right: -1, bottom: -1 })
    render(<MapButton testID="m" icon="layers" label="Fond de carte" onPress={noop} />)
    expect(veil('m-veil')).toMatchObject({ borderRadius: 9999, top: -1 })
    render(<ActivityRow testID="a" module="Survey" title="Enquête semis" time="11:40" subject="Fatou" change="demande 2 corrections" onPress={noop} />)
    expect(veil('a-veil')).toMatchObject({ borderRadius: 6 })
    // A link's veil reaches past its words, without moving them.
    render(<Callout testID="c" tone="error" message="Envoi impossible." action={{ label: 'Réessayer', onPress: noop }} />)
    expect(veil('c-action-veil')).toMatchObject({ top: -4, bottom: -4, left: -6, right: -6, borderRadius: 10 })
  })

  it('nothing to press, nothing veiled: the chosen segment, and anything disabled', () => {
    render(<SegmentedControl testID="s" options={[{ value: 'scan', label: 'Scanner' }, { value: 'type', label: 'Saisir le numéro' }]} value="scan" onChange={noop} />)
    timing.mockClear()
    fireEvent(screen.getByTestId('s-scan'), 'pressIn')
    expect(timing.mock.calls.filter(([, c]) => c.toValue === 1)).toHaveLength(0)
    // A disabled Pressable hears no press; the veil refuses it too, should one reach it.
    let press: ReturnType<typeof usePressVeil> | undefined
    const Probe = () => {
      press = usePressVeil(true)
      return null
    }
    render(<Probe />)
    timing.mockClear()
    act(() => press!.onPressIn())
    expect(timing.mock.calls.filter(([, c]) => c.toValue === 1)).toHaveLength(0)
  })

  it('the veil is not a name: the reader never meets it', () => {
    render(<Chip testID="x" label="Passage 1" selected={false} onPress={noop} />)
    expect(screen.getByTestId('x-veil', { includeHiddenElements: true }).props).toMatchObject({
      pointerEvents: 'none',
      accessible: false,
      importantForAccessibility: 'no-hide-descendants',
    })
    expect(screen.getByRole('radio', { name: 'Passage 1' })).toBeTruthy()
  })
})

describe('what travels takes a spring (question 1, track B)', () => {
  afterEach(() => {
    jest.restoreAllMocks()
    jest.useRealTimers()
  })

  it('the kit’s two springs do not bounce: damping ratio 0.9, as M3’s standard spatial', () => {
    for (const s of Object.values(motion.spring)) expect(s.damping / (2 * Math.sqrt(s.stiffness * s.mass))).toBeCloseTo(0.9, 2)
    expect(motion.spring.fast.stiffness).toBeGreaterThan(motion.spring.default.stiffness)
  })

  it('the segment’s thumb travels on `spring.fast`, never on a duration', () => {
    const spring = jest.spyOn(Animated, 'spring')
    const timing = jest.spyOn(Animated, 'timing')
    const opts = [{ value: 'scan', label: 'Scanner' }, { value: 'type', label: 'Saisir le numéro' }]
    const { rerender } = render(<SegmentedControl testID="s" options={opts} value="scan" onChange={noop} />)
    act(() => {
      fireEvent(screen.getByTestId('s-scan'), 'layout', { nativeEvent: { layout: { x: 3, y: 3, width: 127, height: 42 } } })
      fireEvent(screen.getByTestId('s-type'), 'layout', { nativeEvent: { layout: { x: 133, y: 3, width: 192, height: 42 } } })
    })
    spring.mockClear()
    timing.mockClear()
    rerender(<SegmentedControl testID="s" options={opts} value="type" onChange={noop} />)
    expect(spring).toHaveBeenCalledTimes(2)
    for (const [, config] of spring.mock.calls) expect(config).toMatchObject({ ...motion.spring.fast, useNativeDriver: false })
    expect(spring.mock.calls.map(([, c]) => c.toValue)).toEqual([133, 192])
    expect(timing.mock.calls.filter(([, c]) => c.duration === motion.duration.enter)).toHaveLength(0)
  })

  it('the sheet travels on `spring.default`; its veil keeps the durations, the exit faster', () => {
    const spring = jest.spyOn(Animated, 'spring')
    const timing = jest.spyOn(Animated, 'timing')
    const { rerender } = render(<BottomSheet testID="b" visible title="Affichage de la carte" onClose={noop}>{null}</BottomSheet>)
    act(() => fireEvent(screen.getByTestId('b'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 360, height: 300 } } }))
    expect(spring.mock.calls.at(-1)![1]).toMatchObject({ ...motion.spring.default, toValue: 0 })
    expect(timing.mock.calls.at(-1)![1]).toMatchObject({ toValue: 1, duration: motion.duration.process })
    rerender(<BottomSheet testID="b" visible={false} title="Affichage de la carte" onClose={noop}>{null}</BottomSheet>)
    expect(spring.mock.calls.at(-1)![1]).toMatchObject({ ...motion.spring.default, toValue: 300, velocity: 0 })
    expect(timing.mock.calls.at(-1)![1]).toMatchObject({ toValue: 0, duration: motion.duration.enter })
  })

  it('changing one’s mind mid-travel keeps the speed: the value goes on a little before it turns (a duration would turn at once)', () => {
    jest.useFakeTimers()
    const step = (ms: number) => act(() => jest.advanceTimersByTime(ms))
    const run = (retarget: (v: Animated.Value) => void) => {
      const v = new Animated.Value(0)
      travel(v, 100, motion.spring.fast, { useNativeDriver: false }).start()
      step(50)
      const before = (v as unknown as { __getValue: () => number }).__getValue()
      retarget(v)
      step(16)
      return (v as unknown as { __getValue: () => number }).__getValue() - before
    }
    // On the spring, the thumb sent back is still moving forward one frame later.
    expect(run((v) => travel(v, 0, motion.spring.fast, { useNativeDriver: false }).start())).toBeGreaterThan(0)
    // Stopped first, it would have started back from rest.
    expect(run((v) => {
      v.stopAnimation()
      travel(v, 0, motion.spring.fast, { useNativeDriver: false }).start()
    })).toBeLessThanOrEqual(0)
  })

  it('a drag let go hands the spring its speed, in units per second', () => {
    const spring = jest.spyOn(Animated, 'spring')
    travel(new Animated.Value(40), 0, motion.spring.default, { useNativeDriver: false, velocity: 1.5 * 1000 })
    expect(spring.mock.calls[0][1]).toMatchObject({ velocity: 1500, restDisplacementThreshold: 0.5 })
  })
})
