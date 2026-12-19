import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Animated, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native'
import { curve, nativeDriver } from './motion'
import { useReducedMotion } from './useReducedMotion'

export interface RevealTiming {
  /** The height's travel, in ms, and its curve. */
  height: { duration: number; easing: readonly number[] }
  /** The content's arrival: a fade (and a rise, in px) over `duration`, `delay` after the height starts. */
  content: { duration: number; delay: number; rise: number; exit: number }
}

export interface RevealProps {
  show: boolean
  /** Open on mount too. Off by default: what is there when the screen opens is not a change. */
  appear?: boolean
  timing: RevealTiming
  children: ReactNode
  testID?: string
  style?: StyleProp<ViewStyle>
}

type Phase = 'hidden' | 'opening' | 'shown' | 'closing'

/**
 * Something that **opens its own space** in the page's flow rather than shoving it (ADR-0025, 0032,
 * ported in ADR-0265): the height travels from 0 to what the content measures, clipped, and the
 * content arrives on its own timing. React Native has no `0fr → 1fr`; the content is measured once,
 * laid out of flow in the clip, and the height is driven to it. At rest it is in flow again, so a
 * content that changes while shown is never cut.
 *
 * Under reduced motion nothing travels: the space is taken at once and the content fades in place;
 * leaving, it fades, then the space closes.
 */
export function Reveal({ show, appear = false, timing, children, testID, style }: RevealProps) {
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState<Phase>(show ? (appear ? 'opening' : 'shown') : 'hidden')
  const height = useRef(new Animated.Value(0)).current
  const content = useRef(new Animated.Value(show && !appear ? 1 : 0)).current
  const measured = useRef(0)
  const last = useRef(children)
  if (show) last.current = children

  useEffect(() => {
    if (show && (phase === 'hidden' || phase === 'closing')) setPhase('opening')
    if (!show && (phase === 'shown' || phase === 'opening')) {
      setPhase('closing')
      height.setValue(measured.current)
      const fade = Animated.timing(content, { toValue: 0, duration: timing.content.exit, easing: curve([0.4, 0, 1, 1]), useNativeDriver: nativeDriver })
      const close = Animated.timing(height, { toValue: 0, duration: reduced ? 0 : timing.height.duration, easing: curve(timing.height.easing), useNativeDriver: false })
      ;(reduced ? Animated.sequence([fade, close]) : Animated.parallel([fade, close])).start(({ finished }) => finished && setPhase('hidden'))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show])

  const open = (e: LayoutChangeEvent) => {
    if (phase !== 'opening') return
    measured.current = e.nativeEvent.layout.height
    height.setValue(reduced ? measured.current : 0)
    content.setValue(0)
    Animated.parallel([
      Animated.timing(height, { toValue: measured.current, duration: reduced ? 0 : timing.height.duration, easing: curve(timing.height.easing), useNativeDriver: false }),
      Animated.timing(content, {
        toValue: 1,
        duration: timing.content.duration,
        delay: reduced ? 0 : timing.content.delay,
        easing: curve([0, 0, 0.2, 1]),
        useNativeDriver: nativeDriver,
      }),
    ]).start(({ finished }) => finished && setPhase('shown'))
  }

  if (phase === 'hidden') return null
  const rise = reduced ? 0 : timing.content.rise
  const inner = (
    <Animated.View
      style={{ opacity: content, transform: [{ translateY: content.interpolate({ inputRange: [0, 1], outputRange: [rise, 0] }) }] }}
    >
      {show ? children : last.current}
    </Animated.View>
  )
  if (phase === 'shown') {
    return (
      <View testID={testID} style={style} onLayout={(e) => (measured.current = e.nativeEvent.layout.height)}>
        {inner}
      </View>
    )
  }
  return (
    <Animated.View testID={testID} style={[style, { height, overflow: 'hidden' }]}>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0 }} onLayout={open}>
        {inner}
      </View>
    </Animated.View>
  )
}
