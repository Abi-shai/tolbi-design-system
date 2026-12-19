import { useLayoutEffect, useRef, useState } from 'react'
import { Animated } from 'react-native'
import { curve } from './motion'

/**
 * A colour that **turns** rather than cuts when its state changes (ADR-0265): a band going grey
 * offline, a gauge going from « en cours » to « terminé ». An effect, not a move, so reduced motion
 * keeps it. At rest it is the plain colour string — what was there on mount, and what a test reads;
 * only while it turns is it an interpolation, on the JS driver (a colour is not a transform).
 */
export function useFadedColor(color: string, duration: number, easing: readonly number[]): string | Animated.AnimatedInterpolation<string> {
  const [from, setFrom] = useState<string | null>(null)
  const shown = useRef(color)
  const p = useRef(new Animated.Value(1)).current
  useLayoutEffect(() => {
    if (color === shown.current) return
    setFrom(shown.current)
    shown.current = color
    p.setValue(0)
    Animated.timing(p, { toValue: 1, duration, easing: curve(easing), useNativeDriver: false }).start(({ finished }) => finished && setFrom(null))
  }, [color, duration, easing, p])
  if (from === null || from === color) return color
  return p.interpolate({ inputRange: [0, 1], outputRange: [from, color] })
}
