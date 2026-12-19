import { Image, Pressable, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'

export interface BasemapTileProps {
  /** The basemap's name — « Jour », « Nuit », « Satellite ». */
  label: string
  /** A real render of the basemap, at the same place for every tile (Figma uses Dakar). The product's. */
  source: ImageSourcePropType
  selected?: boolean
  onPress: () => void
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Vignette de fond de carte » 366:4477: a 100 cell, a 72 picture with corners 16, 3 in a 78 frame. */
const CELL = 100
const PICTURE = 72
const INSET = 3
const FRAME = PICTURE + 2 * INSET

/**
 * One basemap in the « Affichage de la carte » sheet (Figma « Vignette de fond de carte » 366:4477) —
 * Google Maps' map type, Apple Maps' map mode. A 100 cell: a 72 square render of the basemap, corners
 * 16, with an ink hairline (`border.inset`), and its name under it on one line. Chosen: a green frame
 * of 2 (`border.brandSolid`) 3 from the picture, and the name in `text.brand`, strong. One touch
 * applies the basemap.
 *
 * A radio of its row: the sheet holds one choice.
 */
export function BasemapTile({ label, source, selected = false, onPress, testID, style }: BasemapTileProps) {
  const { colors, radius, borderWidth, spacing } = useTheme()
  const press = usePressVeil()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const ring = selected ? borderWidth.strong : 0
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected, selected }}
      style={[{ width: CELL, alignItems: 'center', gap: spacing.md }, style]}
    >
      <View
        testID={id('frame')}
        style={{
          width: FRAME,
          height: FRAME,
          padding: INSET - ring,
          borderRadius: radius.surfaceLg + INSET + borderWidth.strong,
          borderWidth: ring,
          borderColor: colors.border.brandSolid,
        }}
      >
        <Image
          testID={id('picture')}
          source={source}
          resizeMode="cover"
          style={{ width: PICTURE, height: PICTURE, borderRadius: radius.surfaceLg, borderWidth: borderWidth.default, borderColor: colors.border.inset }}
        />
        <PressVeil opacity={press.opacity} radius={radius.surfaceLg + INSET + borderWidth.strong} outset={{ x: ring, y: ring }} testID={id('veil')} />
      </View>
      <Text
        testID={id('label')}
        variant={selected ? 'labelMdStrong' : 'labelMd'}
        color={selected ? 'brand' : 'default'}
        numberOfLines={1}
        style={{ alignSelf: 'stretch', textAlign: 'center' }}
      >
        {label}
      </Text>
    </Pressable>
  )
}
