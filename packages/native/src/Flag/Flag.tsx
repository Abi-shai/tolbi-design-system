import { View, type StyleProp, type ViewStyle } from 'react-native'
import Svg from 'react-native-svg'
import { useTheme } from '../theme/ThemeProvider'
import { flags, type FlagCode } from './registry'

export interface FlagProps {
  /** ISO 3166-1 alpha-2. An unknown code draws an empty box, so a row keeps its geometry. */
  code: FlagCode | (string & {})
  /** Its name, when nothing beside it says which country it is. Absent, it is decoration. */
  label?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Drapeau » 152:589: 24 × 18, the one size the mobile draws (in the phone field). */
const WIDTH = 24
const HEIGHT = 18

/**
 * A country's flag — the web's `Flag` (ADR-0085), the same drawings from the same manifest:
 * country-flag-icons' 3:2, centred and cropped to 4:3. **Never the emoji**: it changes from one
 * Android to the next. A hairline of `border-inset` keeps a white band (Côte d'Ivoire, Niger,
 * France) from melting into the white of a field — and lightens in dark, where a dark edge would vanish.
 *
 * Decorative by default: the country's name or its dialling code is always written beside it.
 */
export function Flag({ code, label, testID, style }: FlagProps) {
  const { colors, radius, borderWidth } = useTheme()
  const flag = (flags as Record<string, (typeof flags)[FlagCode]>)[code.toUpperCase()]
  // Half the small mark's curve: 2 at 24 wide, as Figma draws it.
  const curve = radius.innerSm / 2
  const a11y = label
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: label }
    : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const }

  return (
    <View
      testID={testID}
      {...a11y}
      style={[{ width: WIDTH, height: HEIGHT, borderRadius: curve, overflow: 'hidden', backgroundColor: colors.bg.neutralSubtle }, style]}
    >
      {flag ? (
        <Svg width={WIDTH} height={HEIGHT} viewBox={flag.viewBox} preserveAspectRatio="xMidYMid slice">
          {flag.draw()}
        </Svg>
      ) : null}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          borderRadius: curve,
          borderWidth: borderWidth.default,
          borderColor: colors.border.inset,
        }}
      />
    </View>
  )
}
