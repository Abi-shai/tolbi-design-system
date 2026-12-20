import { View, type GestureResponderHandlers, type StyleProp, type ViewStyle } from 'react-native'
import { Button } from '../Button/Button'
import { IconButton } from '../IconButton/IconButton'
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
  /**
   * The object the title is about, under it (« Urée · Étape 1 sur 3 ») — track A of 20 Dec.: named
   * where the question is read. `bodySm` `text.subtle`; the ✕ stays on the title's line.
   */
  description?: string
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

/** Figma « En-tête de feuille » 186:1317: a 56 line, the handle 32 × 4 in 20. */
const LINE = 56
const HANDLE_ZONE = 20
const HANDLE = { width: 32, height: 4 }
/** Figma's 40 % on text-subtlest — Material's onSurfaceVariant handle. */
const HANDLE_OPACITY = 0.4

/**
 * The header of **every** bottom sheet — one version, always a title (Figma « En-tête de feuille »
 * 186:1317). Material 3's drag handle over a title row; HIG's grabber. A 56 line: the title in
 * `headingMd` `text-strong` on the left, the ✕ on the right — the kit's `IconButton` `standard` (`x`
 * at 2.5, round 48, no ground), the same gesture as a page's back. Level 2 puts `arrow-left` before
 * the title.
 *
 * An optional sentence under the title names its object (`description`, `bodySm` `text.subtle`); the
 * line then grows, the ✕ staying on the title's line.
 *
 * An optional action — a `Button` `text` `sm` between the title and the ✕ — does not close the sheet.
 * The handle is a gesture of the app, not of the phone: it works with three-button navigation and
 * with gestures alike.
 */
export function BottomSheetHeader({
  title,
  description,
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
  const { colors, spacing, radius, control, typography } = useTheme()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const target = (icon: IconName, label: string, onPress: () => void, part: string) => (
    <IconButton testID={id(part)} icon={icon} label={label} onPress={onPress} />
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
          // With a sentence under the title, the line grows and the controls stay on the title's line.
          alignItems: description ? 'flex-start' : 'center',
          gap: spacing.xs,
          ...(description ? { minHeight: LINE } : { height: LINE }),
          paddingVertical: spacing.xs,
          paddingRight: spacing.xs,
          paddingLeft: onBack ? spacing.xs : spacing.xl,
        }}
      >
        {onBack ? target('arrow-left', backLabel, onBack, 'back') : null}
        <View
          testID={id('heading')}
          style={{
            flex: 1,
            gap: spacing.xxs,
            // The title centred on the 48 controls beside it, as without a sentence.
            paddingTop: description ? (control.height.md - typography.headingMd.lineHeight) / 2 : 0,
          }}
        >
          <Text variant="headingMd" color="strong" numberOfLines={1} accessibilityRole="header" testID={id('title')}>
            {title}
          </Text>
          {description ? (
            <Text variant="bodySm" color="subtle" testID={id('description')}>
              {description}
            </Text>
          ) : null}
        </View>
        {action ? <Button variant="text" size="sm" label={action.label} onPress={action.onPress} testID={id('action')} /> : null}
        {target('x', closeLabel, onClose, 'close')}
      </View>
    </View>
  )
}
