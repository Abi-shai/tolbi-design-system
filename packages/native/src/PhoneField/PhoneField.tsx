import { forwardRef, useState } from 'react'
import { Pressable, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'
import { Text } from '../Text/Text'
import { Icon } from '../Icon/Icon'
import { Flag } from '../Flag/Flag'
import type { FlagCode } from '../Flag/registry'
import { useFormField } from '../FormField/context'
import { fieldBox, fieldText } from '../internal/fieldBox'

/** The country the number belongs to. The list it is chosen from is the screen's sheet. */
export interface PhoneCountry {
  /** ISO 3166-1 alpha-2, for the flag. */
  code: FlagCode | (string & {})
  /** « +221 ». */
  dialCode: string
  /** « Sénégal » — read with the dial code, since the flag is a picture. */
  name: string
}

export interface PhoneFieldProps
  extends Omit<TextInputProps, 'style' | 'value' | 'defaultValue' | 'onChangeText' | 'editable' | 'readOnly' | 'keyboardType'> {
  country: PhoneCountry
  /** A press on the country: the screen opens « Choisir le pays ». Without it, the country is fixed. */
  onCountryPress?: () => void
  /** The number's digits, without the dial code and without spaces. */
  value: string
  /** The digits only. A number filled with its dial code (the system's autofill) loses it. */
  onChangeText?: (digits: string) => void
  /**
   * How the number is grouped on screen, and how many digits it has. Figma draws `[2, 3, 2, 2]`
   * (« 77 206 10 56 », a Senegalese mobile); the screen passes its country's.
   */
  groups?: readonly number[]
  disabled?: boolean
  /** The country's accessible hint. */
  countryHint?: string
  style?: StyleProp<ViewStyle>
}

/** Figma: 12 between the country, the rule and the number; 8 inside the country. */
const GAP = 12
/** The chevron is a sign beside a label, 16 at 1.5 (« Épaisseur » of the chevrons). */
const CHEVRON = 16
/** A disabled field's flag: a picture has no disabled ink, so Figma fades it to half. */
const FLAG_DISABLED = 0.5

/** « 772061056 » with [2, 3, 2, 2] → « 77 206 10 56 ». */
export function groupDigits(digits: string, groups: readonly number[]): string {
  const parts: string[] = []
  let at = 0
  for (const size of groups) {
    if (at >= digits.length) break
    parts.push(digits.slice(at, at + size))
    at += size
  }
  return parts.join(' ')
}

/**
 * A phone number (Figma « Champ téléphone » 153:633, track A of 9 Dec.) — the web's `PhoneField`.
 * **One box**: the country and the number are one answer. At the start the country — `Flag`, the
 * dial code in `labelLgStrong`, a 16 chevron — which opens the screen's « Choisir le pays » sheet;
 * a 1px rule cuts the box from top to bottom; then the number, grouped (« 77 206 10 56 »), on the
 * phone keypad.
 *
 * The box is `TextField`'s (56, the brand contour on focus, the whole box red in error, the
 * system's disabled), and like it, it draws its box only — the label, hint and the error that says
 * what to do (« Numéro incomplet : il faut 9 chiffres. ») are the `FormField`'s.
 */
export const PhoneField = forwardRef<TextInput, PhoneFieldProps>(function PhoneField(
  {
    country,
    onCountryPress,
    value,
    onChangeText,
    groups = [2, 3, 2, 2],
    disabled: own = false,
    countryHint = 'Choisir le pays',
    placeholder = '77 123 45 67',
    style,
    onFocus,
    onBlur,
    accessibilityLabel,
    accessibilityHint,
    testID,
    ...input
  },
  ref,
) {
  const theme = useTheme()
  const { colors, spacing, control, borderWidth } = theme
  const field = useFormField()
  const disabled = own || Boolean(field?.disabled)
  const invalid = Boolean(field?.invalid)
  const [focused, setFocused] = useState(false)
  const { box, inset } = fieldBox(theme, { active: focused, invalid, disabled })
  const press = usePressVeil(disabled || !onCountryPress)
  const max = groups.reduce((sum, n) => sum + n, 0)
  const digits = value.replace(/\D/g, '').slice(0, max)
  const shown = groupDigits(digits, groups)

  const change = (text: string) => {
    let next = text.replace(/\D/g, '')
    // Filled with its dial code (« +221 77 … »): the code is the country's, not the number's.
    const dial = country.dialCode.replace(/\D/g, '')
    if (next.length > max && next.startsWith(dial)) next = next.slice(dial.length)
    // A space was erased: it stands for the digit before it.
    if (next === digits && text.length < shown.length) next = digits.slice(0, -1)
    next = next.slice(0, max)
    if (next !== digits) onChangeText?.(next)
  }

  return (
    <View
      testID={testID ? `${testID}-box` : undefined}
      style={[
        box,
        { height: control.height.lg, paddingHorizontal: inset(spacing.xl), flexDirection: 'row', alignItems: 'center', gap: GAP },
        style,
      ]}
    >
      <Pressable
        testID={testID ? `${testID}-country` : undefined}
        onPress={onCountryPress}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        disabled={disabled || !onCountryPress}
        accessibilityRole="button"
        accessibilityLabel={`${country.name} ${country.dialCode}`}
        accessibilityHint={onCountryPress ? countryHint : undefined}
        accessibilityState={{ disabled }}
        // The country is 24 high in a 56 box: its target takes the box's height.
        hitSlop={{ top: spacing.xl, bottom: spacing.xl, left: spacing.xl, right: spacing.sm }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
      >
        <Flag code={country.code} testID={testID ? `${testID}-flag` : undefined} style={{ opacity: disabled ? FLAG_DISABLED : 1 }} />
        <Text variant="labelLgStrong" color={disabled ? 'disabled' : 'default'} testID={testID ? `${testID}-dial` : undefined}>
          {country.dialCode}
        </Text>
        <Icon
          name="chevron-down"
          size={CHEVRON}
          weight={1.5}
          color={disabled ? colors.text.disabled : colors.text.subtle}
          testID={testID ? `${testID}-chevron` : undefined}
        />
        <PressVeil opacity={press.opacity} radius={control.radius.sm} outset={{ x: spacing.sm, y: spacing.md }} testID={testID ? `${testID}-country-veil` : undefined} />
      </Pressable>
      <View
        testID={testID ? `${testID}-rule` : undefined}
        style={{
          width: borderWidth.default,
          alignSelf: 'stretch',
          backgroundColor: disabled ? colors.border.disabled : colors.border.default,
        }}
      />
      <TextInput
        ref={ref}
        testID={testID}
        {...input}
        value={shown}
        onChangeText={change}
        placeholder={placeholder}
        editable={!disabled}
        readOnly={disabled}
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
        accessibilityLabel={accessibilityLabel ?? field?.label}
        accessibilityHint={accessibilityHint ?? field?.description}
        accessibilityState={{ disabled }}
        placeholderTextColor={disabled ? colors.text.disabled : colors.text.placeholder}
        cursorColor={colors.border.brandSolid}
        selectionColor={colors.border.brandSolid}
        onFocus={(e) => {
          setFocused(true)
          onFocus?.(e)
        }}
        onBlur={(e) => {
          setFocused(false)
          onBlur?.(e)
        }}
        style={[fieldText(theme, { disabled }), { flex: 1 }]}
      />
    </View>
  )
})
