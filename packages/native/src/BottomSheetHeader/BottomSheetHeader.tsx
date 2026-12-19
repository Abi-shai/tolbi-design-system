import { Pressable, View, type GestureResponderHandlers, type StyleProp, type ViewStyle } from 'react-native'
import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

/** A secondary action that does not close the sheet (« Effacer », « Tout choisir »). */
export interface BottomSheetHeaderAction {
  label: string
  onPress: () => void
}

export interface BottomSheetHeaderProps {
  /** What the sheet asks or shows — always there. */
  title: string
  onClose: () => void
  closeLabel?: string
  /** Level 2 — inside a sub-choice: a back arrow before the title, which returns one level. */
  onBack?: () => void
  backLabel?: string
  action?: BottomSheetHeaderAction
  /**
   * The drag handle, on every sheet that can be dragged; off only on one that cannot. It never
   * replaces the ✕, which stays the visible way out and TalkBack's.
   */
  handle?: boolean
  handleLabel?: string
  /** The handle's double tap for a screen reader (Material: double tap closes). Default `onClose`. */
  onHandleActivate?: () => void
  /** The sheet's drag gesture, laid over the handle and the title's line. */
  panHandlers?: GestureResponderHandlers
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « En-tête de feuille » 186:1317: a 56 line, 48 targets, the handle 32 × 4 in 20. */
const LINE = 56
const TARGET = 48
const GLYPH = 24
const HANDLE_ZONE = 20
const HANDLE = { width: 32, height: 4 }
/** Figma's 40 % on text-subtlest — Material's onSurfaceVariant handle. */
const HANDLE_OPACITY = 0.4

/**
 * The header of **every** bottom sheet — one version, always a title (Figma « En-tête de feuille »
 * 186:1317). Material 3's drag handle over a title row; HIG's grabber. A 56 line: the title in
 * `headingMd` `text-strong` on the left, the ✕ on the right — the `x` glyph at 2.5 in a 48 target with
 * no ground, the same gesture as a page's back. Level 2 puts `arrow-left` before the title.
 *
 * An optional action — a `Button` `text` `sm` between the title and the ✕ — does not close the sheet.
 * The handle is a gesture of the app, not of the phone: it works with three-button navigation and
 * with gestures alike.
 */
export function BottomSheetHeader({
  title,
  onClose,
  closeLabel = 'Fermer',
  onBack,
  backLabel = 'Retour',
  action,
  handle = true,
  handleLabel = 'Poignée de la feuille',
  onHandleActivate,
  panHandlers,
  testID,
  style,
}: BottomSheetHeaderProps) {
  const { colors, spacing, radius } = useTheme()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const target = (icon: IconName, label: string, onPress: () => void, part: string) => (
    <Pressable
      testID={id(part)}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{ width: TARGET, height: TARGET, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' }}
    >
      <Icon name={icon} size={GLYPH} weight={2.5} color={colors.text.strong} />
    </Pressable>
  )

  return (
    <View testID={testID} {...panHandlers} style={[{ alignItems: 'stretch' }, style]}>
      {handle ? (
        <View
          testID={id('handle')}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={handleLabel}
          accessibilityActions={[{ name: 'activate' }]}
          onAccessibilityAction={() => (onHandleActivate ?? onClose)()}
          style={{ height: HANDLE_ZONE, alignItems: 'center', justifyContent: 'center' }}
        >
          <View
            testID={id('handle-bar')}
            style={{ ...HANDLE, borderRadius: radius.pill, backgroundColor: colors.text.subtlest, opacity: HANDLE_OPACITY }}
          />
        </View>
      ) : null}
      <View
        testID={id('line')}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.xs,
          height: LINE,
          paddingVertical: spacing.xs,
          paddingRight: spacing.xs,
          paddingLeft: onBack ? spacing.xs : spacing.xl,
        }}
      >
        {onBack ? target('arrow-left', backLabel, onBack, 'back') : null}
        <Text variant="headingMd" color="strong" numberOfLines={1} accessibilityRole="header" style={{ flex: 1 }} testID={id('title')}>
          {title}
        </Text>
        {action ? <Button variant="text" size="sm" label={action.label} onPress={action.onPress} testID={id('action')} /> : null}
        {target('x', closeLabel, onClose, 'close')}
      </View>
    </View>
  )
}
