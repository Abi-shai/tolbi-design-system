import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import { useTheme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'

export interface RemoveButtonProps {
  /** What it takes out, for a screen reader (« Retirer la photo »). Required: a ✕ alone says nothing. */
  label: string
  onPress: () => void
  disabled?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Track A of 20 Dec.: a 24 disc, the ✕ 14 at 2.5, overhanging the corner by 8, touched 44. */
const SIDE = 24
const GLYPH = 14
const OVERHANG = 8
const TARGET = 44

/**
 * The ✕ that takes a thing back out of a field — a photo added to a form, on its thumbnail. iOS's
 * delete badge; Material 3 has no name for it. A white disc (`bg.default`) with a hairline
 * (`border.subtle`) and a short shadow (`elevation.control`), the ✕ in `text.strong`: it carries its
 * own ground, so it reads on any photo.
 *
 * **It places itself**: absolute, at its parent's top-right corner, overhanging it by 8 — the parent
 * (the thumbnail) is `position: relative` and must not clip (`overflow: visible`), or the overhang is
 * cut. Drawn 24, touched 44. Pressed, the press veil (ADR-0265).
 */
export function RemoveButton({ label, onPress, disabled = false, testID, style }: RemoveButtonProps) {
  const { colors, elevation, radius, borderWidth } = useTheme()
  const press = usePressVeil(disabled)
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      disabled={disabled}
      hitSlop={(TARGET - SIDE) / 2}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={[
        {
          position: 'absolute',
          top: -OVERHANG,
          right: -OVERHANG,
          width: SIDE,
          height: SIDE,
          borderRadius: radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.bg.default,
          borderWidth: borderWidth.default,
          borderColor: colors.border.subtle,
          boxShadow: elevation.control,
        },
        style,
      ]}
    >
      <View testID={testID ? `${testID}-glyph` : undefined}>
        <Icon name="x" size={GLYPH} weight={2.5} color={disabled ? colors.text.disabled : colors.text.strong} />
      </View>
      <PressVeil opacity={press.opacity} radius={radius.pill} outset={{ x: borderWidth.default, y: borderWidth.default }} testID={testID ? `${testID}-veil` : undefined} />
    </Pressable>
  )
}
