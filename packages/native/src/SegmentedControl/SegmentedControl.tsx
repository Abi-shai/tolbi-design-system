import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Animated, Pressable, View, type LayoutChangeEvent, type PressableProps, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { Text } from '../Text/Text'
import { useReducedMotion } from '../internal/useReducedMotion'
import { travel } from '../internal/motion'
import { PressVeil, usePressVeil } from '../internal/PressVeil'
import { useTheme } from '../theme/ThemeProvider'

export interface SegmentedOption<T extends string = string> {
  value: T
  /** « Scanner », « Saisir le numéro ». */
  label: string
  /** A glyph before the word, at the word's ink (Figma « Contrôle segmenté », S2). */
  icon?: IconName
  /**
   * This mode cannot be chosen now — « Scanner » offline (adoption, 20 Dec.). The segment stays in
   * its place, greyed (`text.disabled`; on the camera, its ink at 40 %), announced unavailable, and a
   * touch does nothing. Say why near the control: the grey alone does not.
   */
  disabled?: boolean
}

/** `default` on the mobile ground · `camera` over the camera's image, which has no mode. */
export type SegmentedControlSurface = 'default' | 'camera'

export interface SegmentedControlProps<T extends string = string> {
  options: readonly SegmentedOption<T>[]
  value: T
  /** One touch applies the segment: there is nothing to confirm. */
  onChange: (value: T) => void
  surface?: SegmentedControlSurface
  /** The group's name, read before its segments (« Mode d’identification »). */
  accessibilityLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** The rail's margin around the thumb and between segments — ListGroup's seam (Figma gap/segment). */
const SEAM = 3
/** A disabled segment over the camera's image: its ink at 40 %, as the tonal glyph fades on the band. */
const CAMERA_OFF = 0.4

interface Box {
  x: number
  width: number
}

/**
 * A choice between a few modes of the same screen (HIG « segmented control », Material 3
 * « segmented button ») — the INA card's « Scanner » / « Saisir le numéro ». Drawn as iOS draws it
 * (benchmark of section 55): a **rail recessed** into the ground and a **thumb raised** off it
 * (`bg.segmentRail`, `bg.segmentThumb` + `elevation.surface`); no brand tint, the thumb alone says
 * which mode is on. The sizes are the kit's, the medium Button's: 48 high (`control.height.md`), rail
 * curved 14, thumb 10, 3 of rail around it; words `labelLg`, the chosen one `labelLgStrong` in
 * `text.strong`; a glyph of 20 at the word's ink.
 *
 * **Each segment is as wide as its content**, and the room left is shared equally — iOS's
 * `apportionsSegmentWidthsByContent`. With equal halves, « Saisir le numéro » and its glyph touched
 * the thumb's edge; shared by content, the thumb keeps one margin on both sides whichever mode is
 * chosen (16 at 328 wide), never under `spacing.xl`.
 *
 * The thumb **slides** to the touched segment on `motion.spring.fast` — a spring, not a duration,
 * so a change of mind mid-travel turns it round without a jolt (ADR-0265); under reduced motion it
 * is placed, not travelled — a selection that jumps still says which mode is on. A segment pressed
 * takes the kit's veil; the chosen one does not, touching it does nothing. A radio group: one mode
 * at a time.
 */
export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  surface = 'default',
  accessibilityLabel,
  testID,
  style,
}: SegmentedControlProps<T>) {
  const { colors, control, elevation, motion, spacing } = useTheme()
  const reduced = useReducedMotion()
  const camera = surface === 'camera'
  const rail = camera ? colors.bg.segmentRailCamera : colors.bg.segmentRail
  const thumb = camera ? colors.bg.onCamera : colors.bg.segmentThumb
  const rest = camera ? colors.text.onCamera : colors.text.default
  const chosen = camera ? colors.text.onCameraThumb : colors.text.strong

  const [boxes, setBoxes] = useState<Record<string, Box>>({})
  const x = useRef(new Animated.Value(0)).current
  const width = useRef(new Animated.Value(0)).current
  const placed = useRef(false)
  const target = boxes[value]

  useEffect(() => {
    if (!target) return
    // The first place is set, not travelled to: nothing moved yet.
    if (!placed.current || reduced) {
      x.setValue(target.x)
      width.setValue(target.width)
      placed.current = true
      return
    }
    // A spring, not a duration (ADR-0265): touched again mid-travel, the thumb turns round at the
    // speed it had. Never stopped before the next travel — a stopped spring hands on no velocity.
    travel(x, target.x, motion.spring.fast, { useNativeDriver: false }).start()
    travel(width, target.width, motion.spring.fast, { useNativeDriver: false }).start()
  }, [target?.x, target?.width, reduced, motion, x, width])

  useEffect(() => () => {
    x.stopAnimation()
    width.stopAnimation()
  }, [x, width])

  const measure = (v: T) => (e: LayoutChangeEvent) => {
    const { x: bx, width: bw } = e.nativeEvent.layout
    setBoxes((b) => (b[v]?.x === bx && b[v]?.width === bw ? b : { ...b, [v]: { x: bx, width: bw } }))
  }

  const thumbStyle = { backgroundColor: thumb, borderRadius: control.radius.sm, boxShadow: elevation.surface }

  return (
    <View
      testID={testID}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[
        {
          flexDirection: 'row',
          height: control.height.md,
          padding: SEAM,
          gap: SEAM,
          borderRadius: control.radius.md,
          backgroundColor: rail,
        },
        style,
      ]}
    >
      {target ? (
        <Animated.View
          testID={testID ? `${testID}-thumb` : undefined}
          pointerEvents="none"
          style={[thumbStyle, { position: 'absolute', top: SEAM, bottom: SEAM, left: x, width }]}
        />
      ) : null}
      {options.map((option) => {
        const on = option.value === value
        const off = option.disabled === true && !on
        const ink = off && !camera ? colors.text.disabled : on ? chosen : rest
        return (
          <Segment
            key={option.value}
            chosen={on || off}
            disabled={off}
            veilRadius={control.radius.sm}
            testID={testID ? `${testID}-${option.value}` : undefined}
            onPress={() => !on && !off && onChange(option.value)}
            onLayout={measure(option.value)}
            // The thumb is 42 high; the touch reaches the rail's 48.
            hitSlop={{ top: SEAM, bottom: SEAM }}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: on, selected: on, disabled: off }}
            style={[
              {
                flexGrow: 1,
                flexShrink: 1,
                flexBasis: 'auto',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: spacing.md,
                paddingHorizontal: spacing.xl,
                borderRadius: control.radius.sm,
              },
              // Until the segments are measured the chosen one wears the thumb itself, so the first
              // frame already says which mode is on.
              on && !target ? thumbStyle : null,
            ]}
          >
            {/* On the camera there is no disabled ink: the segment's own ink fades instead. */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexShrink: 1, opacity: off && camera ? CAMERA_OFF : 1 }} testID={testID ? `${testID}-${option.value}-content` : undefined}>
              {option.icon ? <Icon name={option.icon} size={20} color={ink} /> : null}
              <Text variant={on ? 'labelLgStrong' : 'labelLg'} style={{ color: ink, flexShrink: 1 }} numberOfLines={1}>
                {option.label}
              </Text>
            </View>
          </Segment>
        )
      })}
    </View>
  )
}

/** A segment: the press's veil on its own 42, never on the chosen one nor an off one — touching them does nothing. */
function Segment({ chosen, veilRadius, testID, children, ...props }: PressableProps & { chosen: boolean; veilRadius: number; children: ReactNode }) {
  const press = usePressVeil(chosen)
  return (
    <Pressable {...props} testID={testID} onPressIn={press.onPressIn} onPressOut={press.onPressOut}>
      {children}
      <PressVeil opacity={press.opacity} radius={veilRadius} testID={testID ? `${testID}-veil` : undefined} />
    </Pressable>
  )
}
