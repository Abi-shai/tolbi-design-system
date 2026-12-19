import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { Text } from '../Text/Text'
import { useTheme, type Theme } from '../theme/ThemeProvider'
import { useTintedSurface } from '../internal/surface'

/** Figma's ladder: 32 / 40 / 48 / 56. An organisation stops at 48. */
export type AvatarSize = 32 | 40 | 48 | 56

/**
 * A hue of its own, stable for one identity and never changed by a state. A person takes `pink`
 * or `yellow`; an organisation one of the five blues and violets, which neither people nor states
 * wear. Absent, the grey. Never the brand green: on a row, pale green says « chosen ».
 */
export type AvatarHue = 'pink' | 'yellow' | 'blue' | 'blue-light' | 'blue-gray' | 'indigo' | 'purple'

/** `circle` a person; `square` an organisation — never round, so it is never taken for a person. */
export type AvatarShape = 'circle' | 'square'

export interface AvatarProps {
  /** Two letters for a person; ONE for an organisation, its distinctive word's (« Coopérative de Thiès » → T). */
  initials?: string
  /** For an action shaped like an avatar (« Utiliser un autre compte »): the glyph takes the letters' place. */
  icon?: IconName
  size?: AvatarSize
  hue?: AvatarHue
  shape?: AvatarShape
  /**
   * A ring of the page's white around it, on a tinted or dark ground (a chosen row, a header):
   * the avatar never melts into its ground. Without it, a hairline of its own hue. Unset, it
   * follows the ground: inside a chosen `ListItem` the ring comes by itself.
   */
  ring?: boolean
  /** The identity's name, read by a screen reader. Absent, the avatar is decoration. */
  label?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

const DISPLAY = { pink: 'pink', blue: 'blue', 'blue-light': 'blueLight', 'blue-gray': 'blueGray', indigo: 'indigo', purple: 'purple' } as const

interface Paint {
  ground: string
  edge: string
  ink: string
}

function paint({ mode, colors, display }: Theme, hue: AvatarHue | undefined, icon: boolean): Paint {
  if (icon) return { ground: colors.bg.neutralSubtle, edge: colors.border.subtle, ink: colors.text.default }
  if (!hue) return { ground: colors.bg.neutral, edge: colors.border.default, ink: colors.text.default }
  if (hue === 'yellow') return { ground: colors.bg.accent, edge: colors.border.onAccentSubtle, ink: colors.text.onAccentSubtle }
  const h = display[DISPLAY[hue]]
  // A categorical hue (ADR-0010): 50 / 200 / 700 in light; in dark, ADR-0029's tint rule —
  // the hue's dark-subtle ground, its dark-border hairline, its 200 ink.
  return mode === 'dark'
    ? { ground: h.darkSubtle, edge: h.darkBorder, ink: h[200] }
    : { ground: h[50], edge: h[200], ink: h[700] }
}

/** The letters scale with the box — no role fits every size, as on the web. */
const PERSON_LETTERS: Record<AvatarSize, number> = { 32: 12, 40: 14, 48: 16, 56: 18 }
const ORGANISATION_LETTER: Record<AvatarSize, number> = { 32: 14, 40: 18, 48: 20, 56: 20 }
const GLYPH: Record<AvatarSize, number> = { 32: 16, 40: 20, 48: 24, 56: 24 }

/**
 * A person, or an organisation (Figma « Avatar » 234:10224 and « Organisation » 242:9880).
 * Neither guide names it; both kits and every platform library call it an avatar.
 */
export function Avatar({ initials, icon, size = 40, hue, shape = 'circle', ring: ringProp, label, testID, style }: AvatarProps) {
  const theme = useTheme()
  const tinted = useTintedSurface()
  const ring = ringProp ?? tinted
  const p = paint(theme, hue, !!icon)
  const square = shape === 'square'
  const letters = square ? ORGANISATION_LETTER[size] : PERSON_LETTERS[size]
  const a11y = label
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: label }
    : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const }

  return (
    <View
      testID={testID}
      {...a11y}
      style={[
        {
          width: size,
          height: size,
          // An organisation's tile curves at a quarter of its side.
          borderRadius: square ? size / 4 : theme.radius.pill,
          backgroundColor: p.ground,
          borderWidth: ring ? theme.borderWidth.strong : theme.borderWidth.default,
          borderColor: ring ? theme.colors.bg.default : p.edge,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {icon ? (
        <Icon name={icon} size={GLYPH[size]} color={p.ink} />
      ) : (
        <Text
          variant="labelMdStrong"
          numberOfLines={1}
          allowFontScaling={false}
          style={{ color: p.ink, fontSize: letters, lineHeight: undefined }}
        >
          {initials}
        </Text>
      )}
    </View>
  )
}
