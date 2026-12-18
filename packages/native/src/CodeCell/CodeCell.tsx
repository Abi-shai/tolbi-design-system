import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { Text } from '../Text/Text'

export interface CodeCellProps {
  /** The digit in this cell. Its presence is the filled state — never declared. */
  digit?: string
  /** The next digit goes here: a 2px brand contour and the cursor. */
  active?: boolean
  /** The code was refused: a 2px red contour. The row has emptied — the product clears `digit`. */
  invalid?: boolean
  /**
   * The code has left to be checked: the system's disabled (ground and contour), but the digit
   * stays readable in `text.subtle` — it is the moment one compares it with the SMS.
   */
  disabled?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Case de code » 164:940 — a cell, 48 wide; its height is a large control's (56). */
const WIDTH = 48
/** The cursor: 2 × 28, a text caret at the digit's size. */
const CURSOR = { width: 2, height: 28 }

/**
 * One cell of a code received by SMS (track A of 10 Dec.) — the web's `VerificationCodeInputField`
 * cell, and what Android's and iOS's one-time-code fields draw per digit.
 *
 * The digit is **in clear**, `metricLg`: one checks what was copied from the SMS, and no app of the
 * benchmark masks it (a PIN is the opposite — see `PinDots`).
 *
 * **A mark, not a field.** The row that holds the cells owns one hidden `TextInput` — the keyboard,
 * paste, the SMS autofill (`textContentType="oneTimeCode"` / `autoComplete="sms-otp"`) and the
 * accessible name — and draws these cells from its value. So the cell is hidden from assistive
 * technologies, as `RadioButton` is.
 *
 * Disabled outweighs invalid, invalid outweighs active.
 */
export function CodeCell({ digit, active = false, invalid = false, disabled = false, testID, style }: CodeCellProps) {
  const { colors, radius, borderWidth, control } = useTheme()
  const contour = disabled
    ? colors.border.disabled
    : invalid
      ? colors.border.errorSolid
      : active
        ? colors.border.brandSolid
        : colors.border.default
  const strong = !disabled && (invalid || active)
  const caret = active && !disabled && !invalid

  return (
    <View
      testID={testID}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          width: WIDTH,
          height: control.height.lg,
          borderRadius: radius.surface,
          borderWidth: strong ? borderWidth.strong : borderWidth.default,
          borderColor: contour,
          backgroundColor: disabled ? colors.bg.disabled : colors.bg.default,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      {digit ? (
        <Text testID={testID ? `${testID}-digit` : undefined} variant="metricLg" color={disabled ? 'subtle' : 'default'}>
          {digit}
        </Text>
      ) : caret ? (
        <View testID={testID ? `${testID}-cursor` : undefined} style={{ ...CURSOR, backgroundColor: colors.border.brandSolid }} />
      ) : null}
    </View>
  )
}
