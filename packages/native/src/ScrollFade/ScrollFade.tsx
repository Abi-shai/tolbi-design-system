import { useEffect, useId, useRef } from 'react'
import { Animated, type StyleProp, type ViewStyle } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { useTheme } from '../theme/ThemeProvider'
import { splitAlpha } from '../internal/splitAlpha'

/** `start` under a header (24 high) · `end` against a footer of actions (64, « long »). */
export type ScrollFadeEdge = 'start' | 'end'

/** `page` from the mobile ground · `map` from the map controls' glass (Figma « Fondu de défilement », Surface=Carte). */
export type ScrollFadeSurface = 'page' | 'map'

export interface ScrollFadeProps {
  edge?: ScrollFadeEdge
  /**
   * What it fades from: `page` the ground, `map` the glass of the bar it stands against — the map
   * controls' `bg.mapControl`, its 72 % carried by the stops (ADR-0267).
   */
  surface?: ScrollFadeSurface
  /**
   * There is still content on this side. Absent content, no fade: it says « there is more », so
   * it must not say it when there is not. The product reads it off the scroll position.
   */
  visible?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * The fade that says « there is more » (Figma « Fondu de défilement » 27:267) — the web's
 * `Scrollbar` fade, at its two lengths: 24 at the start, 64 « long » at the end (ADR-0079, 0231).
 *
 * It goes from the **page's ground** to the same colour at no opacity (Figma's `mobile/ground` →
 * `mobile/ground-fade`), so it takes the light or the dark ground by itself — never recoloured by
 * hand. A fade to transparent black would grey on the way. The « no opacity » is the stop's
 * `stopOpacity`, never an `rgba(…, 0)` colour: react-native-svg keeps a stop's RGB and replaces
 * its alpha with `stopOpacity`, so a transparent colour draws a solid band on the phone — while
 * the browser, Storybook included, would draw it right.
 *
 * On a map (`surface="map"`) it starts from the map controls' glass instead, against a footer in that
 * glass; Figma's progressive blur (0 → 24) is not carried — React Native has no backdrop blur.
 *
 * It lays itself over the scrolling content, against its edge, always against a rule (a header,
 * a footer): place it as a sibling of the `ScrollView` inside a container. It never takes a touch.
 */
export function ScrollFade({ edge = 'end', surface = 'page', visible = true, testID, style }: ScrollFadeProps) {
  const { colors, spacing, motion } = useTheme()
  const height = edge === 'start' ? spacing['3xl'] : spacing['7xl']
  // One gradient per instance: two fades on one screen must not share a definition (ADR-0249).
  const id = `ds-scroll-fade-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const opacity = useRef(new Animated.Value(visible ? 1 : 0)).current

  useEffect(() => {
    const run = Animated.timing(opacity, { toValue: visible ? 1 : 0, duration: motion.duration.quick, useNativeDriver: true })
    run.start()
    return () => run.stop()
  }, [visible, opacity, motion.duration.quick])

  // On the map the start is the glass, 72 %: the stops take its opaque colour and carry its alpha,
  // so it fades to the same colour at nothing (Figma bg/map-control → bg/map-control-fade).
  const { colour, alpha } = surface === 'map' ? splitAlpha(colors.bg.mapControl) : { colour: colors.bg.ground, alpha: 1 }
  const [from, to] = edge === 'start' ? [alpha, 0] : [0, alpha]

  return (
    <Animated.View
      testID={testID}
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[
        { position: 'absolute', left: 0, right: 0, height, opacity },
        edge === 'start' ? { top: 0 } : { bottom: 0 },
        style,
      ]}
    >
      <Svg width="100%" height={height}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colour} stopOpacity={from} />
            <Stop offset="1" stopColor={colour} stopOpacity={to} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height={height} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  )
}
