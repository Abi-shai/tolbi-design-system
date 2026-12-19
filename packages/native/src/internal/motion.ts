import { Animated, Easing, Platform } from 'react-native'
import type { Theme } from '../theme/ThemeProvider'

/**
 * The phone's motion grammar (ADR-0265): **what travels takes a spring, what changes takes a
 * duration.** A thumb, a sheet, a knob — anything whose *place* moves — uses `motion.spring`, so
 * it keeps its speed when the user changes their mind mid-travel (a duration restarts from rest,
 * which is the jolt filmed on track A). A colour, an opacity, a mark keeps the SaaS's durations
 * and curves.
 */

export type SpringName = keyof Theme['motion']['spring']

/** A token curve, `[a, b, c, d]`, as an `Easing`. */
export const curve = (c: readonly number[]) => Easing.bezier(c[0], c[1], c[2], c[3])

/**
 * The native driver where one exists. On the web Animated falls back to JS for a timing anyway,
 * but asks for it with a warning on every start.
 */
export const nativeDriver = Platform.OS !== 'web'

/**
 * A travel to `toValue` on one of the kit's springs. `velocity` is in units per **second** — a
 * PanResponder's `vy` is per millisecond, so a drag passes `vy * 1000`. The spring is at rest
 * within half a unit: on a length that is half a pixel, which no one sees settle.
 *
 * Do not `stop()` a travel before starting the next one on the same value: Animated hands the
 * running spring's velocity to the new one only if it is still running — stopped, the next
 * travel starts from rest, and the jolt is back.
 */
export function travel(
  value: Animated.Value,
  toValue: number,
  spring: Theme['motion']['spring'][SpringName],
  { useNativeDriver, velocity }: { useNativeDriver: boolean; velocity?: number },
) {
  return Animated.spring(value, {
    toValue,
    ...spring,
    velocity,
    useNativeDriver,
    restDisplacementThreshold: 0.5,
    restSpeedThreshold: 0.5,
  })
}
