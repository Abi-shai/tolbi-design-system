import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'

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
 */
export function ProgressBar({ steps, done, surface = 'default', accessibilityLabel, testID, style }: ProgressBarProps) {
  const { colors, radius, spacing } = useTheme()
  const count = Math.max(1, Math.round(Number.isFinite(steps) ? steps : 1))
  const reached = Math.min(count, Math.max(0, Math.round(Number.isFinite(done) ? done : 0)))
  const header = surface === 'header'
  // On the header's band (`bg.header`, green online, grey offline): the band's ink, `text.onBrandSolid`,
  // and that ink at 30 % for what is still to do (Figma's own opacity). The band stays dark in both
  // modes, so its ink does too. It was `inverse` on `bg.inverse` until the header got its own band.
  const ink = header ? colors.text.onBrandSolid : colors.bg.brandSolid
  const todo = header ? colors.text.onBrandSolid : colors.bg.neutral
  const todoOpacity = header ? 0.3 : 1

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: count, now: reached, text: `${reached} sur ${count}` }}
      style={[{ flexDirection: 'row', gap: spacing.xs, height: HEIGHT }, style]}
    >
      {Array.from({ length: count }, (_, i) => (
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
      ))}
    </View>
  )
}
