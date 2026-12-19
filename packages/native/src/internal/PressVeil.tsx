import { useRef } from 'react'
import { Animated, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { curve, nativeDriver } from './motion'

/**
 * The press's answer (ADR-0265, filmed track A): **one veil, the same everywhere** — the one
 * `IconButton` and the rows already wore. It comes in over `instant` (50) and leaves over `quick`
 * (100), so a tap too short to see still shows: a state switch would last as long as the finger.
 * Not a ripple (Android's own, imitated on iOS) and nothing that moves — an opacity, so reduced
 * motion keeps it as it is.
 *
 * `usePressVeil` gives the `Pressable` its two handlers; `PressVeil` draws it over the element,
 * clipped to the element's curve. A disabled element is never veiled.
 */
export function usePressVeil(disabled = false) {
  const { motion } = useTheme()
  const opacity = useRef(new Animated.Value(0)).current
  const to = (toValue: number, duration: number) =>
    Animated.timing(opacity, { toValue, duration, easing: curve(motion.easing.default), useNativeDriver: nativeDriver }).start()
  return {
    opacity,
    onPressIn: () => {
      if (!disabled) to(1, motion.duration.instant)
    },
    onPressOut: () => to(0, motion.duration.quick),
  }
}

export interface PressVeilProps {
  opacity: Animated.Value
  /** The element's curve, so the veil never shows past it. */
  radius?: number
  /** Another veil than `bg.veilHover` — a header's white one, say. */
  color?: string
  /** How far the veil reaches past the element (a text link's ground, a glyph's circle). */
  outset?: { x?: number; y?: number }
  testID?: string
  style?: StyleProp<ViewStyle>
}

export function PressVeil({ opacity, radius = 0, color, outset, testID, style }: PressVeilProps) {
  const { colors } = useTheme()
  const x = outset?.x ?? 0
  const y = outset?.y ?? 0
  return (
    <Animated.View
      testID={testID}
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        { position: 'absolute', top: -y, bottom: -y, left: -x, right: -x, borderRadius: radius, backgroundColor: color ?? colors.bg.veilHover, opacity },
        style,
      ]}
    />
  )
}
