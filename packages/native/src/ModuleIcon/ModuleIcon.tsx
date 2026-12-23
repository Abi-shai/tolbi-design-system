import { useId } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import Svg from 'react-native-svg'
import { asDrawn, illustrations, logos, luminosity, moduleAliases, type ModuleName, type ModuleVariant } from './registry'

export interface ModuleIconProps {
  module: ModuleName
  /**
   * `logo` — the drawing on its rounded tile, what a surface shows when the module stands alone.
   * `illustration` — the drawing alone, the primitive: what a component reaches for when it is
   * already the module's surface (a `ModuleTile`, a row, a card — ADR-0041).
   */
  variant?: ModuleVariant
  /** The artwork's box, the drawing's height (ADR-0043). Its grid is 48; the mobile draws 44 and 36. */
  size?: number
  /**
   * The accessible name, the module's by default. `null` where the module's name is written
   * beside it (a tile, a row): the drawing is then decoration.
   */
  label?: string | null
  /**
   * The drawing in black and white — an empty screen's sign (Figma 1049:6039, 23 Dec.): each colour
   * becomes the grey of its own luminosity, as Figma's `Luminosity` blend draws it, so the drawing
   * keeps its light and dark parts and loses its hues. Nothing is chosen yet: the module says what
   * the screen will hold.
   */
  monochrome?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * A module's drawing — the web's `ModuleIcon` (ADR-0005), the **same** drawings: the registry is
 * generated from the web's artwork (`npm run module-art`), so the two kits cannot drift.
 *
 * Ids are the instance's (ADR-0249): a module drawn twice on a screen — a tile and a row — must not
 * share a mask, or one copy paints the other's. react-native-svg scopes ids per `Svg` on the phone,
 * but the catalogue renders to one HTML document, where they would collide.
 */
export function ModuleIcon({ module, variant = 'logo', size = 48, label, monochrome = false, testID, style }: ModuleIconProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const name = (moduleAliases as Record<string, string>)[module] ?? module
  const art = (variant === 'illustration' ? illustrations : logos)[name as keyof typeof logos]
  const spoken = label === undefined ? name : label
  const a11y = spoken
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: spoken }
    : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const }

  return (
    <View testID={testID} {...a11y} style={[{ width: size, height: size }, style]}>
      {art ? (
        <Svg width={size} height={size} viewBox={art.viewBox} fill="none">
          {art.draw(uid, monochrome ? luminosity : asDrawn)}
        </Svg>
      ) : null}
    </View>
  )
}
