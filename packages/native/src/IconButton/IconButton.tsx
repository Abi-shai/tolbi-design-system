import { Pressable, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { useTheme, type Theme } from '../theme/ThemeProvider'

/**
 * Where the button stands:
 * - `standard` — no ground, on a sheet or on the page's ground (a sheet's ✕, a passage's « Retour »);
 * - `tonal` — on the header's band, a 14 % white ground under the band's ink.
 */
export type IconButtonVariant = 'standard' | 'tonal'

/**
 * `sm` 44 drawn, 48 touched (a page's back) · `md` 48 · `lg` 56, square — the home's settings, at the
 * corners of the organisation tile beside it.
 */
export type IconButtonSize = 'sm' | 'md' | 'lg'

export interface IconButtonProps {
  icon: IconName
  /** Its name — a glyph alone says nothing to a screen reader (« Retour », « Fermer », « Paramètres »). */
  label: string
  variant?: IconButtonVariant
  size?: IconButtonSize
  onPress?: (event: GestureResponderEvent) => void
  disabled?: boolean
  accessibilityHint?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Bouton à icône » (page 09, 655:4327): the glyph 24 at 2.5 at every size. */
const GLYPH = 24
const SM = 44
/** The tonal glyph when off — the band has no disabled ink, so the glyph fades. */
const TONAL_DISABLED_OPACITY = 0.4

const side = (theme: Theme, size: IconButtonSize) => (size === 'sm' ? SM : theme.control.height[size])

/**
 * A button that is a glyph alone — Material 3's « icon button », HIG's toolbar button (Figma « Bouton à
 * icône »). The one drawing of a ✕, a back arrow or the settings: `TopAppBar` and `BottomSheetHeader`
 * render it rather than redraw it (ADR-0001).
 *
 * `standard` has no ground; under the finger a veil (`bg.veilHover`, text-strong at 10 %) darkens
 * whatever it stands on, its ink `text.strong`, `text.disabled` when off. `tonal` sits on the header's
 * band on `bg.headerControl` (white 14 %), pressed `bg.headerControlHover` (24 %), its ink
 * `text.onBrandSolid`; off, the glyph fades to 40 %.
 *
 * The target is 48 at least: `sm` is drawn 44 and touched 48 — Material 3 draws its icon button 40 in
 * a 48 target. `sm` and `md` are round; `lg` is a 56 square with a 48 control's curve. A press changes
 * a ground, never a size.
 *
 * Not on a map (`MapButton`, glass) and not inside a field (a field's action is an ornament).
 */
export function IconButton({
  icon,
  label,
  variant = 'standard',
  size = 'md',
  onPress,
  disabled = false,
  accessibilityHint,
  testID,
  style,
}: IconButtonProps) {
  const theme = useTheme()
  const { colors, control, radius } = theme
  const s = side(theme, size)
  const slop = Math.max(0, (control.height.md - s) / 2)
  const tonal = variant === 'tonal'
  const ink = tonal ? colors.text.onBrandSolid : disabled ? colors.text.disabled : colors.text.strong

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      hitSlop={slop || undefined}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      style={({ pressed }) => {
        const down = pressed && !disabled
        return [
          {
            width: s,
            height: s,
            borderRadius: size === 'lg' ? control.radius.md : radius.pill,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: tonal
              ? down
                ? colors.bg.headerControlHover
                : colors.bg.headerControl
              : down
                ? colors.bg.veilHover
                : 'transparent',
          },
          style,
        ]
      }}
    >
      <View style={{ opacity: tonal && disabled ? TONAL_DISABLED_OPACITY : 1 }} testID={testID ? `${testID}-glyph` : undefined}>
        <Icon name={icon} size={GLYPH} weight={2.5} color={ink} />
      </View>
    </Pressable>
  )
}
