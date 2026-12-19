import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { MarkTransition } from '../MarkTransition/MarkTransition'

export interface RadioButtonProps {
  /** The choice this mark stands for is the one made. */
  selected?: boolean
  /** The row is being touched: a halo behind the mark, the time of the touch. The row passes it. */
  pressed?: boolean
  /** The choice cannot be made. A sentence near the group says why — never the mark alone. */
  disabled?: boolean
  /**
   * A choice was required and none was made: the empty marks turn red. A chosen mark keeps its
   * green — the error is on the choices still empty. The message sits under the group.
   */
  invalid?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Radio » 178:1272 — the mark, its dot, the halo behind it. A geometry, not a scale. */
const MARK = 20
const DOT = 10
const HALO = 40
/** Figma's own opacities for the halo: ink at 8 %, the brand at 12 % once chosen. */
const HALO_OPACITY = { idle: 0.08, selected: 0.12 }

/**
 * The mark of a single choice — Material 3's « radio button »; HIG has none and draws a check.
 *
 * **A mark, not a control**: 20 × 20 inside a 48 target, and the target is the **whole row** —
 * never the circle alone (Figma's rule). So the mark is hidden from assistive technologies; the
 * row carries `accessibilityRole="radio"` and `accessibilityState={{ checked, disabled }}`, and
 * passes `pressed` down from its own `Pressable`.
 *
 * The dot **stamps** when the choice is made (`MarkTransition`, ADR-0265) and leaves over `exit`.
 *
 * Radio when a button confirms afterwards (a profile → « Continuer »); a check when touching the
 * row applies and closes (a choice sheet).
 */
export function RadioButton({ selected = false, pressed = false, disabled = false, invalid = false, testID, style }: RadioButtonProps) {
  const { colors, radius, borderWidth } = useTheme()
  // Rest: text-subtlest, 4.97:1 on white — above a control's 3:1 (Figma's measure).
  const ring = disabled
    ? colors.border.disabled
    : selected
      ? colors.border.brandSolid
      : invalid
        ? colors.border.errorSolid
        : colors.text.subtlest
  const halo = selected ? colors.bg.brandSolid : colors.text.strong

  return (
    <View
      testID={testID}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width: MARK, height: MARK }, style]}
    >
      {pressed && !disabled ? (
        <View
          testID={testID ? `${testID}-halo` : undefined}
          style={{
            position: 'absolute',
            top: (MARK - HALO) / 2,
            left: (MARK - HALO) / 2,
            width: HALO,
            height: HALO,
            borderRadius: radius.pill,
            backgroundColor: halo,
            opacity: selected ? HALO_OPACITY.selected : HALO_OPACITY.idle,
          }}
        />
      ) : null}
      <View
        testID={testID ? `${testID}-ring` : undefined}
        style={{
          width: MARK,
          height: MARK,
          borderRadius: radius.pill,
          borderWidth: borderWidth.strong,
          borderColor: ring,
          backgroundColor: disabled ? colors.bg.disabled : colors.bg.default,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* The dot stamps when the choice is made and goes over `exit` when it is undone (ADR-0023):
            the ring's box never changes, so the mark can leave as it came. */}
        <MarkTransition show={selected}>
          <View
            testID={testID ? `${testID}-dot` : undefined}
            style={{
              width: DOT,
              height: DOT,
              borderRadius: radius.pill,
              // Disabled, the dot takes the ring's grey: still says which, no longer says « go ».
              backgroundColor: disabled ? colors.border.disabled : colors.bg.brandSolid,
            }}
          />
        </MarkTransition>
      </View>
    </View>
  )
}
