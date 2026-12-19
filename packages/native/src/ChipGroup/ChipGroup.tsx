import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Chip } from '../Chip/Chip'
import { useTheme } from '../theme/ThemeProvider'

export interface ChipOption<T extends string = string> {
  value: T
  label: string
}

export interface ChipGroupProps<T extends string = string> {
  options: readonly ChipOption<T>[]
  /** `null` while nothing is chosen. */
  value: T | null
  onChange: (value: T) => void
  /** The group's name, read before its chips — the field's label (« Passage »). */
  accessibilityLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * A row of `Chip`s, one chosen at a time (Figma section 54, track A) — a radio group. The chips sit
 * 8 apart and wrap onto a second line rather than scroll. In a form it goes in a `FormField`, which
 * carries the label.
 */
export function ChipGroup<T extends string = string>({ options, value, onChange, accessibilityLabel, testID, style }: ChipGroupProps<T>) {
  const { spacing } = useTheme()
  return (
    <View
      testID={testID}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }, style]}
    >
      {options.map((option) => (
        <Chip
          key={option.value}
          testID={testID ? `${testID}-${option.value}` : undefined}
          label={option.label}
          selected={option.value === value}
          onPress={() => option.value !== value && onChange(option.value)}
        />
      ))}
    </View>
  )
}
