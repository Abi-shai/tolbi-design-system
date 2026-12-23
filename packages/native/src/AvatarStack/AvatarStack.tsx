import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Avatar, type AvatarProps } from '../Avatar/Avatar'
import { useTheme } from '../theme/ThemeProvider'

type Member = Omit<AvatarProps, 'size' | 'ring' | 'style' | 'testID'>

export interface AvatarStackProps {
  /** The person, 56, behind. */
  person: Omit<Member, 'shape'>
  /**
   * Their organisation, 40, in front — **always a square** (one letter, `Avatar shape="square"`): an
   * organisation is a square across the kit, and Figma's round « ID » in this stack was a slip (ADR-0268).
   */
  organisation: Omit<Member, 'shape'>
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Pile du compte » 926:487: 56 and 40, 12 over each other, a white edge of 3 and 2 outside. */
const PERSON = 56
const ORGANISATION = 40
const OVERLAP = 12
const PERSON_EDGE = 3
const ORGANISATION_EDGE = 2

/**
 * Who is using the app and for whom (Figma « Pile du compte » 926:487, Paramètres): the person's
 * avatar at 56 and, in front of it, their organisation's at 40, overlapping by 12 and centred on one
 * line — 84 wide.
 *
 * Each wears an edge of the block's ground **outside** its box (Figma's « Surface = Bloc blanc »:
 * 3 on the 56, 2 on the 40), which cuts the organisation out of the person; its hairline is dropped,
 * as Figma's variant has none. `Avatar`'s own `ring` is drawn inside and would eat the letters' room,
 * so the stack draws its edges itself. The edge is `bg.default`: white on a white block, the block's
 * ground in dark.
 */
export function AvatarStack({ person, organisation, testID, style }: AvatarStackProps) {
  const { colors, radius } = useTheme()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const member = (m: Member, size: 40 | 56, edge: number, key: string, extra?: ViewStyle) => {
    const square = m.shape === 'square'
    return (
      <View
        testID={id(`${key}-edge`)}
        style={[
          {
            // The edge is outside the box: the layout still counts the avatar alone.
            margin: -edge,
            padding: edge,
            borderRadius: square ? size / 4 + edge : radius.pill,
            backgroundColor: colors.bg.default,
          },
          extra,
        ]}
      >
        <Avatar {...m} size={size} ring={false} testID={id(key)} style={{ borderWidth: 0 }} />
      </View>
    )
  }

  return (
    <View testID={testID} style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>
      {member({ ...person, shape: 'circle' }, PERSON, PERSON_EDGE, 'person')}
      {member({ ...organisation, shape: 'square' }, ORGANISATION, ORGANISATION_EDGE, 'organisation', { marginLeft: -ORGANISATION_EDGE - OVERLAP })}
    </View>
  )
}
