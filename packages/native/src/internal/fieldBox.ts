import { Platform, type TextStyle, type ViewStyle } from 'react-native'
import type { Theme } from '../theme/ThemeProvider'

export interface FieldBoxState {
  /** Focused, or a list open: the 2px brand contour. */
  active?: boolean
  invalid?: boolean
  disabled?: boolean
}

/**
 * The one box of every field (Figma « Champ de saisie » 152:690 and its family): white on the grey
 * page, `control.radius.md` (14), a 1px `border-default` contour; 2px `border-brand-solid` when
 * active, 2px `border-error-solid` when invalid, the system's disabled. Disabled outweighs invalid,
 * invalid outweighs active — an error stays red while one corrects it.
 *
 * Figma draws its strokes **inside** the frame, so the padding never moves when the contour
 * thickens; React Native's border eats into the box, so the padding gives back what the border
 * takes (`inset`): the text stays put between rest and focus.
 */
export function fieldBox(theme: Theme, { active = false, invalid = false, disabled = false }: FieldBoxState) {
  const { colors, borderWidth, control } = theme
  const width = !disabled && (invalid || active) ? borderWidth.strong : borderWidth.default
  const box: ViewStyle = {
    borderRadius: control.radius.md,
    borderWidth: width,
    borderColor: disabled
      ? colors.border.disabled
      : invalid
        ? colors.border.errorSolid
        : active
          ? colors.border.brandSolid
          : colors.border.default,
    backgroundColor: disabled ? colors.bg.disabled : colors.bg.default,
  }
  return { box, inset: (padding: number) => padding - width }
}

/**
 * The typed text: `bodyLg` in `text-default` (`text-disabled` when disabled). A single-line
 * `TextInput` drops the role's line height — on iOS it pushes the text off the box's centre — and
 * takes it as its height instead; Android's font padding goes too.
 */
export function fieldText(theme: Theme, { disabled = false, multiline = false }: { disabled?: boolean; multiline?: boolean }): TextStyle {
  const { lineHeight, ...role } = theme.typography.bodyLg
  return {
    ...role,
    ...(multiline ? { lineHeight } : { height: lineHeight }),
    color: disabled ? theme.colors.text.disabled : theme.colors.text.default,
    paddingVertical: 0,
    paddingHorizontal: 0,
    includeFontPadding: false,
    // The box draws the focus (2px brand contour); on the web the browser would draw a second one
    // (react-native-web passes `none`, which React Native's types do not list).
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null),
  }
}
