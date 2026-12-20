import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Text } from '../Text/Text'
import { Button } from '../Button/Button'
import { useTheme } from '../theme/ThemeProvider'

/** A link at the title's end: « Tout voir ». A `Button` `text` `sm`, its chevron included. */
export interface BlockTitleAction {
  label: string
  onPress: () => void
}

export interface BlockTitleProps {
  title: string
  /** How many things the block holds, in grey at the end. Not with `action`. */
  count?: number
  /**
   * A few words in the count's place and style — what the block covers (« 7 derniers jours »,
   * « À reprendre »). A statement, not a control. `count` outweighs it, `action` outweighs both.
   */
  meta?: string
  /** A link at the end. It outweighs `count` and `meta`. */
  action?: BlockTitleAction
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * The title of a block, on the grey ground above it (Figma « Titre de bloc » 11:226) — HIG's and
 * Material's « section title » of a screen built from cards; not `SectionHeader`, which names a
 * group of rows **inside** a list. `headingLg` in `text-strong`, sentence case. At the end, a count
 * in `labelMdStrong` `text-subtlest` — or a few words in its style (`meta`: « 7 derniers jours ») — or a
 * link (`Button` `text` `sm`). The title gives way first: it is cut, the end never is.
 *
 * The rhythm is the screen's (Mobbin benchmark of 3 Dec.): 12 from the title to its block
 * (`spacing.lg`), 32 from a block to the next title (`spacing['4xl']`) — the gap between blocks is
 * nearly three times the title's, which is what ties a title to its block.
 */
export function BlockTitle({ title, count, meta, action, testID, style }: BlockTitleProps) {
  const { spacing } = useTheme()
  return (
    <View testID={testID} style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg }, style]}>
      <Text variant="headingLg" color="strong" accessibilityRole="header" numberOfLines={1} style={{ flexShrink: 1 }} testID={testID ? `${testID}-title` : undefined}>
        {title}
      </Text>
      {action ? (
        <Button variant="text" size="sm" label={action.label} onPress={action.onPress} testID={testID ? `${testID}-action` : undefined} />
      ) : count !== undefined ? (
        <Text variant="labelMdStrong" color="subtlest" testID={testID ? `${testID}-count` : undefined}>
          {count}
        </Text>
      ) : meta ? (
        <Text variant="labelMdStrong" color="subtlest" numberOfLines={1} style={{ flexShrink: 0 }} testID={testID ? `${testID}-meta` : undefined}>
          {meta}
        </Text>
      ) : null}
    </View>
  )
}
