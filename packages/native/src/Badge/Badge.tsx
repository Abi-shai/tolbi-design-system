import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

/** A role: what state a thing is in (ADR-0009). The tone picks the tint, the ink and the glyph. */
export type BadgeTone = 'success' | 'warning' | 'error' | 'neutral' | 'brand'

/** An identity: which kind a thing is (ADR-0010). A dot of the hue and the word in plain ink. */
export type BadgeColor = 'blue' | 'blue-light' | 'blue-gray' | 'indigo' | 'orange' | 'pink' | 'purple'

/** `sm` 24 in a list row · `md` 28 at the head of a record (Figma « Ligne », « En-tête »). */
export type BadgeSize = 'sm' | 'md'

export interface BadgeProps {
  label: string
  /** A status. Ignored when `color` is set. */
  tone?: BadgeTone
  /** A category. Wins over `tone`: a category never looks like a status. */
  color?: BadgeColor
  size?: BadgeSize
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * A tone never carries the meaning alone (ADR-0006): it picks the glyph as it picks the ink —
 * the web `StatusRow`'s pairs. `neutral` and `brand` state no verdict, so they carry none.
 */
const glyphs: Partial<Record<BadgeTone, IconName>> = {
  success: 'circle-check',
  warning: 'triangle-alert',
  error: 'circle-x',
}

const hues = {
  blue: 'blue',
  'blue-light': 'blueLight',
  'blue-gray': 'blueGray',
  indigo: 'indigo',
  orange: 'orange',
  pink: 'pink',
  purple: 'purple',
} as const

/**
 * A status or a category in a word (Figma « Badge », 31:509). Not Material's « Badge », which is
 * a count on an icon: this is the pattern neither guide names, under the name both kits use.
 */
export function Badge({ label, tone = 'neutral', color, size = 'sm', testID, style }: BadgeProps) {
  const { colors, display, spacing, radius, controlPadding } = useTheme()
  const md = size === 'md'

  if (color) {
    const dot = md ? 10 : 8
    return (
      <View
        testID={testID}
        style={[{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxs, alignSelf: 'flex-start' }, style]}
      >
        {/* Decorative 500 in both modes, as the web's dot (ADR-0010's categorical clause). */}
        <View style={{ width: dot, height: dot, borderRadius: radius.pill, backgroundColor: display[hues[color]][500] }} />
        <Text variant={md ? 'labelLg' : 'labelMd'} color="default" numberOfLines={1}>
          {label}
        </Text>
      </View>
    )
  }

  const pair = {
    success: { bg: colors.bg.successSubtle, ink: colors.text.onSuccessSubtle },
    warning: { bg: colors.bg.warningSubtle, ink: colors.text.onWarningSubtle },
    error: { bg: colors.bg.errorSubtle, ink: colors.text.onErrorSubtle },
    neutral: { bg: colors.bg.neutral, ink: colors.text.default },
    brand: { bg: colors.bg.brandSubtle, ink: colors.text.onBrandSubtle },
  }[tone]
  const glyph = glyphs[tone]
  // 2 × 10 is the 24px control's padding — the badge is that control's height.
  const end = md ? spacing.lg : controlPadding.xs.paddingHorizontal
  return (
    <View
      testID={testID}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.xs,
          paddingVertical: spacing.xxs,
          // The glyph's side is 2 tighter: its circle reads as further in than a letter.
          paddingLeft: glyph ? end - spacing.xxs : end,
          paddingRight: end,
          borderRadius: radius.pill,
          backgroundColor: pair.bg,
          alignSelf: 'flex-start',
        },
        style,
      ]}
    >
      {glyph ? <Icon name={glyph} size={md ? 16 : 14} weight={1.5} color={pair.ink} /> : null}
      <Text variant={md ? 'labelLgStrong' : 'labelMdStrong'} style={{ color: pair.ink }} numberOfLines={1}>
        {label}
      </Text>
    </View>
  )
}
