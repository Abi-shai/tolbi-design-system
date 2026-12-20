import type { ReactNode } from 'react'
import { Pressable, View, type AccessibilityRole, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { RadioButton } from '../RadioButton/RadioButton'
import { Checkbox } from '../Checkbox/Checkbox'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'
import { TintedSurface } from '../internal/surface'

/**
 * What closes the row, and so what touching it does (Figma's `Fin`):
 * - `radio` — a choice a button confirms afterwards (a profile → « Continuer »);
 * - `check` — a choice the touch applies at once (a choice sheet); the place is kept when unchosen;
 * - `chevron` — the row leads elsewhere.
 * Absent, the row is read, not touched.
 */
/** `checkbox`: one choice among several (track A of 20 Dec.) — a box, announced as a checkbox. */
export type ListItemEnd = 'radio' | 'check' | 'checkbox' | 'chevron'

export interface ListItemProps {
  title: string
  /** Under the title, two lines at most, then an ellipsis. */
  description?: string
  /** A short value at the line's end (« +221 »). */
  detail?: string
  /**
   * The listed object, at its true size: a `Flag`, an `Avatar` (a person, or an organisation with
   * `shape="square"`), a profile picture. An `Avatar` takes its ring of white by itself on a chosen
   * row. For a setting's glyph, pass `icon` instead.
   */
  leading?: ReactNode
  /** A setting's glyph, 24 in `text-strong`. Not with `leading`, which outweighs it. */
  icon?: IconName
  end?: ListItemEnd
  /** The chosen row: `bg-selected`, its words in `on-brand-subtle`, the title semibold. */
  selected?: boolean
  onPress?: () => void
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Ligne de liste » 246:772: the end's place, the glyph of a setting at the head. */
const END = 20
const MIN_HEIGHT = 56
const HEAD_GLYPH = 24

/**
 * One row of a list — Material 3's « list item », HIG's row (Figma « Ligne de liste » 246:772).
 * Minimum 56 high, 12 / 16 inside, 12 between its parts, corners of 6: it sits in a `ListGroup`,
 * which rounds the block's outer corners and keeps 3 between rows.
 *
 * The **whole row** is the target, never the mark alone: a `radio` or `check` row is a radio to a
 * screen reader (`checked` = `selected`), a `checkbox` row a checkbox — one choice among several, its
 * mark a box (`Checkbox`) — a `chevron` row a button, a row with no end and no
 * `onPress` is plain text. The radio's halo follows the row's touch.
 *
 * The glyphs — the check, the chevron, a setting's icon — stay `text-strong` on a chosen row, as
 * Figma draws them; only the words take the tint's ink.
 */
export function ListItem({ title, description, detail, leading, icon, end, selected = false, onPress, testID, style }: ListItemProps) {
  const { colors, spacing, radius } = useTheme()
  const press = usePressVeil()
  const ink = selected ? 'onBrandSubtle' : undefined
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const choice = end === 'radio' || end === 'check' || end === 'checkbox'
  const role: AccessibilityRole | undefined =
    end === 'checkbox' ? 'checkbox' : choice ? 'radio' : end === 'chevron' || onPress ? 'button' : undefined

  const content = (pressed: boolean) => (
    <>
      {leading ?? (icon ? <Icon name={icon} size={HEAD_GLYPH} weight={2} color={colors.text.strong} testID={id('icon')} /> : null)}
      <View style={{ flex: 1, gap: spacing.xxs }}>
        <Text variant={selected ? 'labelLgStrong' : 'labelLg'} color={ink ?? 'strong'} testID={id('title')}>
          {title}
        </Text>
        {description ? (
          <Text variant="bodySm" color={ink ?? 'subtle'} numberOfLines={2} ellipsizeMode="tail" testID={id('description')}>
            {description}
          </Text>
        ) : null}
      </View>
      {detail ? (
        <Text variant="bodyMd" color={ink ?? 'subtle'} testID={id('detail')}>
          {detail}
        </Text>
      ) : null}
      {end === 'radio' ? <RadioButton selected={selected} pressed={pressed} testID={id('radio')} /> : null}
      {end === 'checkbox' ? <Checkbox selected={selected} testID={id('checkbox')} /> : null}
      {end === 'check' ? (
        <View testID={id('end')} style={{ width: END, height: END }}>
          {selected ? <Icon name="check" size={END} weight={2} color={colors.text.strong} /> : null}
        </View>
      ) : null}
      {end === 'chevron' ? <Icon name="chevron-right" size={END} weight={1.5} color={colors.text.strong} testID={id('end')} /> : null}
    </>
  )

  const box: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    minHeight: MIN_HEIGHT,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.inner,
    backgroundColor: selected ? colors.bg.selected : colors.bg.default,
  }

  return (
    <TintedSurface.Provider value={selected}>
      {role ? (
        <Pressable
          testID={testID}
          onPress={onPress}
          accessibilityRole={role}
          accessibilityState={choice ? { checked: selected } : undefined}
          onPressIn={press.onPressIn}
          onPressOut={press.onPressOut}
          style={[box, style]}
        >
          {({ pressed }) => (
            <>
              {content(pressed)}
              <PressVeil opacity={press.opacity} radius={radius.inner} testID={id('veil')} />
            </>
          )}
        </Pressable>
      ) : (
        <View testID={testID} style={[box, style]}>
          {content(false)}
        </View>
      )}
    </TintedSurface.Provider>
  )
}
