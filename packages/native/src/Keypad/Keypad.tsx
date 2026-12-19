import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { KeypadKey } from '../KeypadKey/KeypadKey'

export interface KeypadProps {
  /** A digit was pressed. */
  onDigit?: (digit: string) => void
  /** « Effacer » was pressed. */
  onDelete?: () => void
  /**
   * The code has left to be checked: the whole pad dims to 40 % and no key answers — a key under
   * the finger drops its pressed ground at once (`KeypadKey`).
   */
  disabled?: boolean
  /** The erase key's accessible name. */
  deleteLabel?: string
  /** A short tick on each press — Android only (`KeypadKey`). */
  haptics?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Pavé numérique » 165:933: twelve places, 1–9, then an empty place, 0, « Effacer ». */
const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
] as const

/** The dimmed pad of a check in progress (Figma: « pavé à 40 % »). An opacity, not a colour. */
const DIMMED = 0.4

/**
 * The PIN's keypad, drawn in the app (track B of 10 Dec.) — HIG's passcode keypad, Material's
 * dialpad. The same on every phone, whatever keyboard is installed: a third-party keyboard could
 * record the PIN, suggest it or copy it, and its keys move. There is no text field, so nothing is
 * typed anywhere the system could keep: a grid of twelve `KeypadKey`s, 8 apart, 328 × 232, set in
 * the screen's foot.
 *
 * **Never for the SMS code** — there, the phone's own keyboard offers the code it received
 * (`VerificationCode`).
 *
 * The pad holds no value: it says which key was pressed, and the screen (with `PinDots`) keeps the
 * code.
 */
export function Keypad({ onDigit, onDelete, disabled = false, deleteLabel, haptics, testID, style }: KeypadProps) {
  const { spacing } = useTheme()
  const key = (digit: string) => (
    <KeypadKey
      key={digit}
      digit={digit}
      disabled={disabled}
      haptics={haptics}
      onPress={() => onDigit?.(digit)}
      testID={testID ? `${testID}-${digit}` : undefined}
    />
  )
  const row = { flexDirection: 'row', gap: spacing.md } as const

  return (
    <View testID={testID} style={[{ gap: spacing.md, alignSelf: 'center', opacity: disabled ? DIMMED : 1 }, style]}>
      {ROWS.map((digits) => (
        <View key={digits[0]} style={row}>
          {digits.map(key)}
        </View>
      ))}
      <View style={row}>
        <KeypadKey kind="empty" />
        {key('0')}
        <KeypadKey
          kind="delete"
          disabled={disabled}
          haptics={haptics}
          deleteLabel={deleteLabel}
          onPress={() => onDelete?.()}
          testID={testID ? `${testID}-delete` : undefined}
        />
      </View>
    </View>
  )
}
