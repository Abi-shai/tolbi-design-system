import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

/**
 * What a module has to say (Figma's `Sorte`) — a tint **and** a form, never the tint alone (ADR-0006):
 * - `count` — new things, a figure (1 to 99, then « 99+ »), brand;
 * - `new` — the module itself is new, the word « Nouveau », brand;
 * - `toFix` — something waits for a correction, a pencil, warning;
 * - `failed` — an analysis, a project or a send failed, a triangle, error.
 */
export type IconBadgeKind = 'count' | 'new' | 'toFix' | 'failed'

export interface IconBadgeProps {
  kind: IconBadgeKind
  /** For `count`. Past 99 it reads « 99+ ». */
  count?: number
  /** The word of `new`. */
  newLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** The disc: 24, the ring drawn outside it (Figma's `OUTSIDE` stroke), so the box is 28. */
const DISC = 24
const GLYPH = 16
/** Figma: 7 each side of a figure, 8 of a word — a figure's disc stays round up to two digits. */
const FIGURE_INSET = 7

/** What a screen reader hears — Figma's variant names; a count says what it counts. */
export function iconBadgeLabel({ kind, count = 0, newLabel = 'Nouveau' }: Pick<IconBadgeProps, 'kind' | 'count' | 'newLabel'>) {
  if (kind === 'count') return count > 1 ? `${count > 99 ? '99+' : count} nouveaux` : `${count} nouveau`
  if (kind === 'new') return newLabel
  return kind === 'toFix' ? 'À corriger' : 'Échec'
}

/**
 * The sign on an icon — Material 3's « badge » (a count or a status on an icon), here a module's
 * (Figma « Pastille de module » 73:392). A full disc of 24, ringed 2 in **its tile's ground**, so it
 * reads cut out of the drawing: `bg.default`, or `bg.errorSubtle` for `failed`, the one kind that
 * tints its tile. Words in `labelMdStrong`, glyphs 16 at 1.5, each in its fill's exact ink.
 *
 * It says nothing to a screen reader on its own: the tile it sits on reads it with the module's
 * name (`iconBadgeLabel`).
 */
export function IconBadge({ kind, count = 0, newLabel = 'Nouveau', testID, style }: IconBadgeProps) {
  const { colors, borderWidth, radius, spacing } = useTheme()
  const tone = {
    count: { fill: colors.bg.brandSolid, ink: colors.text.onBrandSolid },
    new: { fill: colors.bg.brandSolid, ink: colors.text.onBrandSolid },
    toFix: { fill: colors.bg.warningSolid, ink: colors.text.onWarningSolid },
    failed: { fill: colors.bg.errorSolid, ink: colors.text.onErrorSolid },
  }[kind]
  const ring = kind === 'failed' ? colors.bg.errorSubtle : colors.bg.default
  const word = kind === 'count' ? (count > 99 ? '99+' : String(count)) : kind === 'new' ? newLabel : null
  const ringWidth = borderWidth.strong

  return (
    <View
      testID={testID}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          height: DISC + 2 * ringWidth,
          minWidth: DISC + 2 * ringWidth,
          borderRadius: radius.pill,
          borderWidth: ringWidth,
          borderColor: ring,
          backgroundColor: tone.fill,
          paddingHorizontal: word === null ? 0 : kind === 'count' ? FIGURE_INSET : spacing.md,
          alignItems: 'center',
          justifyContent: 'center',
          alignSelf: 'flex-start',
        },
        style,
      ]}
    >
      {word !== null ? (
        <Text variant="labelMdStrong" numberOfLines={1} style={{ color: tone.ink }} testID={testID ? `${testID}-text` : undefined}>
          {word}
        </Text>
      ) : (
        <Icon name={kind === 'toFix' ? 'pencil' : 'triangle-alert'} size={GLYPH} weight={1.5} color={tone.ink} />
      )}
    </View>
  )
}
