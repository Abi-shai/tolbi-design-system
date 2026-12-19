import { View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native'
import { BasemapTile } from '../BasemapTile/BasemapTile'
import { useTheme } from '../theme/ThemeProvider'

export interface BasemapOption<T extends string = string> {
  value: T
  /** « Jour », « Nuit », « Satellite ». */
  label: string
  /** A real render of the basemap, the product's. */
  source: ImageSourcePropType
}

export interface BasemapPickerProps<T extends string = string> {
  options: readonly BasemapOption<T>[]
  value: T
  /** The basemap chosen. Switching the interface to dark with « Nuit » is the product's decision, not the picker's. */
  onChange: (value: T) => void
  /** The group's name, read before its options — the sheet's title. */
  label?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * The basemaps side by side (Figma « Contenu · Affichage de la carte » 366:4479) — Google Maps' map type,
 * Apple Maps' map mode. One `BasemapTile` per basemap, spread across the row with 4 above, the chosen
 * one framed. It goes in the « Affichage de la carte » `BottomSheet`; one touch applies the basemap.
 *
 * A radio group: one basemap at a time.
 */
export function BasemapPicker<T extends string = string>({
  options,
  value,
  onChange,
  label = 'Affichage de la carte',
  testID,
  style,
}: BasemapPickerProps<T>) {
  const { spacing } = useTheme()
  return (
    <View
      testID={testID}
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: spacing.xs }, style]}
    >
      {options.map((option) => (
        <BasemapTile
          key={option.value}
          testID={testID ? `${testID}-${option.value}` : undefined}
          label={option.label}
          source={option.source}
          selected={option.value === value}
          onPress={() => onChange(option.value)}
        />
      ))}
    </View>
  )
}
