import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { Avatar, type AvatarHue } from '../Avatar/Avatar'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

export interface AccountCardProps {
  /** The account's person. */
  name: string
  /** The number, masked as the product writes it (« +221 77 ••• •• 56 »). */
  phone: string
  /** Two letters for the avatar. */
  initials: string
  /** The person's own hue, stable for the account. */
  hue?: AvatarHue
  /** Their role and organisation (« Agent terrain · Coopérative de Thiès »), when known. */
  role?: string
  /** The way to another account. Default « Changer ». */
  actionLabel?: string
  onAction?: () => void
  /** The action cannot be taken now (a code is being checked): it fades to 40 %, the card stays. */
  disabled?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Carte du compte » 219:10048: 14 above and below — 74 high with two lines. */
const INSET_Y = 14
/** Figma's own opacity for the unavailable action. */
const DISABLED_OPACITY = 0.4

/**
 * Whose account this is, on the PIN return screen (Figma « Carte du compte » 219:10048) — a card in
 * Material 3's sense; HIG has no name for it. A white block of its own, `radius.block`: avatar 40,
 * the name in `labelLgStrong`, the masked number and the role under it in `bodySm` `text-subtle`,
 * and « Changer » at the end in `labelMdStrong` `text-brand`.
 *
 * The action is its words alone — not a `Button` `text`, which always carries a chevron and would
 * say « elsewhere » where this one says « someone else ». Its target reaches 48 high through
 * `hitSlop`; pressed, it takes `text-brand-hover`.
 */
export function AccountCard({
  name,
  phone,
  initials,
  hue = 'pink',
  role,
  actionLabel = 'Changer',
  onAction,
  disabled = false,
  testID,
  style,
}: AccountCardProps) {
  const { colors, spacing, radius, control, typography } = useTheme()
  // The words are 20 high; the target grows to a control's 48 around them.
  const slop = (control.height.md - (typography.labelMdStrong.lineHeight ?? 0)) / 2
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)

  return (
    <View
      testID={testID}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.lg,
          paddingVertical: INSET_Y,
          paddingHorizontal: spacing.xl,
          borderRadius: radius.block,
          backgroundColor: colors.bg.default,
        },
        style,
      ]}
    >
      <Avatar initials={initials} hue={hue} size={40} testID={id('avatar')} />
      <View style={{ flex: 1, gap: spacing.xxs }}>
        <Text variant="labelLgStrong" color="default" testID={id('name')}>
          {name}
        </Text>
        <Text variant="bodySm" color="subtle" testID={id('phone')}>
          {phone}
        </Text>
        {role ? (
          <Text variant="bodySm" color="subtle" testID={id('role')}>
            {role}
          </Text>
        ) : null}
      </View>
      <Pressable
        testID={id('action')}
        onPress={onAction}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        hitSlop={{ top: slop, bottom: slop, left: spacing.md, right: spacing.md }}
        style={{ opacity: disabled ? DISABLED_OPACITY : 1 }}
      >
        {({ pressed }) => (
          <Text variant="labelMdStrong" color={pressed ? 'brandHover' : 'brand'} testID={id('action-label')}>
            {actionLabel}
          </Text>
        )}
      </Pressable>
    </View>
  )
}
