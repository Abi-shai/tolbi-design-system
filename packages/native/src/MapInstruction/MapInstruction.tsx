import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

export interface MapInstructionProps {
  /** What is happening, in a few words. */
  title?: string
  /** What the agent does or waits for, one sentence. */
  instruction?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Consigne de carte » 340:4393: 275 wide — a ceiling, the words wrap under it. */
const MAX_WIDTH = 275

/**
 * A short instruction laid over the map (Figma « Consigne de carte » 340:4393) — HIG's and Material 3's
 * overlay on a map, here in the map's reading glass: `bg.mapRead`, its edge `border.mapEdge`, the
 * glass's rim and shadow (`elevation.mapGlass`), corners `radius.mapSurface`. A title in
 * `labelLgStrong` / `text.strong` over one sentence in `bodySm` / `text.subtle`, 8 above and below,
 * 16 at the sides.
 *
 * Read as one: title then sentence, announced again when they change (a live region).
 */
export function MapInstruction({
  title = 'Vérification du GPS',
  instruction = 'Nous vérifions la performance de votre téléphone.',
  testID,
  style,
}: MapInstructionProps) {
  const { colors, elevation, radius, borderWidth, spacing } = useTheme()
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={`${title}. ${instruction}`}
      accessibilityLiveRegion="polite"
      style={[
        {
          maxWidth: MAX_WIDTH,
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.xl,
          borderRadius: radius.mapSurface,
          backgroundColor: colors.bg.mapRead,
          borderWidth: borderWidth.default,
          borderColor: colors.border.mapEdge,
          boxShadow: elevation.mapGlass,
        },
        style,
      ]}
    >
      <Text variant="labelLgStrong" color="strong">
        {title}
      </Text>
      <Text variant="bodySm" color="subtle">
        {instruction}
      </Text>
    </View>
  )
}
