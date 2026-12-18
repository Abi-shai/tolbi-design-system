import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { useTheme, type Theme } from '../theme/ThemeProvider'

/** `md` 40 at the head of a row · `lg` 56 at the head of a card · `xl` 72, round, a result or an empty state. */
export type IconTileSize = 'md' | 'lg' | 'xl'

/** A result's tone — `xl` only. The tone picks the ground, the ink AND the glyph (ADR-0006). */
export type IconTileTone = 'neutral' | 'success' | 'error' | 'warning'

interface Common {
  /** Names the tile for a screen reader. Absent, it is decoration — the text beside it says what. */
  label?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

export type IconTileProps = Common &
  (
    | { size?: 'md' | 'lg'; icon: IconName; tone?: never }
    | { size: 'xl'; tone?: 'neutral'; icon: IconName }
    // A toned tile draws its tone's glyph: a tone never carries meaning alone, and never a wrong glyph.
    | { size: 'xl'; tone: Exclude<IconTileTone, 'neutral'>; icon?: never }
  )

const BOX: Record<IconTileSize, number> = { md: 40, lg: 56, xl: 72 }
const GLYPH: Record<IconTileSize, 20 | 24 | 32> = { md: 20, lg: 24, xl: 32 }
const TONE_GLYPH = { success: 'circle-check', error: 'circle-x', warning: 'triangle-alert' } as const

function paint({ colors }: Theme, tone: IconTileTone) {
  switch (tone) {
    case 'success': return { ground: colors.bg.successSubtle, ink: colors.text.onSuccessSubtle }
    case 'error': return { ground: colors.bg.errorSubtle, ink: colors.text.onErrorSubtle }
    case 'warning': return { ground: colors.bg.warningSubtle, ink: colors.text.onWarningSubtle }
    // text-subtle, not subtlest: on bg-neutral the subtlest grey is a smudge.
    default: return { ground: colors.bg.neutral, ink: colors.text.subtle }
  }
}

/**
 * An icon set in a tile, to say **what** a thing is (Figma « Tuile d'icône » 273:4406). Neither
 * guide names it: HIG and Material 3 both draw a leading icon in a container without a name.
 *
 * `md` and `lg` are **always neutral**: the tile says « what », never « how is it going ». Never a
 * colour per category — a coloured square is an organisation (`Avatar shape="square"`). `xl` is
 * round and the only size with a tone, for results and empty states.
 */
export function IconTile(props: IconTileProps) {
  const { size = 'md', label, testID, style } = props
  const tone: IconTileTone = props.size === 'xl' ? (props.tone ?? 'neutral') : 'neutral'
  const theme = useTheme()
  const p = paint(theme, tone)
  const box = BOX[size]
  const name: IconName = tone === 'neutral' ? (props.icon as IconName) : TONE_GLYPH[tone]
  const a11y = label
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: label }
    : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const }

  return (
    <View
      testID={testID}
      {...a11y}
      style={[
        {
          width: box,
          height: box,
          // A square tile curves at a quarter of its side — 10 at 40, 14 at 56 — the organisation's
          // own rule (Avatar), so the two square things in a row share one curve family.
          borderRadius: size === 'xl' ? theme.radius.pill : box / 4,
          backgroundColor: p.ground,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <Icon name={name} size={GLYPH[size]} weight={2} color={p.ink} />
    </View>
  )
}
