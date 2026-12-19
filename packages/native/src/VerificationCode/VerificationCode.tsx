import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Animated, Easing, Pressable, TextInput, View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'
import { useReducedMotion } from '../internal/useReducedMotion'
import { Spinner } from '../internal/Spinner'
import { useWaitSteps } from '../internal/useWaitSteps'
import { CodeCell } from '../CodeCell/CodeCell'
import { Icon } from '../Icon/Icon'
import { Text } from '../Text/Text'
import { SwapTransition } from '../SwapTransition/SwapTransition'

export interface VerificationCodeProps {
  /** The digits typed so far. Controlled: the screen keeps the code. */
  value: string
  /** The digits only — never more than `length`, and never a new digit while `verifying`. */
  onChangeText?: (digits: string) => void
  /** The last digit is in: the code is checked at once — there is no button. */
  onComplete?: (code: string) => void
  /** How many digits the SMS carries. Figma draws six: 6 × 48 + 5 × 8 = 328, the whole width. */
  length?: number
  /**
   * The code was refused: what to do now (« Code incorrect. Vérifiez le SMS et réessayez. »). Its
   * presence is the error — the cells shake and turn red. **The screen empties `value`**, and clears
   * `error` at the next digit.
   */
  error?: string
  /**
   * The code has left to be checked: the cells turn to the system's disabled with their digits
   * readable, a typed digit is ignored, and erasing passes — the screen takes it as « cancel ».
   * Under the cells, a status line takes « Renvoyer le code »'s place.
   */
  verifying?: boolean
  /** The status line at first. */
  statusLabel?: string
  /** After `slowAfter`: the network is slow. */
  slowLabel?: string
  /** After `stalledAfter`: still going, and « Réessayer » appears when `onRetry` is given. */
  stalledLabel?: string
  slowAfter?: number
  stalledAfter?: number
  onRetry?: () => void
  retryLabel?: string
  /** The field's name — there is no visible label; the screen's title says what the code is. */
  accessibilityLabel?: string
  autoFocus?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

export interface VerificationCodeHandle {
  focus: () => void
}

/** The status line's box: Figma « Ligne d'état », 40 high, the button it replaces. */
const STATUS_HEIGHT = 40
/**
 * The refusal's shake — Figma says « les cases tremblent » and draws no motion. Six legs over
 * `motion.duration.process`, each smaller than the last so it settles rather than stops. A
 * displacement in points, not a token: a distance travelled, like ADR-0032's (three sites, three
 * values — not a scale).
 */
const SHAKE = [-8, 8, -6, 6, -3, 0]

/**
 * The code received by SMS (Figma « Code SMS » 164:968, track A′ of 10 Dec.) — the web's
 * `VerificationCodeInputField`, HIG's and Material's one-time code. Six `CodeCell`s and **one hidden
 * `TextInput`** that the cells draw: it carries the phone's keyboard, paste, the accessible name,
 * and above all the **SMS autofill** (`textContentType="oneTimeCode"`, `autoComplete="sms-otp"`) —
 * the keyboard offers the code it received above its keys, which a drawn keypad would lose. So it
 * is never `Keypad`.
 *
 * The check starts at the last digit, with no button (`onComplete`); a good code goes straight to
 * the next screen — there is no success state. A wrong one: the cells shake, turn red and empty, and
 * a sentence says what to do. While it is checked (track B, 10 Dec.) the cells are disabled with
 * their digits readable, and a status line says so — then, past 5 s, that the network is slow, and
 * past 15 s that it is still going, with « Réessayer ». Nothing is emptied while waiting.
 *
 * « Renvoyer le code » (a neutral `Button` with its countdown) is the screen's, under this, 16 apart.
 */
export const VerificationCode = forwardRef<VerificationCodeHandle, VerificationCodeProps>(function VerificationCode(
  {
    value,
    onChangeText,
    onComplete,
    length = 6,
    error,
    verifying = false,
    statusLabel = 'Vérification du code…',
    slowLabel = 'Vérification… le réseau est lent',
    stalledLabel = 'Toujours en cours…',
    slowAfter = 5000,
    stalledAfter = 15000,
    onRetry,
    retryLabel = 'Réessayer',
    accessibilityLabel = 'Code reçu par SMS',
    autoFocus,
    testID,
    style,
  },
  ref,
) {
  const { colors, spacing, motion, control } = useTheme()
  const press = usePressVeil()
  const reduced = useReducedMotion()
  const input = useRef<TextInput>(null)
  const [focused, setFocused] = useState(false)
  const invalid = Boolean(error) && !verifying
  const digits = value.slice(0, length)

  useImperativeHandle(ref, () => ({ focus: () => input.current?.focus() }), [])

  // The shake: once, when the refusal arrives.
  const shake = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (!invalid || reduced) return
    shake.setValue(0)
    const leg = motion.duration.process / SHAKE.length
    const run = Animated.sequence(
      SHAKE.map((toValue) => Animated.timing(shake, { toValue, duration: leg, easing: Easing.linear, useNativeDriver: true })),
    )
    run.start()
    return () => run.stop()
  }, [invalid, reduced, shake, motion.duration.process])

