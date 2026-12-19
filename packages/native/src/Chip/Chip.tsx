import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'
import { useMounted } from '../internal/useMounted'
import { MarkTransition } from '../MarkTransition/MarkTransition'

export interface ChipProps {
  /** « Passage 1 ». One line. */
  label: string
  selected: boolean
  onPress: () => void
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * One choice among a few short ones in a form — the « Passage » of a service (Material 3 « chip »;
 * HIG has none and uses a segmented control). Figma section 54, track A, the owner's choice: a
 * **48 control** curved 14 (`control.height.md`, `control.radius.md`) — the touch target with no hidden
 * margin. At rest it is a field's box, white and bordered (`bg.default`, `border.default`); chosen it
 * takes the kit's active state B, as « Ligne de choix » does: `bg.selected`, a check of 20 and the word
 * `labelLgStrong`, both in `text.onBrandSubtle`, with no border. The check is drawn at the word's ink,
 * as Figma draws it.
 *
 * Chosen, the check **stamps** (`MarkTransition`, ADR-0265); the ground changes in the press's frame.
 *
 * Padding is 12 at both ends; chosen, 8 before the check and 4 between check and word. A React Native
 * border eats into the box where Figma strokes inside, so the bordered form pads 11 — the word stays
 * where Figma puts it.
 */
export function Chip({ label, selected, onPress, testID, style }: ChipProps) {
  const { colors, control, spacing, borderWidth } = useTheme()
  const press = usePressVeil()
  const mounted = useMounted()
  const ink = selected ? colors.text.onBrandSubtle : colors.text.default
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected, selected }}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          height: control.height.md,
          gap: spacing.xs,
          borderRadius: control.radius.md,
        },
        selected
          ? { backgroundColor: colors.bg.selected, paddingLeft: spacing.md, paddingRight: spacing.lg }
          : {
              backgroundColor: colors.bg.default,
              borderWidth: borderWidth.default,
              borderColor: colors.border.default,
              paddingHorizontal: spacing.lg - borderWidth.default,
            },
        style,
      ]}
    >
      {selected ? (
        // Chosen after mount, the check stamps (ADR-0023); unchosen it goes with the ground, in one frame —
        // the box changes shape, and a check lingering in a white chip would say the wrong thing.
        <MarkTransition show appear={mounted.current}>
          <View testID={testID ? `${testID}-check` : undefined}>
            <Icon name="check" size={20} color={ink} />
          </View>
        </MarkTransition>
      ) : null}
      <Text variant={selected ? 'labelLgStrong' : 'labelLg'} style={{ color: ink }} numberOfLines={1}>
        {label}
      </Text>
      <PressVeil opacity={press.opacity} radius={control.radius.md} outset={selected ? undefined : { x: borderWidth.default, y: borderWidth.default }} testID={testID ? `${testID}-veil` : undefined} />
    </Pressable>
  )
}
