import { useLayoutEffect, useRef } from 'react'
import { Animated, Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'
import { scaleShadow } from '../internal/scaleShadow'
import { curve, nativeDriver } from '../internal/motion'
import { useReducedMotion } from '../internal/useReducedMotion'

/** What the object says about itself: sent, or sent back to be fixed. */
export type MapMarkerStatus = 'sent' | 'toFix'

/** `pin` — the plate on its ground dot, the object you can touch · `dot` — the same object from far away. */
export type MapMarkerVariant = 'pin' | 'dot'

export interface MapMarkerProps {
  /** Picks the disc's colour **and** its glyph — colour never says it alone (ADR-0006). */
  status: MapMarkerStatus
  /**
   * Its name for a screen reader, written by the product: the object and its state
   * (« COL-0007, à corriger »). The glyph alone says nothing to one.
   */
  label: string
  variant?: MapMarkerVariant
  /** The object touched: the pin grows by 30 % around the place, and writes its `code` under it. */
  selected?: boolean
  /** The object's code (« COL-0007 »), written under the ground dot while `selected` — and only then. */
  code?: string
  /** Touching the object. Absent, the marker is an image: the map's own touch handles it. */
  onPress?: () => void
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * Where the place is, as a fraction of the marker's box — for the map's `anchor`. A pin's place is
 * the **centre of its ground dot**, not the tip of its plate: (17, 46) in its 34 × 49 box, and the
 * same fraction selected, since everything grows by the same 30 %. A dot's place is its centre.
 */
export const MAP_MARKER_ANCHOR: Record<MapMarkerVariant, { x: number; y: number }> = {
  pin: { x: 0.5, y: 46 / 49 },
  dot: { x: 0.5, y: 0.5 },
}

/** Figma « Repère de carte » (1081:5224, after A″ 1077:10933): plate 34, disc 28 three in, glyph 16, ground dot 6 at 43, box 34 × 49. */
const PIN = { width: 34, height: 49, plate: 39.6, disc: 28, inset: 3, glyph: 16, dot: 6, dotTop: 43 }
/** Selected, every measure × 1.3, the plate's shadow too — the place does not rise (the owner's call). */
const SELECTED = 1.3
/** The code's pill: its top 10 under the ground dot's centre. */
const CODE_GAP = 10
/** Figma « Point lointain » 1081:5248: a 10 dot edged 2 outside — 14 drawn. */
const DOT = 10
/** The smallest touch target. */
const TARGET = 48

/**
 * The plate's outline in its own 34 × 39.6 box: a circle of 17 centred at (17, 17), and a short
 * rounded tip under it. Drawn by the owner; the place is not its tip but the ground dot under it.
 */
const PLATE = 'M23.98 32.5 A17 17 0 1 0 10.02 32.5 C12.5 34.3 14.6 36 15.9 38 Q17 39.6 18.1 38 C19.4 36 21.5 34.3 23.98 32.5 Z'

const GLYPH: Record<MapMarkerStatus, IconName> = { sent: 'check', toFix: 'pencil' }

/**
 * An object on the map (Figma « Repère de carte » 1081:5224, A″ after iOS Weather) — MapKit's annotation, Google
 * Maps' marker. A coloured disc of 28 carries a white glyph of 16, inside a white plate of 34 (3 of
 * edge) with a small rounded tip; under it, a white **ground dot** of 6 marks the place, its top 4
 * under the tip. **No outline**: the plate and the dot stand off the basemap by their shadows alone
 * (`elevation.mapPin`, `elevation.mapPinGround`) — the owner refused a hairline.
 *
 * `status` picks the disc **and** the glyph: `sent` is `bg.brandSolid` + `check`, `toFix`
 * `bg.errorSolid` + `pencil`, each glyph in its fill's exact partner. `selected` grows the whole pin
 * by 30 % around its place (the plate's shadow with it) and writes the `code` in a white pill 10
 * under the dot's centre, lifted like the plate.
 * `variant="dot"` is the object from far away, outside a group: a 10 dot in the status colour, edged
 * 2 in white (`border.mapMarkerEdge`, white in both modes), one short shadow (`elevation.mapDot`).
 *
 * The product anchors it with `MAP_MARKER_ANCHOR` — the ground dot's centre, never the box's bottom.
 * Plate, dot and code take `bg.default`, so they darken with the mode, as the map's buttons do.
 *
 * **Choosing grows it, it does not cut** (ADR-0268): the pin takes its new size at once and a scale
 * brings it there from the old one, **around its place**, over `enter` on `easing.out` — a size that
 * says « this one » is a change, so a duration, not a spring (ADR-0265). The code fades in over the
 * same time; deselected, it leaves at once and the pin shrinks back. Under reduced motion the size is
 * placed and the code still fades.
 */
export function MapMarker({ status, label, variant = 'pin', selected, code, onPress, testID, style }: MapMarkerProps) {
  const { colors, elevation, radius, borderWidth, spacing, motion } = useTheme()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const press = usePressVeil()
  const fill = status === 'sent' ? colors.bg.brandSolid : colors.bg.errorSolid
  const ink = status === 'sent' ? colors.text.onBrandSolid : colors.text.onErrorSolid

  const reduced = useReducedMotion()
  const dot = variant === 'dot'
  const k = !dot && selected ? SELECTED : 1
  // From the size shown to the size laid out: the scale the pin starts from, then 1.
  const grow = useRef(new Animated.Value(1)).current
  const codeIn = useRef(new Animated.Value(1)).current
  const shownK = useRef(k)
  // Before paint, or the new size shows for one frame before it moves.
  useLayoutEffect(() => {
    if (k === shownK.current) return
    const from = shownK.current / k
    shownK.current = k
    const timing = { duration: motion.duration.enter, easing: curve(motion.easing.out), useNativeDriver: nativeDriver }
    if (k > 1) {
      codeIn.setValue(0)
      Animated.timing(codeIn, { ...timing, toValue: 1 }).start()
    }
    if (reduced) return
    grow.setValue(from)
    Animated.timing(grow, { ...timing, toValue: 1 }).start()
  }, [k, reduced, grow, codeIn, motion])
  const width = dot ? DOT + 2 * borderWidth.strong : PIN.width * k
  const height = dot ? width : PIN.height * k

  const body = dot ? (
    <View
      testID={id('dot')}
      style={{
        width,
        height,
        borderRadius: radius.pill,
        borderWidth: borderWidth.strong,
        borderColor: colors.border.mapMarkerEdge,
        backgroundColor: fill,
        boxShadow: elevation.mapDot,
      }}
    >
      {onPress ? <PressVeil opacity={press.opacity} radius={radius.pill} testID={id('veil')} /> : null}
    </View>
  ) : (
    <>
      <Animated.View
        testID={id('grow')}
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width,
          height,
          // Around the place — the ground dot's centre — so the place never moves while the pin grows.
          transformOrigin: `${(PIN.width / 2) * k}px ${(PIN.dotTop + PIN.dot / 2) * k}px`,
          transform: [{ scale: grow }],
        }}
      >
      {/* The plate's shadow is cast by its circle: React Native shadows a box, not a path. The tip is too small to cast one. */}
      <View
        testID={id('plate-shadow')}
        style={{ position: 'absolute', top: 0, left: 0, width, height: width, borderRadius: radius.pill, backgroundColor: colors.bg.default, boxShadow: scaleShadow(elevation.mapPin, k) }}
      />
      <Svg testID={id('plate')} width={width} height={PIN.plate * k} viewBox={`0 0 ${PIN.width} ${PIN.plate}`} style={{ position: 'absolute', top: 0, left: 0 }}>
        <Path d={PLATE} fill={colors.bg.default} />
      </Svg>
      <View
        testID={id('disc')}
        style={{
          position: 'absolute',
          top: PIN.inset * k,
          left: PIN.inset * k,
          width: PIN.disc * k,
          height: PIN.disc * k,
          borderRadius: radius.pill,
          backgroundColor: fill,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Figma scales the stroke with the pin (2 → 2.6); 2.5 is the kit's nearest weight. */}
        <Icon name={GLYPH[status]} size={PIN.glyph * k} weight={selected ? 2.5 : 2} color={ink} testID={id('glyph')} />
      </View>
      {onPress ? (
        // The kit's one press (ADR-0265), on the plate's circle — the part the thumb lands on.
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, width, height: width, borderRadius: radius.pill, overflow: 'hidden' }}>
          <PressVeil opacity={press.opacity} radius={radius.pill} testID={id('veil')} />
        </View>
      ) : null}
      <View
        testID={id('ground')}
        style={{
          position: 'absolute',
          top: PIN.dotTop * k,
          left: (PIN.width - PIN.dot) / 2 * k,
          width: PIN.dot * k,
          height: PIN.dot * k,
          borderRadius: radius.pill,
          backgroundColor: colors.bg.default,
          boxShadow: elevation.mapPinGround,
        }}
      />
      </Animated.View>
      {selected && code ? (
        // Centred on the place, out of the box's flow: the anchor does not move when the code appears.
        <Animated.View
          testID={id('code-place')}
          pointerEvents="none"
          style={{ opacity: codeIn, position: 'absolute', top: (PIN.dotTop + PIN.dot / 2) * k + CODE_GAP, left: -width * 2, right: -width * 2, alignItems: 'center' }}
        >
          <View
            testID={id('code')}
            style={{
              paddingVertical: spacing.xxs,
              paddingHorizontal: spacing.md,
              borderRadius: radius.pill,
              backgroundColor: colors.bg.default,
              boxShadow: elevation.mapPin,
            }}
          >
            <Text variant="labelSmStrong" color="strong" numberOfLines={1}>
              {code}
            </Text>
          </View>
        </Animated.View>
      ) : null}
    </>
  )

  const box = [{ width, height }, style]
  if (onPress) {
    const slop = { horizontal: Math.max(0, (TARGET - width) / 2), vertical: Math.max(0, (TARGET - height) / 2) }
    return (
      <Pressable
        testID={testID}
        onPress={onPress}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected: !!selected }}
        hitSlop={{ top: slop.vertical, bottom: slop.vertical, left: slop.horizontal, right: slop.horizontal }}
        style={box}
      >
        {body}
      </Pressable>
    )
  }
  return (
    <View testID={testID} accessible accessibilityRole="image" accessibilityLabel={label} style={box}>
      {body}
    </View>
  )
}