  // The waiting line's three steps, counted from the moment the check starts.
  const step = useWaitSteps(verifying, slowAfter, stalledAfter)

  const change = (text: string) => {
    const next = text.replace(/\D/g, '').slice(0, length)
    if (next === digits) return
    // While the code is checked, a new digit is ignored; erasing passes (the screen cancels).
    if (verifying && next.length >= digits.length) return
    onChangeText?.(next)
    if (next.length === length) onComplete?.(next)
  }

  const status = step === 2 ? stalledLabel : step === 1 ? slowLabel : statusLabel

  return (
    <View testID={testID} style={[{ gap: verifying ? spacing.xl : spacing.md }, style]}>
      <Animated.View style={{ transform: [{ translateX: shake }] }}>
        <View testID={testID ? `${testID}-cells` : undefined} style={{ flexDirection: 'row', gap: spacing.md }}>
          {Array.from({ length }, (_, i) => (
            <CodeCell
              key={i}
              digit={digits[i]}
              active={focused && !verifying && i === digits.length}
              invalid={invalid}
              disabled={verifying}
              testID={testID ? `${testID}-cell-${i}` : undefined}
            />
          ))}
        </View>
        <TextInput
          ref={input}
          testID={testID ? `${testID}-input` : undefined}
          value={digits}
          onChangeText={change}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoFocus={autoFocus}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          maxLength={length}
          caretHidden
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={invalid ? error : undefined}
          accessibilityState={{ busy: verifying }}
          // Over the cells, invisible: a press on any cell lands in the field.
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0, color: 'transparent' }}
        />
      </Animated.View>

      {invalid ? (
        <View
          testID={testID ? `${testID}-error` : undefined}
          accessibilityRole="alert"
          accessibilityLiveRegion="assertive"
          style={{ flexDirection: 'row', gap: spacing.sm }}
        >
          <View style={{ paddingTop: spacing.xxs }}>
            <Icon name="circle-alert" size={16} weight={1.5} color={colors.text.error} testID={testID ? `${testID}-error-glyph` : undefined} />
          </View>
          <Text variant="bodySm" style={{ color: colors.text.error, flex: 1 }}>
            {error}
          </Text>
        </View>
      ) : null}

      {verifying ? (
        <View
          testID={testID ? `${testID}-status` : undefined}
          style={{ height: STATUS_HEIGHT, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md }}
        >
          <Spinner size={16} weight={2} color={colors.text.subtle} />
          {/* The spinner stays; the words hand over at 5 s and 15 s (ADR-0026). */}
          <SwapTransition swapKey={step}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Text variant="bodySm" color="subtle" accessibilityLiveRegion="polite" testID={testID ? `${testID}-status-text` : undefined}>
                {status}
              </Text>
              {step === 2 && onRetry ? (
                <Pressable accessibilityRole="button" onPress={onRetry} onPressIn={press.onPressIn} onPressOut={press.onPressOut} hitSlop={spacing.lg} testID={testID ? `${testID}-retry` : undefined}>
                  <Text variant="labelMdStrong" color="brand">
                    {retryLabel}
                  </Text>
                  <PressVeil opacity={press.opacity} radius={control.radius.sm} outset={{ x: spacing.sm, y: spacing.xs }} testID={testID ? `${testID}-retry-veil` : undefined} />
                </Pressable>
              ) : null}
            </View>
          </SwapTransition>
        </View>
      ) : null}
    </View>
  )
})
