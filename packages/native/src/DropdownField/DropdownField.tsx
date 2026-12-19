import { Pressable, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'
import { Text } from '../Text/Text'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { Flag } from '../Flag/Flag'
import type { FlagCode } from '../Flag/registry'
import { useFormField } from '../FormField/context'
import { fieldBox } from '../internal/fieldBox'

/** `list` opens a sheet of choices (a chevron) · `date` opens a calendar (a calendar). */
export type DropdownFieldKind = 'list' | 'date'

export interface DropdownFieldProps {
  /** The chosen value, as it reads. Absent, the placeholder. */
  value?: string
  placeholder?: string
  kind?: DropdownFieldKind
  /** A glyph at the start (a crop, a place, a person, an organisation). Not with `flag`. */
  icon?: IconName
  /** A country's flag at the start, in place of a glyph. */
  flag?: FlagCode
  /** The sheet or the calendar it opened is showing: the brand contour, the chevron turned. */
  open?: boolean
  onPress?: (event: GestureResponderEvent) => void
  disabled?: boolean
  accessibilityLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

const GLYPH = 20

/**
 * A field one chooses in — Material 3's « exposed dropdown menu », HIG's « pop-up button »; the
 * web's `InputDropdown` / `DatePicker`. Figma « Liste déroulante » 153:705: **the same box as the
 * text field**, but a touch opens a choice instead of a keyboard. The value, or « Choisir… » in
 * `text-placeholder`; a glyph or a `Flag` at the start; at the end a `chevron-down` (a bottom
 * sheet of choice rows, a search at its head past 8 options) or a `calendar` (a date).
 *
 * **Open** is the brand contour and the chevron turned up, in `text-brand`. The component opens
 * nothing itself: the product shows the sheet or the calendar and passes `open` while it stands.
 * The label, hint and error are the `FormField`'s.
 */
export function DropdownField({
  value,
  placeholder = 'Choisir…',
  kind = 'list',
  icon,
  flag,
  open = false,
  onPress,
  disabled: own = false,
  accessibilityLabel,
  testID,
  style,
}: DropdownFieldProps) {
  const theme = useTheme()
  const { colors, spacing, control } = theme
  const field = useFormField()
  const disabled = own || Boolean(field?.disabled)
  const invalid = Boolean(field?.invalid)
  const { box, inset } = fieldBox(theme, { active: open, invalid, disabled })
  const press = usePressVeil(disabled)
  const lead = disabled ? colors.text.disabled : colors.text.subtle
  const end = disabled ? colors.text.disabled : open ? colors.text.brand : colors.text.subtle

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      disabled={disabled}
      accessibilityRole="combobox"
      accessibilityLabel={accessibilityLabel ?? field?.label}
      accessibilityHint={field?.description}
      accessibilityValue={value ? { text: value } : undefined}
      accessibilityState={{ expanded: open, disabled }}
      style={[
        box,
        { height: control.height.lg, paddingHorizontal: inset(spacing.xl), flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
        style,
      ]}
    >
      {flag ? (
        <Flag code={flag} testID={testID ? `${testID}-flag` : undefined} />
      ) : icon ? (
        <Icon name={icon} size={GLYPH} weight={2} color={lead} testID={testID ? `${testID}-icon` : undefined} />
      ) : null}
      <Text
        testID={testID ? `${testID}-text` : undefined}
        variant="bodyLg"
        color={disabled ? 'disabled' : value ? 'default' : 'placeholder'}
        numberOfLines={1}
        style={{ flex: 1 }}
      >
        {value || placeholder}
      </Text>
      <View testID={testID ? `${testID}-end` : undefined} style={kind === 'list' && open ? { transform: [{ rotate: '180deg' }] } : undefined}>
        {kind === 'date' ? (
          <Icon name="calendar" size={GLYPH} weight={2} color={end} testID={testID ? `${testID}-glyph` : undefined} />
        ) : (
          <Icon name="chevron-down" size={GLYPH} weight={1.5} color={end} testID={testID ? `${testID}-glyph` : undefined} />
        )}
      </View>
      <PressVeil opacity={press.opacity} radius={control.radius.md} outset={{ x: Number(box.borderWidth), y: Number(box.borderWidth) }} testID={testID ? `${testID}-veil` : undefined} />
    </Pressable>
  )
}
