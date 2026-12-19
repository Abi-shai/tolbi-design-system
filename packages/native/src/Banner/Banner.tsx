import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { Text } from '../Text/Text'
import { Spinner } from '../internal/Spinner'
import { useTheme, type Theme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'

/**
 * What the band says (Figma's `Type`). In a module that collects, the sending's four moments —
 * `pending` (waiting for the network), `sending`, `sent`, `failed`. On the home page, only what asks
 * for an action — `action` and `failed`.
 */
export type BannerKind = 'pending' | 'sending' | 'sent' | 'failed' | 'action'

export interface BannerProps {
  kind: BannerKind
  /** One line, then an ellipsis. */
  message: string
  /** `action`'s sign — what the band is about (`message-square-text` by default). The others' are fixed. */
  icon?: IconName
  /** `sending` and `sent`: how far it went (« 2/5 »), at the line's end. */
  count?: string
  /** `pending` and `action`: the whole band opens what it is about. */
  onPress?: () => void
  /** `failed`: the band's one button. */
  onRetry?: () => void
  retryLabel?: string
  /** `failed`: the retry is under way — the button holds its width with a spinner. */
  retrying?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Bande » 12:229: 48 high, 16 before the sign, 10 between parts, 4 after the end. */
const HEIGHT = 48
const GAP = 10
const INSET_END = 4
/** The sign and the chevron: 20 and 18, both at 2 — the chevron an ornament of the band. */
const SIGN = 20
const CHEVRON = 18

interface Look {
  ground: string
  ink: string
  sign: IconName
}

function look({ colors: { bg, text } }: Theme, kind: BannerKind, icon: IconName | undefined): Look {
  switch (kind) {
    case 'pending':
      return { ground: bg.warningSubtle, ink: text.onWarningSubtle, sign: 'cloud-upload' }
    case 'sending':
      return { ground: bg.brandSubtle, ink: text.onBrandSubtle, sign: 'refresh-cw' }
    case 'sent':
      return { ground: bg.successSubtle, ink: text.onSuccessSubtle, sign: 'circle-check' }
    case 'failed':
      return { ground: bg.errorSubtle, ink: text.onErrorSubtle, sign: 'circle-alert' }
    case 'action':
      return { ground: bg.warningSubtle, ink: text.onWarningSubtle, sign: icon ?? 'message-square-text' }
  }
}

/**
 * A message across the screen, under the header — Material 3's « banner »; HIG has none (Figma
 * « Bande » 12:229). Full width, 48 high, the tone's tint and its **exact** ink, a 20 sign that says
 * the moment, the message in `labelMdStrong` on one line. **One button per band**, at most.
 *
 * The kind decides the rest, never the product: `pending` and `action` end on a chevron and the
 * whole band is the target; `sending` and `sent` end on the count; `failed` ends on « Réessayer »
 * (`Button` `danger-secondary` `sm`, `refresh-cw`). While sending, the sign turns (the spinner's
 * period; slowed, never stopped, under reduced motion).
 *
 * A band does not dismiss itself: Figma's « envoyé puis refermé » names no delay, so `sent` stays
 * until the product removes it. What does not open anything is a polite live region, so each
 * moment of the sending is announced once.
 */
export function Banner({ kind, message, icon, count, onPress, onRetry, retryLabel = 'Réessayer', retrying = false, testID, style }: BannerProps) {
  const theme = useTheme()
  const { spacing } = theme
  const l = look(theme, kind, icon)
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const opens = kind === 'pending' || kind === 'action'
  const press = usePressVeil()

  const box: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: GAP,
    height: HEIGHT,
    paddingLeft: spacing.xl,
    paddingRight: INSET_END,
    backgroundColor: l.ground,
  }

  const body = (
    <>
      <View testID={id('sign')}>
        {kind === 'sending' ? (
          <Spinner name="refresh-cw" size={SIGN} weight={2} color={l.ink} />
        ) : (
          <Icon name={l.sign} size={SIGN} weight={2} color={l.ink} />
        )}
      </View>
      <Text variant="labelMdStrong" numberOfLines={1} style={{ flex: 1, color: l.ink }} testID={id('message')}>
        {message}
      </Text>
      {(kind === 'sending' || kind === 'sent') && count ? (
        <Text variant="labelMdStrong" style={{ color: l.ink }} testID={id('count')}>
          {count}
        </Text>
      ) : null}
      {kind === 'failed' ? (
        <Button variant="danger-secondary" size="sm" icon="refresh-cw" label={retryLabel} loading={retrying} onPress={onRetry} testID={id('retry')} style={{ alignSelf: 'center' }} />
      ) : null}
      {opens ? (
        <View testID={id('chevron')}>
          <Icon name="chevron-right" size={CHEVRON} weight={2} color={l.ink} />
        </View>
      ) : null}
    </>
  )

  return opens ? (
    <Pressable testID={testID} onPress={onPress} onPressIn={press.onPressIn} onPressOut={press.onPressOut} accessibilityRole="button" accessibilityLabel={message} style={[box, style]}>
      {body}
      <PressVeil opacity={press.opacity} testID={id('veil')} />
    </Pressable>
  ) : (
    <View testID={testID} accessibilityLiveRegion="polite" style={[box, style]}>
      {body}
    </View>
  )
}
