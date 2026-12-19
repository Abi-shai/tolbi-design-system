import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'
import { Spinner } from '../internal/Spinner'
import { useWaitSteps } from '../internal/useWaitSteps'
import { Text } from '../Text/Text'
import { SwapTransition } from '../SwapTransition/SwapTransition'

export interface LoadingIndicatorProps {
  /** After `slowAfter`: a line under the sign. */
  slowLabel?: string
  /** After `stalledAfter`: still going — and « Réessayer » when `onRetry` is given. */
  stalledLabel?: string
  slowAfter?: number
  stalledAfter?: number
  onRetry?: () => void
  retryLabel?: string
  /** What a screen reader hears while nothing is written. */
  accessibilityLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** The sign: Figma « Chargement », 32, `loader-circle` at 2.5 in `text-on-brand-subtle`. */
const SIGN = 32

/**
 * The sign of a full-screen wait (Figma « Attente » 231:3912, track B of 11 Dec.) — Material 3's
 * « loading indicator », HIG's activity indicator. Centred in the elastic space under the header,
 * where the PIN's dots sit. At first the sign alone; at 5 s a line under it; at 15 s « Toujours en
 * cours… » and « Réessayer ». When the work is done the next screen arrives directly — there is no
 * success screen. The line's words hand over in place at each step (`SwapTransition`, ADR-0265).
 *
 * In line rather than full screen (a code being checked), the wait is the component's own status
 * line (`VerificationCode`); the two share their steps.
 */
export function LoadingIndicator({
  slowLabel = 'Cela prendra quelques secondes…',
  stalledLabel = 'Toujours en cours…',
  slowAfter,
  stalledAfter,
  onRetry,
  retryLabel = 'Réessayer',
  accessibilityLabel = 'Chargement',
  testID,
  style,
}: LoadingIndicatorProps) {
  const { colors, spacing, control } = useTheme()
  const press = usePressVeil()
  const step = useWaitSteps(true, slowAfter, stalledAfter)
  const line = step === 2 ? stalledLabel : step === 1 ? slowLabel : null

  return (
    <View testID={testID} style={[{ alignItems: 'center', gap: spacing.xl }, style]}>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ busy: true }}
        testID={testID ? `${testID}-sign` : undefined}
      >
        <Spinner size={SIGN} weight={2.5} color={colors.text.onBrandSubtle} />
      </View>
      {/* At 5 s and 15 s the words hand over in place (ADR-0026): the line fades out, the next fades in. */}
      <SwapTransition swapKey={step}>
        {line ? (
          <View testID={testID ? `${testID}-line` : undefined} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md }}>
            <Text variant="bodySm" color="subtle" accessibilityLiveRegion="polite" testID={testID ? `${testID}-text` : undefined}>
              {line}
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
        ) : null}
      </SwapTransition>
    </View>
  )
}
