import { useState } from 'react'
import { Platform, Pressable, Vibration, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { Text } from '../Text/Text'
import { Icon } from '../Icon/Icon'

/** `digit` a number · `delete` the key that erases the last one · `empty` the place left bottom-left. */
export type KeypadKeyKind = 'digit' | 'delete' | 'empty'

export interface KeypadKeyProps {
  kind?: KeypadKeyKind
  /** The digit the key writes, and its name for a screen reader. `kind="digit"` only. */
  digit?: string
  onPress?: (event: GestureResponderEvent) => void
  /**
   * The key ignores the touch. The pad passes it while a code is being checked — and dims itself
   * to 40 %: the key does not dim alone, so a pad never shows one key greyer than its neighbours.
   */
  disabled?: boolean
  /** The erase key's name for a screen reader — it shows a glyph, not a word. */
  deleteLabel?: string
  /** A short vibration under the finger (default on). Android only — see the component. */
  haptics?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Touche du pavé » 165:932 — a key, 104 × 52. A geometry, not a scale. */
const KEY = { width: 104, height: 52 }
/** « Une vibration courte »: the shortest the motor renders as a tick, not a buzz. */
const TICK = 10

/**
 * One key of the PIN pad — the « keypad » of HIG's passcode screen and of Material's dialer.
 *
 * A **rounded rectangle**, not a disc (the owner's decision of 10 Dec.): radius 12, the fields' own
 * (`radius.surface`), white on the grey page. The digit is `headingLg`. **Pressed** takes
 * `bg.neutralStrong` for the time of the touch, and a short vibration. The **erase** key has no
 * ground at rest — Lucide `delete`, the keyboards' erase key, never an arrow, which would say
 * « back » — and takes the same ground when pressed. **Empty** is the place bottom-left: the
 * key's box, nothing in it, nothing to touch, nothing to read.
 *
 * The vibration is **Android only**: iOS's `Vibration` ignores the duration and buzzes for about
 * 400ms, a buzz under every digit. On iOS it waits for a haptic engine (`expo-haptics`), which the
 * kit does not carry. The app declares `android.permission.VIBRATE` (tolbi-os already does).
 */
export function KeypadKey({
  kind = 'digit',
  digit,
  onPress,
  disabled = false,
  deleteLabel = 'Effacer',
  haptics = true,
  testID,
  style,
}: KeypadKeyProps) {
  const { colors, radius } = useTheme()
  const [pressed, setPressed] = useState(false)
  const box: ViewStyle = { width: KEY.width, height: KEY.height, borderRadius: radius.surface, alignItems: 'center', justifyContent: 'center' }

  if (kind === 'empty') {
    return (
      <View
        testID={testID}
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[box, style]}
      />
    )
  }

  const rest = kind === 'delete' ? 'transparent' : colors.bg.default
  const down = pressed && !disabled

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      onPressIn={() => {
        setPressed(true)
        if (haptics && Platform.OS === 'android') Vibration.vibrate(TICK)
      }}
      onPressOut={() => setPressed(false)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={kind === 'delete' ? deleteLabel : digit}
      accessibilityState={{ disabled }}
      style={[box, { backgroundColor: down ? colors.bg.neutralStrong : rest }, style]}
    >
      {kind === 'delete' ? (
        <Icon name="delete" size={24} weight={2} color={colors.text.default} testID={testID ? `${testID}-glyph` : undefined} />
      ) : (
        <Text variant="headingLg" color="default" accessible={false}>
          {digit}
        </Text>
      )}
    </Pressable>
  )
}
