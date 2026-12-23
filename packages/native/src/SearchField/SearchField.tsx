import { forwardRef, useRef, useState, type ForwardedRef } from 'react'
import { Pressable, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import type { TextFieldAction } from '../TextField/TextField'
import { PressVeil, usePressVeil } from '../internal/PressVeil'
import { Icon } from '../Icon/Icon'
import { fieldBox, fieldText } from '../internal/fieldBox'

export interface SearchFieldProps extends Omit<TextInputProps, 'style'> {
  /** What is searched (« Rechercher un producteur ») — it also names the field: there is no label. */
  placeholder?: string
  /** The clear button's name for a screen reader. */
  clearLabel?: string
  /** After the clear button emptied the field (`onChangeText('')` is called first). */
  onClear?: () => void
  /**
   * An action at the box's end, after a rule — scanning a card beside the producers' search (track A
   * of 20 Dec.): one height, nothing to align. A 24 glyph in a 48 target. « Effacer » takes its place
   * while there is text.
   */
  action?: TextFieldAction
  /**
   * `map` lays the box on a map, in the map buttons' reading glass (Figma « Recherche », Surface=Carte):
   * `bg.mapRead`, the edge `border.mapEdge`, `elevation.mapGlass` — at 56, as everything that floats on
   * the map (ADR-0266). Focus is still the brand contour.
   */
  surface?: 'page' | 'map'
  style?: StyleProp<ViewStyle>
}

const GAP = 10
const GLYPH = 20
/** The clear button's target (Figma: 32), the glyph centred in it. */
const CLEAR = 32
/** The action's glyph (24, a control's) and the rule before it (24 high, the glyph's). */
const ACTION_GLYPH = 24
const ACTION_RULE = 24

/**
 * The search at the head of a page or a sheet — HIG's « search field », Material 3's « search
 * bar ». Figma « Recherche » 154:607 (track B of 10 Dec.): the text field's box **at the text field's
 * height** (56, `control.height.lg` — Figma drew 48; a box drawn like a field and 8 lower read as a
 * shrunken field, and of 16 apps on Mobbin those whose search shares the fields' drawing give it their
 * height, ADR-0264); a 20 magnifier at the start and **no
 * label** — the placeholder says what is searched, and names the field. Focus is the brand
 * contour. As soon as there is text, « Effacer » (`circle-x` in a 32 target) at the end; it
 * empties the field and keeps the focus there. Never capitalised nor corrected by default (adoption,
 * 20 Dec.) — a prop the product passes still wins.
 */
export const SearchField = forwardRef(function SearchField(
  { placeholder = 'Rechercher…', clearLabel = 'Effacer', onClear, action, surface = 'page', value, defaultValue, onChangeText, onFocus, onBlur, accessibilityLabel, testID, style, ...input }: SearchFieldProps,
  ref: ForwardedRef<TextInput>,
) {
  const theme = useTheme()
  const { colors, spacing, control, radius, borderWidth, elevation } = theme
  const press = usePressVeil()
  const actionPress = usePressVeil()
  const [focused, setFocused] = useState(false)
  const [own, setOwn] = useState(defaultValue ?? '')
  const text = value ?? own
  const inner = useRef<TextInput | null>(null)
  const { box, inset } = fieldBox(theme, { active: focused })

  const change = (next: string) => {
    if (value === undefined) setOwn(next)
    onChangeText?.(next)
  }

  return (
    <View
      testID={testID ? `${testID}-box` : undefined}
      style={[
        box,
        // On the map: the reading glass, its edge and shadow; the brand contour still wins on focus.
        surface === 'map' && { backgroundColor: colors.bg.mapRead, boxShadow: elevation.mapGlass, ...(focused ? null : { borderColor: colors.border.mapEdge }) },
        {
          height: control.height.lg,
          paddingLeft: inset(spacing.xl),
          // With an action, its 48 target reaches the box's end (4 in); without, the clear's 32 sits 12 in.
          paddingRight: inset(action ? spacing.xs : spacing.lg),
          flexDirection: 'row',
          alignItems: 'center',
          gap: GAP,
        },
        style,
      ]}
    >
      <Icon name="search" size={GLYPH} weight={2} color={colors.text.subtle} testID={testID ? `${testID}-icon` : undefined} />
      <TextInput
        ref={(node) => {
          inner.current = node
          if (typeof ref === 'function') ref(node)
          else if (ref) ref.current = node
        }}
        testID={testID}
        // A search is a few letters of a name, a place, a number: never capitalised, never corrected.
        // Set before the product's props, so it can still say otherwise.
        autoCapitalize="none"
        autoCorrect={false}
        {...input}
        value={value}
        defaultValue={defaultValue}
        onChangeText={change}
        placeholder={placeholder}
        accessibilityRole="search"
        accessibilityLabel={accessibilityLabel ?? placeholder}
        placeholderTextColor={colors.text.placeholder}
        cursorColor={colors.border.brandSolid}
        selectionColor={colors.border.brandSolid}
        returnKeyType="search"
        onFocus={(e) => {
          setFocused(true)
          onFocus?.(e)
        }}
        onBlur={(e) => {
          setFocused(false)
          onBlur?.(e)
        }}
        style={[fieldText(theme, {}), { flex: 1 }]}
      />
      {text ? (
        <Pressable
          testID={testID ? `${testID}-clear` : undefined}
          accessibilityRole="button"
          accessibilityLabel={clearLabel}
          onPressIn={press.onPressIn}
          onPressOut={press.onPressOut}
          onPress={() => {
            if (value === undefined) inner.current?.clear()
            change('')
            onClear?.()
            inner.current?.focus()
          }}
          style={{ width: CLEAR, height: CLEAR, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="circle-x" size={GLYPH} weight={2} color={colors.text.subtlest} testID={testID ? `${testID}-clear-glyph` : undefined} />
          <PressVeil opacity={press.opacity} radius={radius.pill} testID={testID ? `${testID}-clear-veil` : undefined} />
        </Pressable>
      ) : action ? (
        <>
          <View testID={testID ? `${testID}-rule` : undefined} style={{ width: borderWidth.default, height: ACTION_RULE, backgroundColor: colors.border.default }} />
          <Pressable
            testID={testID ? `${testID}-action` : undefined}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            onPress={action.onPress}
            onPressIn={actionPress.onPressIn}
            onPressOut={actionPress.onPressOut}
            style={{ width: control.height.md, height: control.height.md, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name={action.icon} size={ACTION_GLYPH} weight={2} color={colors.text.strong} testID={testID ? `${testID}-action-glyph` : undefined} />
            <PressVeil opacity={actionPress.opacity} radius={radius.pill} testID={testID ? `${testID}-action-veil` : undefined} />
          </Pressable>
        </>
      ) : null}
    </View>
  )
})
