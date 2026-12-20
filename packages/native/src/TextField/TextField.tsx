import { forwardRef, useState } from 'react'
import { Pressable, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'
import { Text } from '../Text/Text'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { useFormField } from '../FormField/context'
import { fieldBox, fieldText } from '../internal/fieldBox'

/** A button at the box's end: the password's eye, the GPS target. Named, since it shows a glyph. */
export interface TextFieldAction {
  icon: IconName
  label: string
  onPress: () => void
}

export interface TextFieldProps extends Omit<TextInputProps, 'style' | 'editable' | 'readOnly'> {
  /** A glyph at the box's start that says what is typed (a place, a person). */
  icon?: IconName
  /** A unit after the value (ha, kg, FCFA) — text, not a choice. */
  unit?: string
  /** A button at the end. Not with `readOnly`, whose lock takes the place. */
  action?: TextFieldAction
  /** The value is shown, not changed: a lock at the end. The label stays as it is. */
  readOnly?: boolean
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

/** Between the box's parts (Figma: 10 — control padding, not layout rhythm, ADR-0013). */
const GAP = 10
const GLYPH = 20

/**
 * A field one writes in — HIG's and Material 3's « text field », the web's `InputField`. Figma
 * « Champ de saisie » 152:690 (track B of 9 Dec.): **one box for every type** — a glyph at the
 * start, a unit, or a button at the end. 56 high, `bodyLg`; the placeholder is an example
 * (« Ex. Awa »), never the field's name, which is the `FormField`'s label.
 *
 * A keyboard brings its defaults: `email-address` and `url` are never capitalised nor corrected, a
 * phone number offers the system's autofill. A prop the product passes always wins.
 *
 * It draws its box only: the label, hint and error are the `FormField`'s, read through
 * `useFormField()` — the label names the input, the hint or the error describes it, the error
 * turns the contour red. Outside a field it still works, named by `accessibilityLabel`.
 */
/** The defaults a keyboard implies (adoption, 20 Dec.: the app set them by hand on every e-mail field). */
const KEYBOARD_DEFAULTS: Partial<Record<NonNullable<TextInputProps['keyboardType']>, Partial<TextInputProps>>> = {
  'email-address': { autoCapitalize: 'none', autoCorrect: false, autoComplete: 'email', textContentType: 'emailAddress' },
  'phone-pad': { autoCorrect: false, autoComplete: 'tel', textContentType: 'telephoneNumber' },
  'number-pad': { autoCorrect: false },
  'decimal-pad': { autoCorrect: false },
  numeric: { autoCorrect: false },
  url: { autoCapitalize: 'none', autoCorrect: false, textContentType: 'URL' },
}

export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  { icon, unit, action, readOnly = false, disabled: own = false, style, onFocus, onBlur, accessibilityLabel, accessibilityHint, testID, ...input },
  ref,
) {
  const theme = useTheme()
  const { colors, spacing, control, radius } = theme
  const field = useFormField()
  const disabled = own || Boolean(field?.disabled)
  const press = usePressVeil(disabled)
  const invalid = Boolean(field?.invalid)
  const [focused, setFocused] = useState(false)
  const { box, inset } = fieldBox(theme, { active: focused && !readOnly, invalid, disabled })
  const ink = disabled ? colors.text.disabled : colors.text.subtle

  return (
    <View
      testID={testID ? `${testID}-box` : undefined}
      style={[
        box,
        { height: control.height.lg, paddingHorizontal: inset(spacing.xl), flexDirection: 'row', alignItems: 'center', gap: GAP },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={GLYPH} weight={2} color={ink} testID={testID ? `${testID}-icon` : undefined} /> : null}
      <TextInput
        ref={ref}
        testID={testID}
        // What a keyboard implies, set before the product's props so any of them can still say otherwise:
        // an address or a number is never capitalised nor corrected, and the system may fill it in.
        {...KEYBOARD_DEFAULTS[input.keyboardType ?? 'default']}
        {...input}
        editable={!disabled && !readOnly}
        readOnly={readOnly || disabled}
        accessibilityLabel={accessibilityLabel ?? field?.label}
        accessibilityHint={accessibilityHint ?? ([unit, field?.description].filter(Boolean).join('. ') || undefined)}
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
      {unit ? (
        <Text testID={testID ? `${testID}-unit` : undefined} variant="bodyLg" color={disabled ? 'disabled' : 'subtle'} accessible={false}>
          {unit}
        </Text>
      ) : null}
      {readOnly ? (
        <Icon name="lock" size={GLYPH} weight={1.5} color={colors.text.subtlest} testID={testID ? `${testID}-lock` : undefined} />
      ) : action ? (
        <Pressable
          testID={testID ? `${testID}-action` : undefined}
          onPress={action.onPress}
          onPressIn={press.onPressIn}
          onPressOut={press.onPressOut}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={action.label}
          // The glyph is 20 in Figma's layout; its target reaches 44 without moving it.
          hitSlop={spacing.lg}
        >
          <Icon name={action.icon} size={GLYPH} weight={2} color={ink} />
          <PressVeil opacity={press.opacity} radius={radius.pill} outset={{ x: spacing.md, y: spacing.md }} testID={testID ? `${testID}-action-veil` : undefined} />
        </Pressable>
      ) : null}
    </View>
  )
})
