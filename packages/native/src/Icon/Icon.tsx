import Svg, { G } from 'react-native-svg'
import { useTheme } from '../theme/ThemeProvider'
import { icons, type IconName } from './registry'

/** The sanctioned scale (ADR-0004). 16 is the floor for a standalone icon. */
export type IconSize = 16 | 20 | 24 | 32

/**
 * The stroke, in **pixels on screen** — not in grid units. The mobile Figma draws it absolute and
 * picks it by what sits beside the glyph: `2.5` next to a header title (22 semibold) and in the
 * spinner, `2` in bands and buttons, `1.5` for signs (a badge's glyph) and a row's chevron.
 */
export type IconWeight = 1.5 | 2 | 2.5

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
  /** The stroke in px on screen, whatever the size (default `2`). */
  weight?: IconWeight
  /** Names the icon for a screen reader. Without it the icon is decorative and hidden. */
  label?: string
  testID?: string
}

/**
 * A Lucide glyph, drawn on the 24 grid with an **absolute** stroke: `weight` px on screen at every
 * size, so the grid width is `weight × 24 / size` (Lucide's `absoluteStrokeWidth`). This departs from
 * the web, where the stroke scales with the box (ADR-0004): a 14px badge glyph drew 1.17px against
 * Figma's 1.5 — the mobile Figma tunes the stroke to the text beside it, not to the box (ADR-0264).
 */
export function Icon({ name, size = 24, weight = 2, color, label, testID }: IconProps) {
  const theme = useTheme()
  const ink = color ?? theme.colors.text.default
  const a11y = label
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: label }
    : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" testID={testID} {...a11y}>
      <G stroke={ink} strokeWidth={(weight * 24) / size} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {icons[name](ink)}
      </G>
    </Svg>
  )
}
