import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'

export interface MapClusterProps {
  /** How many objects the group holds. 100 and more is written « 99+ ». */
  count: number
  /** How many of them are to fix — the ring's red share. The rest are sent. */
  toFix?: number
  /**
   * Its name for a screen reader, written by the product with its own word for the objects
   * (« 6 collectes, dont 1 à corriger »): the figure on the disc is not a sentence.
   */
  label: string
  /** Touching the group — the product zooms in on it. Absent, the group is an image. */
  onPress?: () => void
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Groupe » (1068:10628, A′): a disc of 40 under 10 objects, 48 under 100, 56 from there. */
export const mapClusterSide = (count: number) => (count < 10 ? 40 : count < 100 ? 48 : 56)
/** The disc every measure is a ratio of; the shadow is drawn there and scaled with it. */
const BASE = 40
/** The halo's diameter over the disc's. */
const HALO = 1.24
/** The ring's thickness over the disc's radius — 3.8 at 40. */
const RING = 0.19
/** The gap between the two arcs, in radians. */
const GAP = 0.12
/** The smallest touch target. */
const TARGET = 48

/** A shadow scaled with its disc: every length × k, the colours untouched. */
const scaleShadow = (shadow: string, k: number) => shadow.replace(/(-?\d+(?:\.\d+)?)px/g, (_, n: string) => `${Number((Number(n) * k).toFixed(2))}px`)

/** An arc of the ring, clockwise from the top, `from` and `to` in radians. */
const arc = (c: number, r: number, from: number, to: number) => {
  const at = (a: number) => `${(c + r * Math.sin(a)).toFixed(3)} ${(c - r * Math.cos(a)).toFixed(3)}`
  return `M${at(from)} A${r} ${r} 0 ${to - from > Math.PI ? 1 : 0} 1 ${at(to)}`
}

/**
 * A group of objects on the map (Figma « Groupe », A′) — MapKit's cluster annotation, Google Maps'
 * marker clustering. A white disc (`bg.default`) of 40 / 48 / 56 by count, in a white halo at 55 %
 * (`bg.mapClusterHalo`, 1.24 × the disc), lifted by `elevation.mapMarker` scaled with its size; the
 * figure at 0.38 × the disc (`headingSm` scaled with it: 15 / 18 / 21) in `text.strong`, « 99+ » past
 * 99.
 *
 * Inside its edge, a **ring of proportions**, 0.19 × the radius thick: a `bg.brandSolid` arc for the
 * sent share and a `bg.errorSolid` arc for the share to fix, from the top, clockwise, the red last,
 * 0.12 rad apart. The ring says the mix at a glance; the `label` says it in words, as colour never
 * says it alone (ADR-0006). The anchor is its centre.
 */
export function MapCluster({ count, toFix = 0, label, onPress, testID, style }: MapClusterProps) {
  const { colors, elevation, radius, typography } = useTheme()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const press = usePressVeil()
  const side = mapClusterSide(count)
  const k = side / BASE
  const halo = side * HALO
  const thickness = (side / 2) * RING
  const c = side / 2
  const r = c - thickness / 2
  const bad = Math.min(Math.max(toFix, 0), count)
  const share = count > 0 ? (count - bad) / count : 1
  const turn = 2 * Math.PI
  const sent = share * turn

  const ring =
    bad === 0 || bad === count ? (
      <Circle testID={id(bad === 0 ? 'sent' : 'to-fix')} cx={c} cy={c} r={r} fill="none" stroke={bad === 0 ? colors.bg.brandSolid : colors.bg.errorSolid} strokeWidth={thickness} />
    ) : (
      <>
        <Path testID={id('sent')} d={arc(c, r, GAP / 2, sent - GAP / 2)} fill="none" stroke={colors.bg.brandSolid} strokeWidth={thickness} />
        <Path testID={id('to-fix')} d={arc(c, r, sent + GAP / 2, turn - GAP / 2)} fill="none" stroke={colors.bg.errorSolid} strokeWidth={thickness} />
      </>
    )

  const body = (
    <>
      <View
        testID={id('halo')}
        pointerEvents="none"
        style={{ position: 'absolute', top: (side - halo) / 2, left: (side - halo) / 2, width: halo, height: halo, borderRadius: radius.pill, backgroundColor: colors.bg.mapClusterHalo }}
      />
      <View
        testID={id('disc')}
        style={{ width: side, height: side, borderRadius: radius.pill, backgroundColor: colors.bg.default, boxShadow: scaleShadow(elevation.mapMarker, k), alignItems: 'center', justifyContent: 'center' }}
      >
        <Svg width={side} height={side} style={{ position: 'absolute', top: 0, left: 0 }}>
          {ring}
        </Svg>
        {/* A figure drawn to its disc: it scales with the disc, not with the reader's text size — the label carries it. */}
        <Text
          testID={id('count')}
          variant="headingSm"
          color="strong"
          allowFontScaling={false}
          style={{ fontSize: typography.headingSm.fontSize * k, lineHeight: typography.headingSm.lineHeight * k }}
        >
          {count > 99 ? '99+' : String(count)}
        </Text>
        {onPress ? <PressVeil opacity={press.opacity} radius={radius.pill} testID={id('veil')} /> : null}
      </View>
    </>
  )

  const box = [{ width: side, height: side }, style]
  if (onPress) {
    const slop = Math.max(0, (TARGET - side) / 2)
    return (
      <Pressable testID={testID} onPress={onPress} onPressIn={press.onPressIn} onPressOut={press.onPressOut} accessibilityRole="button" accessibilityLabel={label} hitSlop={slop} style={box}>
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
