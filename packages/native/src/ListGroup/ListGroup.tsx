import type { ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'

export interface ListGroupProps {
  /** `ListItem`s. */
  children: ReactNode
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma's segmented block: 3 between rows — under the spacing ramp on purpose, a seam, not a rhythm. */
const SEAM = 3

/**
 * Rows in one segmented block — Material 3 Expressive's « segmented list », HIG's inset grouped
 * list. Each row keeps its own white and its corners of 6; the block leaves 3 between them, so the
 * grey ground shows as a seam, and rounds its outer corners at `radius.block` (20). It draws no
 * ground of its own: on the grey page, the seams are the dividers.
 */
export function ListGroup({ children, testID, style }: ListGroupProps) {
  const { radius } = useTheme()
  return (
    <View testID={testID} style={[{ gap: SEAM, borderRadius: radius.block, overflow: 'hidden' }, style]}>
      {children}
    </View>
  )
}
