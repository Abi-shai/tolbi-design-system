import { forwardRef, useState, type ForwardedRef } from 'react'
import { TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native'
import { IconButton } from '../IconButton/IconButton'
import { fieldBox, fieldText } from '../internal/fieldBox'
import { useTheme } from '../theme/ThemeProvider'

export interface ComposerProps
  extends Omit<TextInputProps, 'style' | 'value' | 'onChangeText' | 'multiline' | 'editable' | 'placeholder'> {
  value: string
  onChangeText: (text: string) => void
  /** What to write here — the product's words (« Posez votre question »). It names the field too. */
  placeholder: string
  /** Sends the text, trimmed. The composer does not clear itself: the product moves the text into the thread. */
  onSend: (text: string) => void
  /**
   * The microphone, while the box is empty — and the stop, while `recording`. Absent, an empty box
   * shows send, off.
   */
  onRecord?: () => void
  /** A voice note is being recorded: the disc shows a stop square. */
  recording?: boolean
  disabled?: boolean
  sendLabel?: string
  recordLabel?: string
  stopLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Track A of 20 Dec.: a 52 box, its disc 44 inside, 4 from the edge; it grows to 5 lines, then scrolls. */
const MIN_HEIGHT = 52
const DISC_INSET = 4
const MAX_LINES = 5

/**
 * The box one writes a message in, and the one action beside the words — a chat's composer (the xAI
 * assistant). Track A of 20 Dec.: **the disc inside the box**, one object, as ChatGPT, Gemini and
 * WhatsApp draw it. The field's box (white, its contour brand on focus) curved at half its height,
 * the text `bodyMd`; it grows from one line to five, then scrolls. The disc is `IconButton filled sm`:
 * **the glyph says the state** — `mic` while the box is empty (`onRecord`), `arrow-up` once there is
 * text, `square` while `recording`; off without text nor microphone.
 *
 * It does not clear itself: `onSend` gives the text, trimmed, and the product empties `value` once it
 * has taken it (and puts it back if sending fails). The placeholder names the field.
 */
export const Composer = forwardRef(function Composer(
  {
    value,
    onChangeText,
    placeholder,
    onSend,
    onRecord,
    recording = false,
    disabled = false,
    sendLabel = 'Envoyer',
    recordLabel = 'Envoyer un vocal',
    stopLabel = 'Arrêter',
    onFocus,
    onBlur,
    accessibilityLabel,
    testID,
    style,
    ...input
  }: ComposerProps,
  ref: ForwardedRef<TextInput>,
) {
  const theme = useTheme()
  const { typography, spacing } = theme
  const [focused, setFocused] = useState(false)
  // The text's own height, as the platform measures it: a multiline input has no common way to grow
  // (iOS grows, Android and the web hold two lines), so the box follows its content, 1 to 5 lines.
  const [content, setContent] = useState(0)
  const { box, inset } = fieldBox(theme, { active: focused, disabled })
  const text = value.trim()
  const line = typography.bodyMd.lineHeight
  // The text sits on the disc's centre line while it is one line: (52 − 2 × 4 − 24) / 2 above and below.
  const textPad = (MIN_HEIGHT - 2 * DISC_INSET - line) / 2
  // While the measured height is unknown (the first frame), one line.

  const action = recording
    ? { icon: 'square' as const, label: stopLabel, onPress: onRecord, off: false }
    : text
      ? { icon: 'arrow-up' as const, label: sendLabel, onPress: () => onSend(text), off: false }
      : onRecord
        ? { icon: 'mic' as const, label: recordLabel, onPress: onRecord, off: false }
        : { icon: 'arrow-up' as const, label: sendLabel, onPress: undefined, off: true }

  return (
    <View
      testID={testID ? `${testID}-box` : undefined}
      style={[
        box,
        {
          minHeight: MIN_HEIGHT,
          borderRadius: MIN_HEIGHT / 2,
          paddingLeft: inset(spacing.xl),
          paddingRight: inset(DISC_INSET),
          paddingVertical: inset(DISC_INSET),
          flexDirection: 'row',
          alignItems: 'flex-end',
          gap: spacing.md,
        },
        style,
      ]}
    >
      <TextInput
        ref={ref}
        testID={testID}
        {...input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline
        editable={!disabled}
        accessibilityLabel={accessibilityLabel ?? placeholder}
        accessibilityState={{ disabled }}
        placeholderTextColor={disabled ? theme.colors.text.disabled : theme.colors.text.placeholder}
        cursorColor={theme.colors.border.brandSolid}
        selectionColor={theme.colors.border.brandSolid}
        onFocus={(e) => {
          setFocused(true)
          onFocus?.(e)
        }}
        onBlur={(e) => {
          setFocused(false)
          onBlur?.(e)
        }}
        onContentSizeChange={(e) => {
          setContent(e.nativeEvent.contentSize.height)
          input.onContentSizeChange?.(e)
        }}
        scrollEnabled={content > MAX_LINES * line}
        style={[
          fieldText(theme, { disabled, multiline: true }),
          {
            ...typography.bodyMd,
            flex: 1,
            marginVertical: textPad,
            height: Math.min(Math.max(content, line), MAX_LINES * line),
          },
        ]}
      />
      <IconButton
        testID={testID ? `${testID}-action` : undefined}
        variant="filled"
        size="sm"
        icon={action.icon}
        label={action.label}
        onPress={action.onPress}
        disabled={disabled || action.off}
      />
    </View>
  )
})
