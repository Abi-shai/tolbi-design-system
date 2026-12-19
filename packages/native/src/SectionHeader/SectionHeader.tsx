import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

export interface SectionHeaderProps {
  /** The group's name, written as a sentence (« Pays fréquents ») — the capitals are the component's. */
  title: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * The name of a group of rows in a list (Figma « Intertitre de liste » 154:693) — HIG's « section
 * header », Material 3's « subheader »: « Pays fréquents », « Tous les pays », « 4 résultats ».
 *
 * `label-md` in capitals, `text-subtle` — on the sheet's grey ground `text-subtlest` does not
 * read. 16 above, 4 below: it belongs to the rows that follow. Laid in a list whose sections are 8
 * apart (`PickerSheet`), that is 29 above the letters and 9 below — the median of 12 iOS grouped
 * lists measured on 19 Dec. (Figma 649:2: 30 and 11). Put it in a wider gap and it floats. The capitals are a transform, so a
 * screen reader reads the words, not letters; and it is a header, so a reader can jump to it.
 */
export function SectionHeader({ title, testID, style }: SectionHeaderProps) {
  const { spacing } = useTheme()
  return (
    <View testID={testID} style={[{ paddingTop: spacing.xl, paddingBottom: spacing.xs }, style]}>
      <Text variant="labelMd" color="subtle" accessibilityRole="header" numberOfLines={1} style={{ textTransform: 'uppercase' }}>
        {title}
      </Text>
    </View>
  )
}
