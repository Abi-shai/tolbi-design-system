import { useLayoutEffect, useRef, useState } from 'react'
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { curve } from '../internal/motion'
import { useReducedMotion } from '../internal/useReducedMotion'

/** `default` on a card or a page · `header` on the top app bar's band (Figma « Surface=En-tête »). */
export type ProgressBarSurface = 'default' | 'header'

export interface ProgressBarProps {
  /** How many steps the work has (Figma « Progression », 56:878, draws 8 and hides the rest). */
  steps: number
  /** How many are done, 0 to `steps`. Clamped. */
  done: number
  surface?: ProgressBarSurface
  /** What the bar measures (« Étapes de la livraison »), read with « 3 sur 8 ». */
  accessibilityLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** 6 high, curved at half its height, steps 4 apart — Figma's « Segment de progression ». */
const HEIGHT = 6

/**
 * How far a sequence of steps has gone (HIG « progress bar », Material 3 « linear progress
 * indicator »), always **segmented**: the mobile Figma draws no other form. A quantity that is not a
 * count of steps (2,4 ha of 3) is a figure on the screen, not a bar. A wait without a measure is the
 * `Attente` pattern.
 *
 * A step reached after mount **fills from its start** over `process` on `easing.out` — the web bar's
 * width transition (ADR-0265); a step undone empties the same way. One value runs from the old count
 * to the new, so two steps reached at once fill one after the other inside the same duration. Under
 * reduced motion the fill fades in place. At rest each piece is one flat colour, as before.
 */
export function ProgressBar({ steps, done, surface = 'default', accessibilityLabel, testID, style }: ProgressBarProps) {
  const { colors, radius, spacing, motion } = useTheme()
  const count = Math.max(1, Math.round(Number.isFinite(steps) ? steps : 1))
  const reached = Math.min(count, Math.max(0, Math.round(Number.isFinite(done) ? done : 0)))
  const header = surface === 'header'
  // On the header's band (`bg.header`, green online, grey offline): the band's ink, `text.onBrandSolid`,
  // and that ink at 30 % for what is still to do (Figma's own opacity). The band stays dark in both
  // modes, so its ink does too. It was `inverse` on `bg.inverse` until the header got its own band.
  const ink = header ? colors.text.onBrandSolid : colors.bg.brandSolid
  const todo = header ? colors.text.onBrandSolid : colors.bg.neutral
  const todoOpacity = header ? 0.3 : 1
  const reduced = useReducedMotion()
  // The count the pieces show, and — while it travels — where it came from.
  const [from, setFrom] = useState<number | null>(null)
  const settled = useRef(reached)
  const fill = useRef(new Animated.Value(reached)).current
  // Before paint, or the new count shows flat for one frame before it travels.
  useLayoutEffect(() => {
    if (reached === settled.current) return
    const start = settled.current
    settled.current = reached
    setFrom(start)
    fill.setValue(start)
    // The width is a layout value: the JS driver, the one that can move it.
    Animated.timing(fill, { toValue: reached, duration: motion.duration.process, easing: curve(motion.easing.out), useNativeDriver: false }).start(
      ({ finished }) => finished && setFrom(null),
    )
  }, [reached, fill, motion])
  const lo = from === null ? reached : Math.min(from, reached)
  const hi = from === null ? reached : Math.max(from, reached)

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: count, now: reached, text: `${reached} sur ${count}` }}
      style={[{ flexDirection: 'row', gap: spacing.xs, height: HEIGHT }, style]}
    >
      {Array.from({ length: count }, (_, i) =>
        i >= lo && i < hi ? (
          // Travelling: the piece's ground, and its fill growing (or shrinking) from the start.
          <View key={i} style={{ flex: 1, height: HEIGHT, borderRadius: radius.pill, overflow: 'hidden' }}>
            <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: todo, opacity: todoOpacity }} />
            <Animated.View
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: 0,
                borderRadius: radius.pill,
                backgroundColor: ink,
                width: reduced ? '100%' : fill.interpolate({ inputRange: [i, i + 1], outputRange: ['0%', '100%'], extrapolate: 'clamp' }),
                opacity: reduced ? fill.interpolate({ inputRange: [i, i + 1], outputRange: [0, 1], extrapolate: 'clamp' }) : 1,
              }}
            />
          </View>
        ) : (
          <View
            key={i}
            style={{
              flex: 1,
              height: HEIGHT,
              borderRadius: radius.pill,
              backgroundColor: i < reached ? ink : todo,
              opacity: i < reached ? 1 : todoOpacity,
            }}
          />
        ),
      )}
    </View>
  )
}
