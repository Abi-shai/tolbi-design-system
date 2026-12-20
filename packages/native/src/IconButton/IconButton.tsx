import { Pressable, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { useTheme, type Theme } from '../theme/ThemeProvider'

/**
 * Where the button stands:
 * - `standard` — no ground, on a sheet or on the page's ground (a sheet's ✕, a passage's « Retour »);
 * - `tonal` — on the header's band, a 14 % white ground under the band's ink;
 * - `filled` — the brand disc, the one action of a composer (send, the microphone): Material 3's
 *   « filled » icon button. The glyph says the state (`mic`, `arrow-up`, `square` while recording).
 */
export type IconButtonVariant = 'standard' | 'tonal' | 'filled'

/**
 * `xs` 32 drawn, 48 touched, its glyph 16 in `text.subtle` — actions under the words of a bubble
 * (vote, read aloud) · `sm` 44 drawn, 48 touched (a page's back) · `md` 48 · `lg` 56, square — the
 * home's settings, at the corners of the organisation tile beside it.
 */
export type IconButtonSize = 'xs' | 'sm' | 'md' | 'lg'

/** `danger` — a destructive action (a trash): red at rest, so the danger is said before the gesture. */
export type IconButtonTone = 'neutral' | 'danger'

export interface IconButtonProps {
  icon: IconName
  /** Its name — a glyph alone says nothing to a screen reader (« Retour », « Fermer », « Paramètres »). */
  label: string
  variant?: IconButtonVariant
  size?: IconButtonSize
  /**
   * The thing it toggles is on — the torch, GPS following, sun mode, a vote. The kit's chosen state:
   * `bg.selected` under `text.onBrandSubtle`, read as `selected`. Change the glyph or the label too
   * when the action's meaning flips. `standard` only.
   */
  selected?: boolean
  /** `standard` only. */
  tone?: IconButtonTone
  onPress?: (event: GestureResponderEvent) => void
  disabled?: boolean
  accessibilityHint?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Bouton à icône » (page 09, 655:4327): the glyph 24 at 2.5; `xs` 16 at 2 (track A of 20 Dec.). */
const GLYPH = 24
const XS = 32
const XS_GLYPH = 16
const SM = 44
/** The tonal glyph when off — the band has no disabled ink, so the glyph fades. */
const TONAL_DISABLED_OPACITY = 0.4

const side = (theme: Theme, size: IconButtonSize) => (size === 'xs' ? XS : size === 'sm' ? SM : theme.control.height[size])

/** The ground at rest and pressed, and the ink — one place for every variant and state. */
function paint(
  { colors }: Theme,
  variant: IconButtonVariant,
  size: IconButtonSize,
  selected: boolean,
  danger: boolean,
  disabled: boolean,
): { rest: string; down: string; ink: string } {
  if (variant === 'tonal') return { rest: colors.bg.headerControl, down: colors.bg.headerControlHover, ink: colors.text.onBrandSolid }
  if (variant === 'filled') {
    return disabled
      ? { rest: colors.bg.disabled, down: colors.bg.disabled, ink: colors.text.disabled }
      : { rest: colors.bg.brandSolid, down: colors.bg.brandSolidHover, ink: colors.text.onBrandSolid }
  }
  if (disabled) return { rest: selected ? colors.bg.disabled : 'transparent', down: 'transparent', ink: colors.text.disabled }
  if (selected) return { rest: colors.bg.selected, down: colors.bg.selectedHover, ink: colors.text.onBrandSubtle }
  // Under the finger the danger takes its tint and that tint's exact ink (ADR-0009).
  if (danger) return { rest: 'transparent', down: colors.bg.errorSubtle, ink: colors.text.error }
  return { rest: 'transparent', down: colors.bg.veilHover, ink: size === 'xs' ? colors.text.subtle : colors.text.strong }
}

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
 *
 * Asked for by the app (20 Dec., tracks A): `selected` takes the kit's chosen state (`bg.selected`,
 * `text.onBrandSubtle` — `Chip`'s, `ListItem`'s); `tone="danger"` is red at rest (`text.error`) and
 * pressed on `bg.errorSubtle` under its exact ink; `xs` is 32 drawn and 48 touched, its glyph 16 at 2
 * in `text.subtle` — the actions under a bubble's words step back; `filled` is the brand disc of a
 * composer, `bg.disabled` when off. `selected` and `tone` are `standard`'s.
 */
export function IconButton({
  icon,
  label,
  variant = 'standard',
  size = 'md',
  selected,
  tone = 'neutral',
  onPress,
  disabled = false,
  accessibilityHint,
  testID,
  style,
}: IconButtonProps) {
  const theme = useTheme()
  const { control, radius } = theme
  const s = side(theme, size)
  const slop = Math.max(0, (control.height.md - s) / 2)
  const standard = variant === 'standard'
  const on = standard && selected === true
  const p = paint(theme, variant, size, on, standard && tone === 'danger', disabled)
  const glyph = size === 'xs' ? XS_GLYPH : GLYPH

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      hitSlop={slop || undefined}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={standard && selected !== undefined ? { disabled, selected } : { disabled }}
      style={({ pressed }) => [
        {
          width: s,
          height: s,
          borderRadius: size === 'lg' ? control.radius.md : radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: pressed && !disabled ? p.down : p.rest,
        },
        style,
      ]}
    >
      {({ pressed }) => (
        <View style={{ opacity: variant === 'tonal' && disabled ? TONAL_DISABLED_OPACITY : 1 }} testID={testID ? `${testID}-glyph` : undefined}>
          <Icon
            name={icon}
            size={glyph}
            weight={size === 'xs' ? 2 : 2.5}
            // Pressed, a danger's glyph takes its tint's exact ink.
            color={pressed && !disabled && standard && !on && tone === 'danger' ? theme.colors.text.onErrorSubtle : p.ink}
          />
        </View>
      )}
    </Pressable>
  )
}
