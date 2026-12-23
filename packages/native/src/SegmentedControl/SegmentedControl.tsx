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
  /**
   * A glyph before the word, at the word's ink (Figma « Contrôle segmenté », S2). Required when
   * `labels` is `false`: the glyph is then all the segment shows.
   */
  icon?: IconName
  /**
   * This mode cannot be chosen now — « Scanner » offline (adoption, 20 Dec.). The segment stays in
   * its place, greyed (`text.disabled`; on the camera, its ink at 40 %), announced unavailable, and a
   * touch does nothing. Say why near the control: the grey alone does not.
   */
  disabled?: boolean
}

/**
 * `default` on the mobile ground · `camera` over the camera's image, which has no mode · `map`
 * straight on the basemap, in the map controls' glass.
 */
export type SegmentedControlSurface = 'default' | 'camera' | 'map'

/**
 * The height of the field beside it on the same line (owner, 23 Dec.): `sm` 44 beside the map's
 * search · `md` 48 on its own · `lg` 56 beside a page's search (`SearchField`) — IconButton's ladder.
 */
export type SegmentedControlSize = 'sm' | 'md' | 'lg'

/**
 * `equal` — every segment the same width, the rail shared (the default) · `content` — each segment as
 * wide as its content, the room left shared (iOS's `apportionsSegmentWidthsByContent`): the INA
 * card's « Saisir le numéro », whose word is twice the other's.
 */
export type SegmentedControlWidths = 'equal' | 'content'

export interface SegmentedControlProps<T extends string = string> {
  options: readonly SegmentedOption<T>[]
  value: T
  /** One touch applies the segment: there is nothing to confirm. */
  onChange: (value: T) => void
  surface?: SegmentedControlSurface
  size?: SegmentedControlSize
  segmentWidths?: SegmentedControlWidths
  /**
   * `false` draws the glyphs alone — beside a field on the same line (« Liste » / « Carte » after a
   * collection's search). Each segment is then as wide as the control is high, and the rail hugs its
   * segments; the word stays the segment's name, read by the screen reader.
   */
  labels?: boolean
  /** The group's name, read before its segments (« Mode d’identification »). */
  accessibilityLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** The rail's margin around the thumb and between segments — ListGroup's seam (Figma gap/segment). */
const SEAM = 3
/** A disabled segment over the camera's image: its ink at 40 %, as the tonal glyph fades on the band. */
const CAMERA_OFF = 0.4
/** The smallest touch target: a 44 control is drawn 44 and touched 48, as IconButton's `sm`. */
const TARGET = 48
/** `sm`: the map search's height (Figma « Recherche », Surface=Carte), and MapButton's side. */
const SM = 44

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
 * **Equal widths by default** (owner, 23 Dec.): two modes read as two halves. `segmentWidths="content"`
 * makes each segment as wide as its content and shares the room left — iOS's
 * `apportionsSegmentWidthsByContent` — for a pair whose words differ a lot: the INA card's, where in
 * equal halves « Saisir le numéro » and its glyph touched the thumb's edge, and shared by content the
 * thumb keeps 16 on both sides (at 328 wide).
 *
 * Its **height is the field's beside it**: `lg` 56 (rail 16, thumb 13) next to a page's search, `sm`
 * 44 (rail 14, thumb 11) on the map next to the map's search, `md` 48 alone (rail 14, thumb 10, the
 * drawn original). `labels={false}` draws the glyphs alone, each segment as wide as the control is
 * high. `surface="map"` lays the rail in the map controls' glass (`bg.mapControl`, edge
 * `border.mapEdge`, `elevation.mapGlass`) with a 5 % veil of ink (`bg.segmentRailMap`), so the white
 * thumb stands off a glass that is itself white.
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
  size = 'md',
  segmentWidths = 'equal',
  labels = true,
  accessibilityLabel,
  testID,
  style,
}: SegmentedControlProps<T>) {
  const { colors, control, elevation, motion, spacing, borderWidth } = useTheme()
  const reduced = useReducedMotion()
  const camera = surface === 'camera'
  const map = surface === 'map'
  const rail = camera ? colors.bg.segmentRailCamera : map ? colors.bg.mapControl : colors.bg.segmentRail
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
    // A segment is measured from the rail's outer box, the thumb placed inside its edge.
    const bx = e.nativeEvent.layout.x - edge
    const bw = e.nativeEvent.layout.width
    setBoxes((b) => (b[v]?.x === bx && b[v]?.width === bw ? b : { ...b, [v]: { x: bx, width: bw } }))
  }

  // The rail's geometry follows its height (owner, 23 Dec.): 44 and 56 are concentric (rail − 3);
  // 48 keeps the drawn original's 10.
  const height = size === 'sm' ? SM : size === 'lg' ? control.height.lg : control.height.md
  const railRadius = size === 'lg' ? control.radius.lg : control.radius.md
  const thumbRadius = size === 'md' ? control.radius.sm : railRadius - SEAM
  // On the map the glass has an edge; React Native lays a border inside the box, so the thumb is 2 lower.
  const edge = map ? borderWidth.default : 0
  const segmentHeight = height - 2 * (edge + SEAM)
  // The touch reaches the rail, and 48 at least.
  const slop = (Math.max(height, TARGET) - segmentHeight) / 2
  // Glyphs alone: a segment as wide as the control is high (56 → 121, 44 on the map → 97, as drawn).
  const glyphSide = height - edge

  const thumbStyle = { backgroundColor: thumb, borderRadius: thumbRadius, boxShadow: elevation.surface }

  return (
    <View
      testID={testID}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[
        {
          flexDirection: 'row',
          height,
          padding: SEAM,
          gap: SEAM,
          borderRadius: railRadius,
          backgroundColor: rail,
        },
        map ? { borderWidth: edge, borderColor: colors.border.mapEdge, boxShadow: elevation.mapGlass } : null,
        // Glyphs alone, the rail hugs its segments rather than stretch across a column.
        labels ? null : { alignSelf: 'flex-start' },
        style,
      ]}
    >
      {map ? (
        <View
          testID={testID ? `${testID}-veil` : undefined}
          pointerEvents="none"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: railRadius - edge, backgroundColor: colors.bg.segmentRailMap }}
        />
      ) : null}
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
            veilRadius={thumbRadius}
            testID={testID ? `${testID}-${option.value}` : undefined}
            onPress={() => !on && !off && onChange(option.value)}
            onLayout={measure(option.value)}
            hitSlop={{ top: slop, bottom: slop }}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: on, selected: on, disabled: off }}
            style={[
              labels
                ? segmentWidths === 'content'
                  ? { flexGrow: 1, flexShrink: 1, flexBasis: 'auto', paddingHorizontal: spacing.xl }
                  : { flexGrow: 1, flexShrink: 1, flexBasis: 0, paddingHorizontal: spacing.xl }
                : { width: glyphSide },
              {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: spacing.md,
                borderRadius: thumbRadius,
              },
              // Until the segments are measured the chosen one wears the thumb itself, so the first
              // frame already says which mode is on.
              on && !target ? thumbStyle : null,
            ]}
          >
            {/* On the camera there is no disabled ink: the segment's own ink fades instead. */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexShrink: 1, opacity: off && camera ? CAMERA_OFF : 1 }} testID={testID ? `${testID}-${option.value}-content` : undefined}>
              {option.icon ? <Icon name={option.icon} size={20} color={ink} /> : null}
              {labels ? (
                <Text variant={on ? 'labelLgStrong' : 'labelLg'} style={{ color: ink, flexShrink: 1 }} numberOfLines={1}>
                  {option.label}
                </Text>
              ) : null}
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
