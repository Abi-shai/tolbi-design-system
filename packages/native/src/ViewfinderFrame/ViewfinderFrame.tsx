import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'

export interface ViewfinderFrameProps {
  /** The framed square's side. Figma draws 280. */
  size?: number
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Coins de viseur » 340:4424: strokes 40 long, 4 thick, rounded 2. */
const ARM = 40
const THICK = 4

/**
 * The four corners of the camera's framing (Figma « Coins de viseur » 340:4424) — the viewfinder's
 * guide, HIG's and Material's « viewfinder ». Eight white strokes, 40 × 4 rounded 2, two per corner,
 * laid at the centre of the image by the screen. White in both modes (`bg.onCamera`). Decoration:
 * the screen's words say what to frame.
 */
export function ViewfinderFrame({ size = 280, testID, style }: ViewfinderFrameProps) {
  const { colors, radius } = useTheme()
  const bar = (key: string, s: ViewStyle) => (
    <View key={key} testID={testID ? `${testID}-${key}` : undefined} style={[{ position: 'absolute', borderRadius: radius.pill, backgroundColor: colors.bg.onCamera }, s]} />
  )
  const across = { width: ARM, height: THICK }
  const down = { width: THICK, height: ARM }
  return (
    <View
      testID={testID}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={[{ width: size, height: size }, style]}
    >
      {bar('top-left-h', { ...across, top: 0, left: 0 })}
      {bar('top-left-v', { ...down, top: 0, left: 0 })}
      {bar('top-right-h', { ...across, top: 0, right: 0 })}
      {bar('top-right-v', { ...down, top: 0, right: 0 })}
      {bar('bottom-left-h', { ...across, bottom: 0, left: 0 })}
      {bar('bottom-left-v', { ...down, bottom: 0, left: 0 })}
      {bar('bottom-right-h', { ...across, bottom: 0, right: 0 })}
      {bar('bottom-right-v', { ...down, bottom: 0, right: 0 })}
    </View>
  )
}
