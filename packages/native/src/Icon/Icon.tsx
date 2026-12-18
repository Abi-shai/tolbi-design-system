import Svg, { G } from 'react-native-svg'
import { useTheme } from '../theme/ThemeProvider'
import { icons, type IconName } from './registry'

/** The sanctioned scale (ADR-0004). 16 is the floor for a standalone icon. */
export type IconSize = 16 | 20 | 24 | 32

export interface IconProps {
  name: IconName
  /**
   * Prefer an `IconSize`. Another number is for a glyph *inside* a control that tracks the
   * control's own size — an ornament, exempt from the floor. Never for a standalone icon.
   */
  size?: IconSize | (number & {})
  /**
   * The ink, as a resolved colour from the theme (`theme.colors.text.subtle`). React Native has
   * no `currentColor`, so the icon cannot inherit it from its text: the default is `text.default`.
   */
  color?: string
  /** Names the icon for a screen reader. Without it the icon is decorative and hidden. */
  label?: string
  testID?: string
}

/**
 * A Lucide glyph, drawn on the 24 grid at stroke 2. The stroke scales with the box — `2 × size / 24`,
 * uncompensated, as on the web.
 */
export function Icon({ name, size = 24, color, label, testID }: IconProps) {
  const theme = useTheme()
  const ink = color ?? theme.colors.text.default
  const a11y = label
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: label }
    : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" testID={testID} {...a11y}>
      <G stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {icons[name](ink)}
      </G>
    </Svg>
  )
}
