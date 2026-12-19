import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme, type Theme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { Text } from '../Text/Text'

export type CalloutTone = 'neutral' | 'warning' | 'error' | 'success'

/** A link in the block — « Réessayer ». In the tone's ink, like the words. */
export interface CalloutAction {
  label: string
  onPress: () => void
}

export interface CalloutProps {
  tone?: CalloutTone
  /** The sentence: what lasts, and what to do about it. */
  message: string
  /** A title above it. Never when the block sits on a button. */
  title?: string
  action?: CalloutAction
  /** The glyph that says the cause (`wifi-off` for offline). Each tone has its own by default. */
  icon?: IconName
  /** `map` when the block sits on a map: the map's glass edge and shadows, the ground kept opaque. */
  surface?: 'page' | 'map'
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma: 12 × 14 inside, 10 between the glyph and the words — control padding (ADR-0013). */
const PAD_X = 14
const GAP = 10
const GLYPH = 20
const TONE_GLYPH: Record<CalloutTone, IconName> = {
  neutral: 'info',
  warning: 'triangle-alert',
  error: 'circle-alert',
  success: 'circle-check',
}

function paint({ colors }: Theme, tone: CalloutTone) {
  switch (tone) {
    case 'warning': return { ground: colors.bg.warningSubtle, ink: colors.text.onWarningSubtle, glyph: colors.text.onWarningSubtle }
    case 'error': return { ground: colors.bg.errorSubtle, ink: colors.text.onErrorSubtle, glyph: colors.text.onErrorSubtle }
    case 'success': return { ground: colors.bg.successSubtle, ink: colors.text.onSuccessSubtle, glyph: colors.text.onSuccessSubtle }
    // The neutral block is white on the app's grey ground; its glyph recedes a step.
    default: return { ground: colors.bg.default, ink: colors.text.default, glyph: colors.text.subtle }
  }
}

/**
 * A state that lasts, in the page's flow (Figma « Bloc d'information » 273:4371) — the web's
 * `Callout`; not a toast, which reports an action and floats. A tinted ground with no border and
 * the tone's **exact** ink (`text-on-{tone}-subtle`, ADR-0009); the neutral one is white on the
 * app's grey. A 20 glyph at the start says the cause; the title is optional; the action is a link in
 * the block. No close on an error or a warning, and success in line is rare — prefer the next screen.
 *
 * On a map (`surface="map"`) it takes what every element of the map takes — the glass edge
 * (`border-map-edge`) and the map's glass shadows — but keeps its opaque tint, so the text keeps its
 * contrast.
 */
export function Callout({ tone = 'neutral', message, title, action, icon, surface = 'page', testID, style }: CalloutProps) {
  const theme = useTheme()
  const { spacing, control, borderWidth, colors, elevation } = theme
  const p = paint(theme, tone)
  const press = usePressVeil()
  const onMap = surface === 'map'
  // A React Native border eats into the box; Figma strokes inside it.
  const edge = onMap ? borderWidth.default : 0

  return (
    <View
      testID={testID}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: GAP,
          paddingVertical: spacing.lg - edge,
          paddingHorizontal: PAD_X - edge,
          borderRadius: control.radius.md,
          backgroundColor: p.ground,
        },
        onMap ? { borderWidth: edge, borderColor: colors.border.mapEdge, boxShadow: elevation.mapGlass } : null,
        style,
      ]}
    >
      <Icon name={icon ?? TONE_GLYPH[tone]} size={GLYPH} weight={2} color={p.glyph} testID={testID ? `${testID}-icon` : undefined} />
      <View style={{ flex: 1, gap: spacing.xxs }}>
        {title ? (
          <Text variant="labelMdStrong" style={{ color: p.ink }} testID={testID ? `${testID}-title` : undefined}>
            {title}
          </Text>
        ) : null}
        <Text variant="bodySm" style={{ color: p.ink }} testID={testID ? `${testID}-message` : undefined}>
          {message}
        </Text>
        {action ? (
          <Pressable accessibilityRole="button" onPress={action.onPress} onPressIn={press.onPressIn} onPressOut={press.onPressOut} hitSlop={spacing.lg} style={{ alignSelf: 'flex-start' }} testID={testID ? `${testID}-action` : undefined}>
            <Text variant="labelMdStrong" style={{ color: p.ink }}>
              {action.label}
            </Text>
            <PressVeil opacity={press.opacity} radius={control.radius.sm} outset={{ x: spacing.sm, y: spacing.xs }} testID={testID ? `${testID}-action-veil` : undefined} />
          </Pressable>
        ) : null}
      </View>
    </View>
  )
}
