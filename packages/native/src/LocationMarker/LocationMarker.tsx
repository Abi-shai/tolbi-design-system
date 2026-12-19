import { useId } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg'
import { useTheme } from '../theme/ThemeProvider'
import { SwapTransition } from '../SwapTransition/SwapTransition'

/**
 * `reliable` — a narrow beam (the compass can be trusted) · `uncertain` — a wide, paler beam ·
 * `moving` — an arrow along the GPS course, no beam · `stale` — a grey dot, no beam ·
 * `lowAccuracy` — the halo, whose size is the accuracy, with the beam.
 */
export type LocationMarkerState = 'reliable' | 'uncertain' | 'moving' | 'stale' | 'lowAccuracy'

export interface LocationMarkerProps {
  state?: LocationMarkerState
  /** Where the agent faces (compass) or goes (course), in degrees from north, clockwise. */
  heading?: number
  /** The halo's diameter in points while the accuracy is poor — the product's, from metres and zoom. */
  haloSize?: number
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Position » 340:4603: a 220 frame, a 36 plate, a 16 dot, beams from the plate's edge to 100. */
const FRAME = 220
const PLATE = 36
const DOT = 16
const BEAM = 100
const HALO = 172
/** Each beam's angle and its layer's opacity, as Figma draws them. */
const BEAMS = { reliable: { width: 54, opacity: 0.85 }, uncertain: { width: 111.6, opacity: 0.5 }, lowAccuracy: { width: 81, opacity: 0.6 } } as const
/** Figma's arrow (« Flèche »), drawn pointing north-east at (97.79, 102.22) in the frame. */
const ARROW = 'M 19.99 0 L 11.2 19.99 L 8.71 11.28 L 0 8.79 L 19.99 0 Z'
const ARROW_AT = { x: 97.788, y: 102.222 }
const ARROW_HEADING = 45

/** An annular sector around (c, c), from radius r0 to r1, centred on `heading`, `width` degrees wide. */
function sector(c: number, r0: number, r1: number, heading: number, width: number) {
  const rad = (deg: number) => ((deg - 90) * Math.PI) / 180
  const a0 = rad(heading - width / 2)
  const a1 = rad(heading + width / 2)
  const at = (r: number, a: number) => `${(c + r * Math.cos(a)).toFixed(3)} ${(c + r * Math.sin(a)).toFixed(3)}`
  const large = width > 180 ? 1 : 0
  return `M ${at(r0, a0)} L ${at(r1, a0)} A ${r1} ${r1} 0 ${large} 1 ${at(r1, a1)} L ${at(r0, a1)} A ${r0} ${r0} 0 ${large} 0 ${at(r0, a0)} Z`
}

/**
 * The agent's position on the map (Figma « Position » 340:4603) — MapKit's user location, Google's
 * « My Location » dot. The sign — a green dot (`bg.mapPosition`) on a white plate of 36
 * (`bg.mapPositionPlate`, an ink hairline, `elevation.mapPosition`) — is the same on every basemap and
 * in both modes; only the beam and the halo follow the mode, going light on the Nuit basemap
 * (brand/200). The beam is a ring sector from the plate's edge to 100, fading outward; the halo has
 * no edge.
 *
 * A change of state crosses over `quick` in place (`SwapTransition overlap`, ADR-0265); a new heading
 * just turns with the data.
 *
 * **Its centre is the position**: the product anchors the 220 frame by its middle (larger while the
 * halo is). Silent to a screen reader, like the map's other marks.
 */
export function LocationMarker({ state = 'reliable', heading = 0, haloSize = HALO, testID, style }: LocationMarkerProps) {
  const { colors, elevation, radius, borderWidth } = useTheme()
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const halo = state === 'lowAccuracy' ? haloSize : 0
  const box = Math.max(FRAME, halo)
  const c = box / 2
  const beam = state === 'reliable' || state === 'uncertain' || state === 'lowAccuracy' ? BEAMS[state] : null
  const layer = { position: 'absolute' as const, left: 0, top: 0 }

  return (
    <View
      testID={testID}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={[{ width: box, height: box }, style]}
    >
      {/* A change of state crosses in place — the beam narrows, the arrow takes the dot's place —
          never a frame without a position (ADR-0026, `overlap`). The plate does not change, so it
          does not cross. */}
      <SwapTransition swapKey={state} mode="overlap" style={[layer, { width: box, height: box }]}>
        <Svg testID={id('under')} width={box} height={box} style={layer}>
          <Defs>
            <RadialGradient id={`beam-${uid}`} cx={c} cy={c} r={BEAM} gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor={colors.bg.mapPositionBeam} stopOpacity={1} />
              <Stop offset="1" stopColor={colors.bg.mapPositionBeam} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          {halo ? <Circle testID={id('halo')} cx={c} cy={c} r={halo / 2} fill={colors.bg.mapPositionHalo} /> : null}
          {beam ? (
            <Path
              testID={id('beam')}
              d={sector(c, PLATE / 2, BEAM, heading, beam.width)}
              fill={`url(#beam-${uid})`}
              opacity={beam.opacity}
            />
          ) : null}
        </Svg>
      </SwapTransition>
      <View
        testID={id('plate')}
        style={{
          position: 'absolute',
          left: c - PLATE / 2,
          top: c - PLATE / 2,
          width: PLATE,
          height: PLATE,
          borderRadius: radius.pill,
          backgroundColor: colors.bg.mapPositionPlate,
          borderWidth: borderWidth.default,
          borderColor: colors.border.mapPositionPlate,
          boxShadow: elevation.mapPosition,
        }}
      />
      <SwapTransition swapKey={state} mode="overlap" style={[layer, { width: box, height: box }]}>
        <Svg testID={id('sign')} width={box} height={box} style={layer}>
          {state === 'moving' ? (
            // One transform, rotation then translation: react-native-svg's `x` / `y` on a Path are dropped
            // on the web, and a rotation `origin` is read differently by its two renderers.
            <G transform={`rotate(${heading - ARROW_HEADING} ${c} ${c}) translate(${ARROW_AT.x + c - FRAME / 2} ${ARROW_AT.y + c - FRAME / 2})`}>
              <Path testID={id('arrow')} d={ARROW} fill={colors.bg.mapPosition} />
            </G>
          ) : (
            <Circle testID={id('dot')} cx={c} cy={c} r={DOT / 2} fill={state === 'stale' ? colors.bg.mapPositionStale : colors.bg.mapPosition} />
          )}
        </Svg>
      </SwapTransition>
    </View>
  )
}
