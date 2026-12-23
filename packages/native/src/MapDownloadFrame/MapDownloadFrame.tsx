import { useState } from 'react'
import { View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native'
import Svg, { G, Path, Rect } from 'react-native-svg'
import { useTheme } from '../theme/ThemeProvider'

export interface MapDownloadFrameProps {
  testID?: string
  /** Where it stands: the product sizes it — 16 from the screen's edges, 16 under the map's bar. */
  style?: StyleProp<ViewStyle>
}

/** Figma « Cadre de téléchargement » 959:11294: the window's corner, the edge 2, its casing 5, inside. */
const CORNER = 12
const EDGE = 2
const CASING = 5
/** The corner handles: 26 along each side, curved 12, drawn 4 on a casing of 7, centred on the edge. */
const HANDLE = 4
const HANDLE_CASING = 7
const HANDLE_PATH = 'M0 26.54 L0 12.25 C0 4.08 4 0 12 0 L26 0'
/** How far the veil reaches past the window — past any phone's screen, which cuts it. */
const REACH = 2000
/** What the handles' casing spills outside the window. */
const SPILL = HANDLE_CASING / 2

/**
 * What will be taken offline (Figma « Cadre de téléchargement » 959:11294) — Apple Maps' « Download
 * map » frame. A window on the map with **the outside veiled** (`bg.mapFrameVeil`, the glass at 56 %:
 * the map is still guessed under it), its edge and its four corner handles in **Tolbi's yellow**
 * (`border.mapFrame`, accent/400 in both modes), always doubled by an ink casing
 * (`border.mapFrameCasing`) so it reads on a plan, at night and on satellite imagery.
 *
 * The frame is fixed and the map moves under it: it takes no touch, and says nothing to a screen
 * reader — the size to download is said beside it, in words, by the screen. Figma also blurs the
 * outside by 8; React Native has no backdrop blur without a native module, so the veil alone carries
 * it (ADR-0267).
 *
 * The veil is four plain rectangles round the window and four corner pieces, not one picture with a
 * hole: a picture the size of the screen would cost a screen-sized layer for a flat colour.
 */
export function MapDownloadFrame({ testID, style }: MapDownloadFrameProps) {
  const { colors } = useTheme()
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const veil = colors.bg.mapFrameVeil

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout
    setSize((s) => (s?.width === width && s?.height === height ? s : { width, height }))
  }

  /** The veil between a corner of the box and the window's curve; TL drawn, the others mirrored. */
  const corner = (part: string, place: ViewStyle, flip: string) => (
    <Svg testID={id(part)} width={CORNER} height={CORNER} style={[{ position: 'absolute' }, place]}>
      <Path d={`M0 0 H${CORNER} A${CORNER} ${CORNER} 0 0 0 0 ${CORNER} Z`} fill={veil} transform={flip} />
    </Svg>
  )

  const handles = (stroke: string, width: number) => {
    if (!size) return null
    const { width: w, height: h } = size
    const at: [number, number, number, number][] = [
      [0, 0, 1, 1],
      [w, 0, -1, 1],
      [0, h, 1, -1],
      [w, h, -1, -1],
    ]
    return at.map(([x, y, sx, sy], i) => (
      <Path
        key={i}
        d={HANDLE_PATH}
        fill="none"
        stroke={stroke}
        strokeWidth={width}
        strokeLinecap="round"
        transform={`translate(${x + SPILL} ${y + SPILL}) scale(${sx} ${sy})`}
      />
    ))
  }

  return (
    <View
      testID={testID}
      onLayout={onLayout}
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={style}
    >
      <View testID={id('veil-top')} style={{ position: 'absolute', bottom: '100%', left: -REACH, right: -REACH, height: REACH, backgroundColor: veil }} />
      <View testID={id('veil-bottom')} style={{ position: 'absolute', top: '100%', left: -REACH, right: -REACH, height: REACH, backgroundColor: veil }} />
      <View testID={id('veil-start')} style={{ position: 'absolute', top: 0, bottom: 0, right: '100%', width: REACH, backgroundColor: veil }} />
      <View testID={id('veil-end')} style={{ position: 'absolute', top: 0, bottom: 0, left: '100%', width: REACH, backgroundColor: veil }} />
      {corner('corner-tl', { top: 0, left: 0 }, '')}
      {corner('corner-tr', { top: 0, right: 0 }, `translate(${CORNER} 0) scale(-1 1)`)}
      {corner('corner-bl', { bottom: 0, left: 0 }, `translate(0 ${CORNER}) scale(1 -1)`)}
      {corner('corner-br', { bottom: 0, right: 0 }, `translate(${CORNER} ${CORNER}) scale(-1 -1)`)}
      {size ? (
        <Svg
          testID={id('edge')}
          width={size.width + 2 * SPILL}
          height={size.height + 2 * SPILL}
          style={{ position: 'absolute', top: -SPILL, left: -SPILL }}
        >
          <G>
            {/* Strokes inside the window, as Figma draws them: the casing 5, then the yellow 2 over it. */}
            <Rect
              testID={id('casing')}
              x={SPILL + CASING / 2}
              y={SPILL + CASING / 2}
              width={size.width - CASING}
              height={size.height - CASING}
              rx={CORNER - CASING / 2}
              fill="none"
              stroke={colors.border.mapFrameCasing}
              strokeWidth={CASING}
            />
            <Rect
              testID={id('border')}
              x={SPILL + EDGE / 2}
              y={SPILL + EDGE / 2}
              width={size.width - EDGE}
              height={size.height - EDGE}
              rx={CORNER - EDGE / 2}
              fill="none"
              stroke={colors.border.mapFrame}
              strokeWidth={EDGE}
            />
            {handles(colors.border.mapFrameCasing, HANDLE_CASING)}
            {handles(colors.border.mapFrame, HANDLE)}
          </G>
        </Svg>
      ) : null}
    </View>
  )
}
