import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

export interface MeasurementMarkerProps {
  /** The measurement's number, in order (1, 2, 3, 4). */
  number: number | string
  /** The accuracy measured, written by the product (« 6 m »). Absent: the disc alone. */
  accuracy?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Repère de mesure » 340:4397: a 22 disc edged 2, the pill 28 high pulled 8 under it. */
const DISC = 22
const PILL = 28
const OVERLAP = 8

/**
 * A GPS measurement made, on the map (Figma « Repère de mesure » 340:4397) — MapKit's annotation,
 * Google Maps' marker. A solid green disc of 22 (`bg.brandSolid`) edged 2 in white
 * (`border.mapMarkerEdge`) with its number in white; the accuracy measured in a white pill hooked
 * on its right, passed **under** the disc. Both lift off the basemap by `elevation.mapMarker`.
 *
 * **The disc's centre is the point measured**: the product anchors the marker 11 from its left and
 * at its middle. The dotted line between measurements (ink at 70 %, 2px, 4/4, on a white 85 % casing)
 * is the map's to draw, not the marker's.
 *
 * Silent to a screen reader: the measurement card says the same figures in words.
 */
export function MeasurementMarker({ number, accuracy, testID, style }: MeasurementMarkerProps) {
  const { colors, elevation, radius, borderWidth, spacing } = useTheme()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  return (
    <View
      testID={testID}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={[{ flexDirection: 'row', alignItems: 'center', height: accuracy ? PILL : DISC, alignSelf: 'flex-start' }, style]}
    >
      <View
        testID={id('disc')}
        style={{
          width: DISC,
          height: DISC,
          borderRadius: radius.pill,
          borderWidth: borderWidth.strong,
          borderColor: colors.border.mapMarkerEdge,
          backgroundColor: colors.bg.brandSolid,
          boxShadow: elevation.mapMarker,
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1,
        }}
      >
        <Text testID={id('number')} variant="labelSmStrong" color="onBrandSolid">
          {String(number)}
        </Text>
      </View>
      {accuracy ? (
        <View
          testID={id('accuracy')}
          style={{
            height: PILL,
            marginLeft: -OVERLAP,
            borderRadius: radius.pill,
            borderWidth: borderWidth.default,
            borderColor: colors.border.mapMarkerPill,
            backgroundColor: colors.bg.default,
            boxShadow: elevation.mapMarker,
            paddingVertical: spacing.xs,
            paddingLeft: spacing.xl - spacing.xxs,
            paddingRight: spacing.lg - spacing.xxs,
          }}
        >
          <Text testID={id('accuracy-text')} variant="labelSmStrong" color="strong" numberOfLines={1}>
            {accuracy}
          </Text>
        </View>
      ) : null}
    </View>
  )
}
