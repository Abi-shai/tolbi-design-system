import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'

export interface ShutterButtonProps {
  onPress: () => void
  label?: string
  disabled?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Déclencheur » 340:4429: a 72 ring drawn 4 inside, a 56 disc 8 in. */
const RING = 72
const RING_WIDTH = 4
const DISC = 56

/**
 * The viewfinder's shutter (Figma « Déclencheur » 340:4429) — HIG's and the camera apps' shutter
 * button: a white ring of 72 drawn 4 thick, a white disc of 56 inside it. White in both modes
 * (`bg.onCamera`): it sits on the camera's image, which has no mode.
 *
 * The photo takes itself; the shutter is the way to take it by hand, so it is always there.
 */
export function ShutterButton({ onPress, label = 'Prendre une photo', disabled = false, testID, style }: ShutterButtonProps) {
  const { colors, radius } = useTheme()
  const press = usePressVeil(disabled)
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={[
        {
          width: RING,
          height: RING,
          borderRadius: radius.pill,
          borderWidth: RING_WIDTH,
          borderColor: colors.bg.onCamera,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <View testID={testID ? `${testID}-disc` : undefined} style={{ width: DISC, height: DISC, borderRadius: radius.pill, backgroundColor: colors.bg.onCamera }}>
        <PressVeil opacity={press.opacity} radius={radius.pill} testID={testID ? `${testID}-veil` : undefined} />
      </View>
    </Pressable>
  )
}
