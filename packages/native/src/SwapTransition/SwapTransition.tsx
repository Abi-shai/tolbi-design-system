import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native'
import { curve, nativeDriver } from '../internal/motion'
import { useTheme } from '../theme/ThemeProvider'

export interface SwapTransitionProps {
  /** What is shown. A new key hands over to the new children; the same key just re-renders them. */
  swapKey: string | number
  /**
   * `sequence` (default): out, then in — the two states rarely share a height, so overlapping them
   * would make the container jump. `overlap`: the two cross in the same box, for a thing whose box
   * never changes and that must never be absent — a position on a map.
   */
  mode?: 'sequence' | 'overlap'
  children: ReactNode
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * One thing handed over to another in the same place (ADR-0026, ported in ADR-0265): a wait's
 * words at 5 s and 15 s, a step's marker, a band's state. An effect, not a move — the opacity
 * crosses over `quick` on `easing.out`, so reduced motion keeps it as it is. Nothing plays on the
 * first render: what is there when the screen opens is not a change.
 *
 * In `sequence` the leaver goes before the arriver comes (`quick` each, the two back to back — why
 * they are quick). In `overlap` they cross together, the leaver laid over the arriver.
 */
export function SwapTransition({ swapKey, mode = 'sequence', children, testID, style }: SwapTransitionProps) {
  const { motion } = useTheme()
  const [shown, setShown] = useState(swapKey)
  const [leaver, setLeaver] = useState<ReactNode>(null)
  const current = useRef(children)
  const inOpacity = useRef(new Animated.Value(1)).current
  const outOpacity = useRef(new Animated.Value(1)).current
  const settled = shown === swapKey
  if (settled) current.current = children

  // Before paint: in `overlap` the arriver is already in the tree, and must not show for one frame at full opacity.
  useLayoutEffect(() => {
    if (swapKey === shown) return
    const fade = (v: Animated.Value, toValue: number) =>
      Animated.timing(v, { toValue, duration: motion.duration.quick, easing: curve(motion.easing.out), useNativeDriver: nativeDriver })
    if (mode === 'overlap') {
      setLeaver(current.current)
      setShown(swapKey)
      outOpacity.setValue(1)
      inOpacity.setValue(0)
      Animated.parallel([fade(outOpacity, 0), fade(inOpacity, 1)]).start(({ finished }) => finished && setLeaver(null))
      return
    }
    // Nothing was there (a line that did not exist yet): nothing to see leave, so the arrival is not kept waiting.
    if (current.current == null || current.current === false) {
      setShown(swapKey)
      inOpacity.setValue(0)
      fade(inOpacity, 1).start()
      return
    }
    fade(inOpacity, 0).start(({ finished }) => {
      if (!finished) return
      setShown(swapKey)
      fade(inOpacity, 1).start()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [swapKey])

  return (
    <View testID={testID} style={style}>
      <Animated.View style={{ opacity: inOpacity }}>{settled || mode === 'overlap' ? children : current.current}</Animated.View>
      {leaver !== null ? (
        <Animated.View
          pointerEvents="none"
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: outOpacity }}
        >
          {leaver}
        </Animated.View>
      ) : null}
    </View>
  )
}
