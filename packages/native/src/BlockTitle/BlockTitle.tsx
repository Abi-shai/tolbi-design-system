import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Text } from '../Text/Text'
import { Button } from '../Button/Button'

/** A link at the title's end: « Tout voir ». A `Button` `text` `sm`, its chevron included. */
export interface BlockTitleAction {
  label: string
  onPress: () => void
}

export interface BlockTitleProps {
  title: string
  /** How many things the block holds, in grey at the end. Not with `action`. */
  count?: number
  /** A link at the end. It outweighs `count`. */
  action?: BlockTitleAction
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * The title of a block, on the grey ground above it (Figma « Titre de bloc » 11:226) — HIG's and
 * Material's « section title » of a screen built from cards; not `SectionHeader`, which names a
 * group of rows **inside** a list. `headingLg` in `text-strong`, sentence case. At the end, a count
 * in `labelMdStrong` `text-subtlest`, or a link (`Button` `text` `sm`).
 *
 * The rhythm is the screen's (Mobbin benchmark of 3 Dec.): 12 from the title to its block
 * (`spacing.lg`), 32 from a block to the next title (`spacing['4xl']`) — the gap between blocks is
 * nearly three times the title's, which is what ties a title to its block.
 */
export function BlockTitle({ title, count, action, testID, style }: BlockTitleProps) {
  return (
    <View testID={testID} style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, style]}>
      <Text variant="headingLg" color="strong" accessibilityRole="header" numberOfLines={1} style={{ flexShrink: 1 }} testID={testID ? `${testID}-title` : undefined}>
        {title}
      </Text>
      {action ? (
        <Button variant="text" size="sm" label={action.label} onPress={action.onPress} testID={testID ? `${testID}-action` : undefined} />
      ) : count !== undefined ? (
        <Text variant="labelMdStrong" color="subtlest" testID={testID ? `${testID}-count` : undefined}>
          {count}
        </Text>
      ) : null}
    </View>
  )
}
