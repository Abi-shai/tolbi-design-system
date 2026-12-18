import { useEffect, useId, useRef } from 'react'
import { Animated, type StyleProp, type ViewStyle } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { useTheme } from '../theme/ThemeProvider'

/** `start` under a header (24 high) · `end` against a footer of actions (64, « long »). */
export type ScrollFadeEdge = 'start' | 'end'

export interface ScrollFadeProps {
  edge?: ScrollFadeEdge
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
 * It lays itself over the scrolling content, against its edge, always against a rule (a header,
 * a footer): place it as a sibling of the `ScrollView` inside a container. It never takes a touch.
 */
export function ScrollFade({ edge = 'end', visible = true, testID, style }: ScrollFadeProps) {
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

  const [from, to] = edge === 'start' ? [1, 0] : [0, 1]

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
            <Stop offset="0" stopColor={colors.bg.ground} stopOpacity={from} />
            <Stop offset="1" stopColor={colors.bg.ground} stopOpacity={to} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height={height} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  )
}
