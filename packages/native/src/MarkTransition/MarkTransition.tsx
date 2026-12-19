import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Animated, type StyleProp, type ViewStyle } from 'react-native'
import { curve, nativeDriver } from '../internal/motion'
import { useReducedMotion } from '../internal/useReducedMotion'
import { useTheme } from '../theme/ThemeProvider'

export interface MarkTransitionProps {
  /** Whether the mark is there. Turning it off plays the exit, then unmounts. */
  show: boolean
  /**
   * Play the entrance on mount too. Off by default: a mark that is already there when the screen
   * opens confirms nothing, so it does not stamp (history does not replay). A component that knows
   * the mark has just been earned — a step completed — turns it on.
   */
  appear?: boolean
  children: ReactNode
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * A mark that confirms an action — a check, a radio's dot, a completed step (ADR-0023, ported in
 * ADR-0265). It stamps in from `motion.scale.mark` (60 %) while fading in over `quick` on
 * `easing.out`, and leaves over `exit` on `easing.in`: smaller and faster than a surface, because
 * a mark confirms where a surface arrives. It scales from its own centre.
 *
 * Under reduced motion it only fades: the scale is the movement, the fade is what it says.
 */
export function MarkTransition({ show, appear = false, children, testID, style }: MarkTransitionProps) {
  const { motion } = useTheme()
  const reduced = useReducedMotion()
  const [rendered, setRendered] = useState(show)
  const last = useRef(children)
  if (show) last.current = children
  const p = useRef(new Animated.Value(show && !appear ? 1 : 0)).current
  const first = useRef(true)

  useEffect(() => {
    const mounting = first.current
    first.current = false
    // There on mount and not asked to stamp: already in place, nothing to play.
    if (mounting && (!show || !appear)) return
    if (show) {
      setRendered(true)
      Animated.timing(p, { toValue: 1, duration: motion.duration.quick, easing: curve(motion.easing.out), useNativeDriver: nativeDriver }).start()
    } else {
      Animated.timing(p, { toValue: 0, duration: motion.duration.exit, easing: curve(motion.easing.in), useNativeDriver: nativeDriver }).start(
        ({ finished }) => finished && setRendered(false),
      )
    }
  }, [show, p, motion])

  if (!rendered && !show) return null
  const scale = p.interpolate({ inputRange: [0, 1], outputRange: [motion.scale.mark, 1] })
  return (
    <Animated.View testID={testID} style={[{ opacity: p, transform: reduced ? [] : [{ scale }] }, style]}>
      {show ? children : last.current}
    </Animated.View>
  )
}
