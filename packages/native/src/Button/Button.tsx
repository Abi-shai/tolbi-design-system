import type { ReactNode } from 'react'
import { Pressable, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { Spinner } from '../internal/Spinner'
import { Text } from '../Text/Text'
import { useTheme, type Theme } from '../theme/ThemeProvider'
import type { TypographyRole } from '../tokens/native.js'

/**
 * The style a button wears — the web's words for the web's meanings (ADR-0264 §5):
 * - `primary` — the one main action of a screen, brand fill;
 * - `secondary` — white, bordered, strong ink (Figma « Secondaire »);
 * - `text` — to go somewhere else, always with its chevron (« Texte »);
 * - `danger-secondary` — a destructive action on a red tint with a red hairline (« Danger »);
 * - `danger` — the solid red fill: a confirmation, or « Annuler » during a measurement (« Danger plein »).
 */
export type ButtonVariant = 'primary' | 'secondary' | 'text' | 'danger-secondary' | 'danger'

/** `lg` 56 at the foot of a screen, full width · `md` 48 in a card · `sm` 36 drawn, 48 touched, in a row or a band. */
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps {
  /** The words on the button — also its accessible name, kept while loading. */
  label: string
  variant?: ButtonVariant
  size?: ButtonSize
  /** A glyph before the label. `text` takes none: its chevron is after the label, always. */
  icon?: IconName
  disabled?: boolean
  /** Busy: the label gives way to `loadingLabel` and a spinner, the width holds (ADR-0027). */
  loading?: boolean
  /** What a busy button says. */
  loadingLabel?: string
  onPress?: (event: GestureResponderEvent) => void
  /** Takes the width of its container — the foot of a screen. */
  fullWidth?: boolean
  accessibilityHint?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

interface Geometry {
  height: number
  radius: number
  paddingHorizontal: number
  gap: number
  icon: number
  spinner: number
  chevron: number
  type: TypographyRole
}

const geometry = (theme: Theme, size: ButtonSize, variant: ButtonVariant): Geometry => {
  const { control, spacing } = theme
  // Figma draws `text` in md and sm only; at lg it keeps md's geometry rather than invent one.
  const s = variant === 'text' && size === 'lg' ? 'md' : size
  const base = {
    lg: { paddingHorizontal: spacing['2xl'], gap: spacing.md, icon: 22, spinner: 20, chevron: 18, type: 'labelXlStrong' },
    md: { paddingHorizontal: spacing.xl, gap: spacing.md, icon: 20, spinner: 18, chevron: 18, type: 'labelLgStrong' },
    sm: { paddingHorizontal: spacing.lg, gap: spacing.sm, icon: 16, spinner: 16, chevron: 14, type: 'labelMdStrong' },
  }[s] as Omit<Geometry, 'height' | 'radius'>
  return {
    ...base,
    height: control.height[s],
    radius: control.radius[s],
    // A text button is its words: 4 either side, the hit area carries the rest.
    paddingHorizontal: variant === 'text' ? spacing.xs : base.paddingHorizontal,
  }
}

type State = 'rest' | 'pressed' | 'disabled' | 'loading'

interface Paint {
  background: string
  border?: string
  ink: string
}

/** The Figma component's fills, state by state (Bouton, 10:248). */
const paint = ({ colors: { bg, border, text } }: Theme, variant: ButtonVariant, state: State): Paint => {
  const disabled = { background: bg.disabled, ink: text.disabled }
  switch (variant) {
    case 'primary':
      return {
        rest: { background: bg.brandSolid, ink: text.onBrandSolid },
        pressed: { background: bg.brandSolidHover, ink: text.onBrandSolid },
        disabled,
        loading: { background: bg.brandSubtle, ink: text.onBrandSubtle },
      }[state]
    case 'secondary':
      return {
        rest: { background: bg.default, border: border.default, ink: text.strong },
        pressed: { background: bg.neutral, border: border.default, ink: text.strong },
        disabled: { ...disabled, border: border.subtle },
        loading: { background: bg.neutral, border: border.subtle, ink: text.default },
      }[state]
    case 'text':
      return {
        rest: { background: 'transparent', ink: text.brand },
        pressed: { background: 'transparent', ink: text.brandHover },
        disabled: { background: 'transparent', ink: text.disabled },
        loading: { background: bg.hover, ink: text.brand },
      }[state]
    case 'danger-secondary':
      return {
        rest: { background: bg.errorSubtle, border: border.errorSolid, ink: text.onErrorSubtle },
        pressed: { background: bg.errorSubtleHover, border: border.errorSolid, ink: text.onErrorSubtle },
        // The red hairline is what detaches it from the app's grey; disabled, it goes.
        disabled: { ...disabled, border: border.subtle },
        loading: { background: bg.errorSubtleHover, border: border.onErrorSubtle, ink: text.onErrorSubtle },
      }[state]
    case 'danger':
      return {
        rest: { background: bg.errorSolid, ink: text.onErrorSolid },
        pressed: { background: bg.errorSolidHover, ink: text.onErrorSolid },
        disabled,
        loading: { background: bg.errorSubtle, ink: text.onErrorSubtle },
      }[state]
  }
}

/**
 * The action button (HIG « Buttons », Material 3 « Buttons »). One `primary` per screen.
 */
export function Button({
  label,
  variant = 'primary',
  size = 'md',
  icon,
  disabled = false,
  loading = false,
  loadingLabel = 'Un instant…',
  onPress,
  fullWidth = false,
  accessibilityHint,
  testID,
  style,
}: ButtonProps) {
  const theme = useTheme()
  const g = geometry(theme, size, variant)
  const inert = disabled || loading
  // A 36px button is touched as a 48px one: the platforms' minimum target.
  const slop = Math.max(0, (theme.control.height.md - g.height) / 2)

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={inert}
      hitSlop={slop ? { top: slop, bottom: slop } : undefined}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inert, busy: loading }}
      style={({ pressed }) => {
        const p = paint(theme, variant, loading ? 'loading' : disabled ? 'disabled' : pressed ? 'pressed' : 'rest')
        return [
          {
            height: g.height,
            borderRadius: g.radius,
            paddingHorizontal: g.paddingHorizontal,
            backgroundColor: p.background,
            borderWidth: p.border ? theme.borderWidth.default : 0,
            borderColor: p.border,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: g.gap,
            alignSelf: fullWidth ? 'stretch' : 'flex-start',
          },
          style,
        ]
      }}
    >
      {({ pressed }) => {
        const p = paint(theme, variant, loading ? 'loading' : disabled ? 'disabled' : pressed ? 'pressed' : 'rest')
        return (
          <>
            {/* The body keeps its place while loading, unseen, so the width holds (ADR-0027). */}
            <Body hidden={loading} gap={g.gap}>
              {variant !== 'text' && icon ? <Icon name={icon} size={g.icon} color={p.ink} /> : null}
              <Text variant={g.type} style={{ color: p.ink }} numberOfLines={1}>
                {label}
              </Text>
              {variant === 'text' ? <Icon name="chevron-right" size={g.chevron} color={p.ink} /> : null}
            </Body>
            {loading ? (
              <View
                style={{
                  position: 'absolute',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.md,
                }}
                importantForAccessibility="no-hide-descendants"
                accessibilityElementsHidden
              >
                <Spinner size={g.spinner} color={p.ink} />
                <Text variant={g.type} style={{ color: p.ink }} numberOfLines={1}>
                  {loadingLabel}
                </Text>
              </View>
            ) : null}
          </>
        )
      }}
    </Pressable>
  )
}

function Body({ hidden, gap, children }: { hidden: boolean; gap: number; children: ReactNode }) {
  return (
    <View
      style={{ flexDirection: 'row', alignItems: 'center', gap, opacity: hidden ? 0 : 1 }}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
      accessibilityElementsHidden={hidden}
    >
      {children}
    </View>
  )
}
