import { useMemo, useState, type ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { Text } from '../Text/Text'
import { Icon } from '../Icon/Icon'
import { FormFieldCtx } from './context'
import { Reveal } from '../internal/Reveal'

export interface FormFieldProps {
  /** Above the box, never floating — and it names the control. */
  label?: string
  /**
   * The field can be left empty: « (facultatif) » is written after the label. Mobile marks the
   * optional ones, not the required ones — no asterisk (Figma's rule); the web's `required` is the
   * other side of the same fact.
   */
  optional?: boolean
  /** The word written for `optional`. */
  optionalLabel?: string
  /** A sentence under the box. The error takes its place. */
  hint?: string
  /** The error under the box. Its presence is what makes the field invalid (ADR-0008). */
  error?: string
  /** Greys the label, the box and the sentence. */
  disabled?: boolean
  /** One control: `TextField`, `DropdownField`, `TextArea`. */
  children: ReactNode
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * The field around a control — the web's `FormField` (ADR-0008): it alone owns the label, the
 * « (facultatif) », the hint, the error and the wiring; the control draws its box only and reads
 * the field through `useFormField()`. Figma « Champ de saisie » 152:690, « Liste déroulante »
 * 153:705 and « Zone de texte » 154:658 draw the same three rows around three boxes.
 *
 * Label `labelMdStrong` `text-subtle` (+ « (facultatif) » `labelMd` `text-subtlest`), 6 above the
 * box; the hint `bodySm` `text-subtle`; the error in its place, `circle-alert` + `bodySm`
 * `text-error`. A control with a limit (`TextArea maxLength`) hands its count to the field, which
 * writes it at the foot's end — red with the error.
 *
 * A foot that appears after mount **opens its space** over `quick` (ADR-0025, ported in ADR-0265);
 * the gap above it travels with it, so nothing below the field jumps.
 */
export function FormField({
  label,
  optional = false,
  optionalLabel = '(facultatif)',
  hint,
  error,
  disabled = false,
  children,
  testID,
  style,
}: FormFieldProps) {
  const { colors, spacing, motion } = useTheme()
  const [counter, setCounter] = useState<string | null>(null)
  const invalid = Boolean(error) && !disabled
  const description = invalid ? error : hint
  const ctx = useMemo(
    () => ({ label, description, invalid, disabled, setCounter }),
    [label, description, invalid, disabled],
  )

  return (
    <FormFieldCtx.Provider value={ctx}>
      <View testID={testID} style={[{ gap: spacing.sm }, style]}>
        {label ? (
          // The label is read once, as the control's name: the row itself stays out of the reader's way.
          <View
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ flexDirection: 'row', gap: spacing.xs }}
          >
            <Text testID={testID ? `${testID}-label` : undefined} variant="labelMdStrong" color={disabled ? 'disabled' : 'subtle'} numberOfLines={1}>
              {label}
            </Text>
            {optional ? (
              <Text testID={testID ? `${testID}-optional` : undefined} variant="labelMd" color={disabled ? 'disabled' : 'subtlest'}>
                {optionalLabel}
              </Text>
            ) : null}
          </View>
        ) : null}
        {children}
        {/* The foot opens the space it needs rather than shoving the screen (ADR-0025): over `quick`,
            not `enter` — an error must not be late. A hint turning into an error keeps the row; only
            the words and their colour change. */}
        <Reveal
          show={Boolean(description || counter)}
          timing={{
            height: { duration: motion.duration.quick, easing: motion.easing.out },
            content: { duration: motion.duration.quick, delay: 0, rise: 0, exit: motion.duration.exit },
          }}
          // The column's gap is cancelled and drawn inside the clip, so the 8 above the foot opens with it.
          style={{ marginTop: -spacing.sm }}
        >
          <View style={{ paddingTop: spacing.sm, flexDirection: 'row', gap: spacing.md, justifyContent: description ? 'flex-start' : 'flex-end' }}>
            {invalid ? (
              <View
                testID={testID ? `${testID}-error` : undefined}
                accessibilityLiveRegion="polite"
                style={{ flex: 1, flexDirection: 'row', gap: spacing.sm }}
              >
                <View style={{ paddingTop: spacing.xxs }}>
                  <Icon name="circle-alert" size={16} weight={1.5} color={colors.text.error} testID={testID ? `${testID}-glyph` : undefined} />
                </View>
                <Text variant="bodySm" color="error" style={{ flex: 1 }}>
                  {error}
                </Text>
              </View>
            ) : hint ? (
              <Text testID={testID ? `${testID}-hint` : undefined} variant="bodySm" color={disabled ? 'disabled' : 'subtle'} style={{ flex: 1 }}>
                {hint}
              </Text>
            ) : null}
            {counter ? (
              <Text
                testID={testID ? `${testID}-counter` : undefined}
                variant="bodySm"
                color={disabled ? 'disabled' : invalid ? 'error' : 'subtle'}
              >
                {counter}
              </Text>
            ) : null}
          </View>
        </Reveal>
      </View>
    </FormFieldCtx.Provider>
  )
}
