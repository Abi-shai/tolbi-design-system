import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import { MarkTransition } from '../MarkTransition/MarkTransition'
import { useTheme } from '../theme/ThemeProvider'

export interface CheckboxProps {
  /** This choice is one of those made. */
  selected?: boolean
  /** The choice cannot be made. A sentence near the group says why — never the mark alone. */
  disabled?: boolean
  /** A choice was required and none was made: the empty boxes turn red. A checked box keeps its green. */
  invalid?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Track A of 20 Dec.: a 20 box curved 6, its edge 2; checked, a brand fill and a white check of 16. */
const MARK = 20
const CHECK = 16

/**
 * The mark of a choice among several — Material 3's « checkbox »; HIG draws a check. `RadioButton`'s
 * family: **a circle for one choice, a box for several**.
 *
 * **A mark, not a control**: the target is the whole row (`ListItem end="checkbox"`), which carries
 * `accessibilityRole="checkbox"` and `checked`. So the mark is hidden from assistive technologies.
 * Empty, its edge is `text.subtlest` (4.97:1, above a control's 3:1, as the radio's); checked, the
 * box fills with `bg.brandSolid` and the check — `text.onBrandSolid` — stamps in (`MarkTransition`).
 */
export function Checkbox({ selected = false, disabled = false, invalid = false, testID, style }: CheckboxProps) {
  const { colors, radius, borderWidth } = useTheme()
  const edge = disabled ? colors.border.disabled : invalid ? colors.border.errorSolid : colors.text.subtlest
  const fill = disabled ? colors.border.disabled : colors.bg.brandSolid
  return (
    <View
      testID={testID}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          width: MARK,
          height: MARK,
          borderRadius: radius.inner,
          alignItems: 'center',
          justifyContent: 'center',
          ...(selected
            ? { backgroundColor: fill }
            : { backgroundColor: disabled ? colors.bg.disabled : colors.bg.default, borderWidth: borderWidth.strong, borderColor: edge }),
        },
        style,
      ]}
    >
      <MarkTransition show={selected}>
        <View testID={testID ? `${testID}-check` : undefined}>
          <Icon name="check" size={CHECK} weight={2.5} color={colors.text.onBrandSolid} />
        </View>
      </MarkTransition>
    </View>
  )
}
