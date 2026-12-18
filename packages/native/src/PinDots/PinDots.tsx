import { useEffect, useMemo, useRef } from 'react'
import { Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { Text } from '../Text/Text'
import { Icon } from '../Icon/Icon'
import { useReducedMotion } from '../internal/useReducedMotion'
import { loopDriver } from '../internal/loopDriver'

export interface PinDotsProps {
  /** How many digits are typed (0 → `length`). */
  filled?: number
  /** The code's length (default 4). */
  length?: number
  /**
   * The code was refused: the rings turn red and empty, and `message` says the consequence under
   * them. The product empties `filled` and sets the counter in the sentence from the 3rd error.
   */
  invalid?: boolean
  /** The sentence under red rings. */
  message?: string
  /**
   * The code has left to be checked (the last digit validates it): the full dots turn grey and a
   * wave of opacity runs through them. The pad dims to 40 % and ignores its keys — the pad's job.
   */
  verifying?: boolean
  /** The group's name for a screen reader. */
  label?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Ronds du PIN » 164:1012 — a dot, 24, every 48. A geometry, not a scale. */
const DOT = 24
/** The message's measure: 280, so a two-line sentence stays under the four dots. */
const MESSAGE = 280

/**
 * The thinking wave — Tolbi AI's recipe (ADR-0057), transcribed from Figma's Motion data: lit,
 * down to 20 % over `enter` (200), held 400, back over 200, `easing-inOut` on both halves; a
 * private **800ms period** (a loop's period, not a duration — ADR-0039), each dot a quarter
 * behind the one before. One curve, one clock: the four dots read one value, so they never drift.
 */
const PERIOD = 800
const QUARTER = PERIOD / 4
const LOW = 0.2

/** The wave's opacity for dot `index` at time `t` (ms). Pure, so the curve is testable. */
export function waveOpacity(t: number, index: number, ease: (x: number) => number): number {
  const phase = (((t - index * QUARTER) % PERIOD) + PERIOD) % PERIOD
  if (phase < QUARTER) return 1 - (1 - LOW) * ease(phase / QUARTER)
  if (phase < PERIOD - QUARTER) return LOW
  return LOW + (1 - LOW) * ease((phase - (PERIOD - QUARTER)) / QUARTER)
}

/** Samples per 200ms half: an eased curve drawn by `interpolate`, which only draws lines. */
const STEPS = 16

/**
 * The PIN's four dots (track B of 10 Dec.) — HIG's passcode dots, Android's PIN dots. Masked, so
 * there is nothing to read, only to count (11 apps of 12 draw dots). Always above the pad, never
 * with the phone's keyboard.
 *
 * **Empty** a 2px `text.subtlest` ring · **typed** a `bg.brandSolid` disc · **refused** red rings
 * and a sentence (`circle-alert` + `bodySm` in `text.error`) · **checking** grey (`text.subtle`)
 * discs under a wave: the green says « yours, go on », the grey « in progress, leave it » (the
 * owner's decision of 10 Dec.). Under reduced motion the discs stay full and still.
 *
 * The slow network's sentences (after 5 s, after 15 s + « Réessayer ») belong to the waiting
 * component the SMS code shares, not to the dots.
 */
export function PinDots({
  filled = 0,
  length = 4,
  invalid = false,
  message = 'Code incorrect.',
  verifying = false,
  label = 'Code PIN',
  testID,
  style,
}: PinDotsProps) {
  const { colors, spacing, radius, borderWidth, motion } = useTheme()
  const reduced = useReducedMotion()
  const clock = useRef(new Animated.Value(0)).current
  const waving = verifying && !invalid && !reduced

  useEffect(() => {
    if (!waving) return
    clock.setValue(0)
    const loop = Animated.loop(Animated.timing(clock, { toValue: PERIOD, duration: PERIOD, easing: Easing.linear, useNativeDriver: loopDriver }))
    loop.start()
    return () => loop.stop()
  }, [waving, clock])

  const opacities = useMemo(() => {
    const ease = Easing.bezier(...motion.easing.inOut)
    const input = Array.from({ length: 4 * STEPS + 1 }, (_, i) => (i * PERIOD) / (4 * STEPS))
    return Array.from({ length }, (_, k) =>
      clock.interpolate({ inputRange: input, outputRange: input.map((t) => waveOpacity(t, k, ease)) }),
    )
  }, [clock, length, motion.easing.inOut])

  const count = Math.max(0, Math.min(length, Math.round(filled)))

  return (
    <View testID={testID} style={[{ alignItems: 'center', gap: spacing.xl }, style]}>
      <View
        accessible
        accessibilityLabel={label}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: length, now: verifying ? length : invalid ? 0 : count }}
        accessibilityState={{ busy: verifying }}
        style={{ flexDirection: 'row', gap: spacing['3xl'] }}
      >
        {Array.from({ length }, (_, i) => {
          const id = testID ? `${testID}-dot-${i}` : undefined
          if (verifying && !invalid) {
            return (
              <Animated.View
                key={i}
                testID={id}
                style={{ width: DOT, height: DOT, borderRadius: radius.pill, backgroundColor: colors.text.subtle, opacity: waving ? opacities[i] : 1 }}
              />
            )
          }
          const full = !invalid && i < count
          return (
            <View
              key={i}
              testID={id}
              style={
                full
                  ? { width: DOT, height: DOT, borderRadius: radius.pill, backgroundColor: colors.bg.brandSolid }
                  : { width: DOT, height: DOT, borderRadius: radius.pill, borderWidth: borderWidth.strong, borderColor: invalid ? colors.border.errorSolid : colors.text.subtlest }
              }
            />
          )
        })}
      </View>
      {invalid ? (
        <View
          testID={testID ? `${testID}-message` : undefined}
          accessible
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          accessibilityLabel={message}
          style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', gap: spacing.sm }}
        >
          {/* The glyph sits in its first line: 2 down, centred on body-sm's 20px line. */}
          <View style={{ paddingTop: spacing.xxs }}>
            <Icon name="circle-alert" size={16} weight={1.5} color={colors.text.error} testID={testID ? `${testID}-glyph` : undefined} />
          </View>
          <Text variant="bodySm" color="error" style={{ maxWidth: MESSAGE, textAlign: 'center' }}>
            {message}
          </Text>
        </View>
      ) : null}
    </View>
  )
}

