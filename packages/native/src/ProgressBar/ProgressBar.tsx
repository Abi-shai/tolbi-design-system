import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'

/** `default` on a card or a page · `inverse` in the page header, white on its dark ground. */
export type ProgressBarSurface = 'default' | 'inverse'

export interface ProgressBarProps {
  /** Percent, 0 to 100 — the web `ProgressBar`'s unit. Clamped. */
  value: number
  /**
   * Cuts the track into steps (Figma « Progression », 56:878): a step is done once `value` has
   * reached its share. Absent, one continuous track.
   */
  steps?: number
  surface?: ProgressBarSurface
  /** What the bar measures (« Étapes de la livraison »), read with its value. */
  accessibilityLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** 6 high, curved at half its height, steps 4 apart — Figma's « Segment de progression ». */
const HEIGHT = 6

/**
 * How far something has gone (HIG « progress bar », Material 3 « linear progress indicator »).
 * Determinate only: a wait without a measure is the `Attente` pattern, not a bar.
 */
export function ProgressBar({ value, steps, surface = 'default', accessibilityLabel, testID, style }: ProgressBarProps) {
  const { colors, radius, spacing } = useTheme()
  const pct = Math.round(Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0)))
  const inverse = surface === 'inverse'
  // On `bg.inverse`: its exact partner, `text.onInverse` (ADR-0009), and that ink at 30 % for what is
  // still to do (Figma's own opacity). Not white — the inverse ground flips with the mode (ADR-0029),
  // so white vanished on the light ground dark mode inverts to.
  const done = inverse ? colors.text.onInverse : colors.bg.brandSolid
  const todo = inverse ? colors.text.onInverse : colors.bg.neutral
  const todoOpacity = inverse ? 0.3 : 1
  const piece = { height: HEIGHT, borderRadius: radius.pill }

  const count = steps && steps > 0 ? Math.round(steps) : 0
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: pct }}
      style={[{ flexDirection: 'row', gap: count ? spacing.xs : 0, height: HEIGHT }, style]}
    >
      {count ? (
        Array.from({ length: count }, (_, i) => {
          const reached = pct >= Math.round(((i + 1) / count) * 100)
          return (
            <View
              key={i}
              style={[piece, { flex: 1, backgroundColor: reached ? done : todo, opacity: reached ? 1 : todoOpacity }]}
            />
          )
        })
      ) : (
        <View style={[piece, { flex: 1, overflow: 'hidden' }]}>
          <View style={[piece, { position: 'absolute', left: 0, right: 0, backgroundColor: todo, opacity: todoOpacity }]} />
          <View style={[piece, { width: `${pct}%`, backgroundColor: done }]} />
        </View>
      )}
    </View>
  )
}
