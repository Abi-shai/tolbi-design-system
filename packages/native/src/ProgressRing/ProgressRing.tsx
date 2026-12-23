import { useLayoutEffect, useRef } from 'react'
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import { useTheme } from '../theme/ThemeProvider'
import { curve } from '../internal/motion'
import { useReducedMotion } from '../internal/useReducedMotion'

/** `pending` waits its turn · `progress` is on its way · `done` is on the phone. */
export type ProgressRingState = 'pending' | 'progress' | 'done'

export interface ProgressRingProps {
  state: ProgressRingState
  /** How far, 0 to 1, while `progress`. Clamped; ignored otherwise. */
  value?: number
  /** What it measures (« Données géospatiales »), read with the percentage. */
  accessibilityLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * One ring, one size: the box of a glyph (24). Figma draws the ring at Ø24 in a 28 frame while it
 * downloads (734:6622) and at Ø21 in a 24 frame once done (« Jauge circulaire 100 % », 926:384); the
 * code keeps the second, so the ring does not change size when it finishes (ADR-0268).
 */
const BOX = 24
const STROKE = 3
const R = (BOX - STROKE) / 2
const C = 2 * Math.PI * R
/** The waiting ring: the track's line, thinner (Figma's 2). */
const PENDING_STROKE = 2
/** The stop in the middle: 8, curved 1.5 (Figma's vector). */
const STOP = 8
/** The check of the finished ring, Figma's vector at (8, 9.8). */
const CHECK = 'M8 12.3 L10.8 15.1 L16 9.8'

const AnimatedCircle = Animated.createAnimatedComponent(Circle)

/**
 * How far a download has gone, in a circle (HIG « progress indicator », Material 3 « circular
 * progress indicator ») — Figma's « progression circulaire » (734:6622) and « Jauge circulaire »
 * (926:384). A track of `bg.neutral` 3 thick, and over it the arc in `text.brand` from twelve o'clock,
 * clockwise, round-capped; a stop of 8 in the middle while it runs. Waiting, the track's line alone in
 * `text.subtlest`, 2 thick. Done, the whole ring in `text.brand` with a check.
 *
 * It is a measure, not a control: the stop in its middle is the sign of a download running, as on iOS,
 * but the way to stop it is the row's « Supprimer du téléphone ». A new value **travels** from the one
 * shown over `process` on `easing.out` — ProgressBar's motion (ADR-0265); under reduced motion it is
 * placed.
 */
export function ProgressRing({ state, value = 0, accessibilityLabel, testID, style }: ProgressRingProps) {
  const { colors, motion } = useTheme()
  const reduced = useReducedMotion()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const shown = state === 'done' ? 1 : state === 'progress' ? Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0)) : 0
  const fraction = useRef(new Animated.Value(shown)).current
  const settled = useRef(shown)

  // Before paint, or the new value shows for a frame before it travels.
  useLayoutEffect(() => {
    if (shown === settled.current) return
    settled.current = shown
    if (reduced) {
      fraction.setValue(shown)
      return
    }
    // From where the arc is now, not from the last settled value: progress comes often.
    Animated.timing(fraction, { toValue: shown, duration: motion.duration.process, easing: curve(motion.easing.out), useNativeDriver: false }).start()
  }, [shown, reduced, fraction, motion])

  const percent = Math.round(shown * 100)

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: percent, text: `${percent} %` }}
      style={[{ width: BOX, height: BOX }, style]}
    >
      <Svg width={BOX} height={BOX}>
        {state === 'pending' ? (
          <Circle testID={id('pending')} cx={BOX / 2} cy={BOX / 2} r={R} fill="none" stroke={colors.text.subtlest} strokeWidth={PENDING_STROKE} />
        ) : (
          <>
            <Circle testID={id('track')} cx={BOX / 2} cy={BOX / 2} r={R} fill="none" stroke={colors.bg.neutral} strokeWidth={STROKE} />
            {/* A round cap draws a dot at 0: nothing is shown until something has come. */}
            {shown > 0 ? (
              <AnimatedCircle
                testID={id('arc')}
                cx={BOX / 2}
                cy={BOX / 2}
                r={R}
                fill="none"
                stroke={colors.text.brand}
                strokeWidth={STROKE}
                strokeLinecap={state === 'done' ? 'butt' : 'round'}
                strokeDasharray={`${C} ${C}`}
                strokeDashoffset={fraction.interpolate({ inputRange: [0, 1], outputRange: [C, 0] })}
                transform={`rotate(-90 ${BOX / 2} ${BOX / 2})`}
              />
            ) : null}
            {state === 'progress' ? (
              <Rect testID={id('stop')} x={(BOX - STOP) / 2} y={(BOX - STOP) / 2} width={STOP} height={STOP} rx={1.5} fill={colors.text.brand} />
            ) : (
              <Path testID={id('check')} d={CHECK} fill="none" stroke={colors.text.brand} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            )}
          </>
        )}
      </Svg>
    </View>
  )
}
