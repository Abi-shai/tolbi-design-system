import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Button } from '../Button/Button'
import type { IconName } from '../Icon/registry'
import { useSafeInsets } from '../internal/useSafeInsets'
import { ScrollFade } from '../ScrollFade/ScrollFade'
import { useTheme } from '../theme/ThemeProvider'

export interface ActionFooterAction {
  label: string
  onPress: () => void
  icon?: IconName
  disabled?: boolean
  loading?: boolean
  loadingLabel?: string
}

/**
 * The weight of the footer's first button: `primary` as a rule; `neutral` when the action is
 * secondary on its screen (« Faire une collecte » while one is under way); `danger` when the action
 * destroys, wanted. The second button is always neutral.
 */
export type ActionFooterEmphasis = 'primary' | 'neutral' | 'danger'

export interface ActionFooterProps {
  action: ActionFooterAction
  /** The second choice, under the first. */
  secondaryAction?: ActionFooterAction
  emphasis?: ActionFooterEmphasis
  /**
   * Content scrolls under the footer: the end fade stands above it. The product reads it off the
   * scroll position; off, the footer meets the content with no fade.
   */
  fade?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * Figma « Pied d’actions » 12:325: 12 above, 14 at the sides, 26 under — plus the home bar's room,
 * read from the app's `SafeAreaProvider` (0 inside a `BottomSheet`, which already pays it).
 */
const INSET_X = 14
const INSET_BOTTOM = 26

const VARIANT = { primary: 'primary', neutral: 'secondary', danger: 'danger' } as const

/**
 * The actions fixed at the foot of a page or a bottom sheet — **the only** such component (Figma
 * « Pied d’actions » 12:325, 10 Dec.), the web `Dialog`'s foot; Material 3's docked toolbar carries
 * icons, not this. An opaque `mobile/ground` (what scrolls under it is not seen through), no rule,
 * and the end `ScrollFade` above it while content passes under.
 *
 * One button: the action, full width, `lg`. Two: the main one **on top**, the second choice under
 * it in `secondary` (white and bordered, `Button`'s own, never restyled). No footer at all when a
 * touch is enough. The 26 under the buttons are Figma's; the phone's home-indicator inset is the
 * product's to add, from its safe area.
 */
export function ActionFooter({ action, secondaryAction, emphasis = 'primary', fade = true, testID, style }: ActionFooterProps) {
  const { colors, spacing } = useTheme()
  const safe = useSafeInsets()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const button = (a: ActionFooterAction, variant: 'primary' | 'secondary' | 'danger', part: string) => (
    <Button
      label={a.label}
      onPress={a.onPress}
      icon={a.icon}
      disabled={a.disabled}
      loading={a.loading}
      loadingLabel={a.loadingLabel}
      variant={variant}
      size="lg"
      fullWidth
      testID={id(part)}
    />
  )

  return (
    <View
      testID={testID}
      style={[
        {
          gap: spacing.lg,
          paddingTop: spacing.lg,
          paddingHorizontal: INSET_X,
          paddingBottom: INSET_BOTTOM + safe.bottom,
          backgroundColor: colors.bg.ground,
        },
        style,
      ]}
    >
      <ScrollFade edge="end" visible={fade} testID={id('fade')} style={{ bottom: '100%' }} />
      {button(action, VARIANT[emphasis], 'action')}
      {secondaryAction ? button(secondaryAction, 'secondary', 'secondary') : null}
    </View>
  )
}
