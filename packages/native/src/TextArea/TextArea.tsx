import { forwardRef, useEffect, useState } from 'react'
import { TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { Text } from '../Text/Text'
import { useFormField } from '../FormField/context'
import { fieldBox, fieldText } from '../internal/fieldBox'

export interface TextAreaProps extends Omit<TextInputProps, 'style' | 'multiline' | 'editable'> {
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

/** Three lines of `bodyLg` and the padding: the box is never shorter (Figma: 120). */
const MIN_HEIGHT = 120

/**
 * A field for a few sentences — the web's `TextareaInputField`; HIG's « text view », Material's
 * multi-line text field. Figma « Zone de texte » 154:658: the text field's box, **at least 120
 * high** (three lines), growing with the text; 16 all round.
 *
 * **The counter exists only with a limit** (`maxLength`): « 12 / 500 », `bodySm`, at the foot's
 * end — written by the `FormField`, which puts it beside the hint or the error and turns it red
 * with the error. Alone, the area writes it under itself.
 */
export const TextArea = forwardRef<TextInput, TextAreaProps>(function TextArea(
  { disabled: own = false, maxLength, value, defaultValue, onChangeText, onFocus, onBlur, accessibilityLabel, accessibilityHint, testID, style, ...input },
  ref,
) {
  const theme = useTheme()
  const { colors, spacing } = theme
  const field = useFormField()
  const disabled = own || Boolean(field?.disabled)
  const invalid = Boolean(field?.invalid)
  const [focused, setFocused] = useState(false)
  const [typed, setTyped] = useState((value ?? defaultValue ?? '').length)
  const length = value !== undefined ? value.length : typed
  const counter = maxLength ? `${length} / ${maxLength}` : null
  const { box, inset } = fieldBox(theme, { active: focused, invalid, disabled })
  const setCounter = field?.setCounter

  useEffect(() => {
    if (!setCounter) return
    setCounter(counter)
    return () => setCounter(null)
  }, [setCounter, counter])

  const area = (
    <View testID={testID ? `${testID}-box` : undefined} style={[box, { minHeight: MIN_HEIGHT, padding: inset(spacing.xl) }, field || !counter ? style : undefined]}>
      <TextInput
        ref={ref}
        testID={testID}
        {...input}
        multiline
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        editable={!disabled}
        accessibilityLabel={accessibilityLabel ?? field?.label}
        accessibilityHint={accessibilityHint ?? field?.description}
        accessibilityState={{ disabled }}
        placeholderTextColor={disabled ? colors.text.disabled : colors.text.placeholder}
        cursorColor={colors.border.brandSolid}
        selectionColor={colors.border.brandSolid}
        textAlignVertical="top"
        onChangeText={(next) => {
          setTyped(next.length)
          onChangeText?.(next)
        }}
        onFocus={(e) => {
          setFocused(true)
          onFocus?.(e)
        }}
        onBlur={(e) => {
          setFocused(false)
          onBlur?.(e)
        }}
        style={[fieldText(theme, { disabled, multiline: true }), { flex: 1 }]}
      />
    </View>
  )

  if (field || !counter) return area
  return (
    <View style={[{ gap: spacing.sm }, style]}>
      {area}
      <Text testID={testID ? `${testID}-counter` : undefined} variant="bodySm" color={disabled ? 'disabled' : 'subtle'} style={{ alignSelf: 'flex-end' }}>
        {counter}
      </Text>
    </View>
  )
})
