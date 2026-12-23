import { Pressable, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { useTheme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'

export interface MapButtonProps {
  /** `x` to leave (top left), `layers` for the map's display, `locate-fixed` to recentre (right). */
  icon: IconName
  /** Its name — a glyph alone says nothing to a screen reader (« Recentrer », « Affichage de la carte »). */
  label: string
  onPress: () => void
  /**
   * What it toggles is on — GPS following, walking mode, sun mode. The kit's chosen state: the glass
   * gives way to `bg.selected`, the glyph `text.onBrandSubtle`, read as `selected`; edge and shadows
   * stay, it is still on the map.
   */
  selected?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Bouton de carte » 340:4382, raised on 23 Dec. (ADR-0266): the glyph 24 at 2. */
const GLYPH = 24

/**
 * A round button laid on a map (Figma « Bouton de carte » 340:4382) — HIG's map controls, Material 3's
 * icon button on a map. A 56 disc of reading glass (`bg.mapRead`), its edge `border.mapEdge`, the
 * glass's rim and shadow (`elevation.mapGlass`), the glyph 24 in `text.strong`.
 *
 * **Everything that floats on the map is 56** (ADR-0266): the bench's median is 44, but what stands
 * out goes to 56, and a field worker's thumb finds it in the sun. Two stacked buttons stand 12 apart
 * (`spacing.lg`), the stack 24 (`spacing.3xl`) above the footer's main button — the screen places them.
 *
 * Figma also blurs what lies under the glass (20); React Native has no backdrop blur without a
 * native module, and at 90 % the glass reads without it — the blur is the one thing not carried.
 *
 * `selected` (track A of 20 Dec.) takes the kit's chosen state, as `IconButton`'s.
 */
export function MapButton({ icon, label, onPress, selected, testID, style }: MapButtonProps) {
  const { colors, elevation, radius, borderWidth, control } = useTheme()
  // The main button's height, the fields', `IconButton lg`'s: one number for what a thumb reaches.
  const side = control.height.lg
  const press = usePressVeil()
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected !== undefined ? { selected } : undefined}
      style={[
        {
          width: side,
          height: side,
          borderRadius: radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: selected ? colors.bg.selected : colors.bg.mapRead,
          borderWidth: borderWidth.default,
          borderColor: colors.border.mapEdge,
          boxShadow: elevation.mapGlass,
        },
        style,
      ]}
    >
      <Icon name={icon} size={GLYPH} weight={2} color={selected ? colors.text.onBrandSubtle : colors.text.strong} />
      <PressVeil opacity={press.opacity} radius={radius.pill} outset={{ x: borderWidth.default, y: borderWidth.default }} testID={testID ? `${testID}-veil` : undefined} />
    </Pressable>
  )
}
