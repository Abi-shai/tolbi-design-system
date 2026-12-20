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

/** Figma « Bouton de carte » 340:4382: a 44 disc, the glyph 22 at 2. */
const SIDE = 44
const GLYPH = 22

/**
 * A round button laid on a map (Figma « Bouton de carte » 340:4382) — HIG's map controls, Material 3's
 * icon button on a map. A 44 disc of reading glass (`bg.mapRead`), its edge `border.mapEdge`, the
 * glass's rim and shadow (`elevation.mapGlass`), the glyph 22 in `text.strong`.
 *
 * Figma also blurs what lies under the glass (20); React Native has no backdrop blur without a
 * native module, and at 90 % the glass reads without it — the blur is the one thing not carried.
 *
 * `selected` (track A of 20 Dec.) takes the kit's chosen state, as `IconButton`'s.
 */
export function MapButton({ icon, label, onPress, selected, testID, style }: MapButtonProps) {
  const { colors, elevation, radius, borderWidth } = useTheme()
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
          width: SIDE,
          height: SIDE,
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
