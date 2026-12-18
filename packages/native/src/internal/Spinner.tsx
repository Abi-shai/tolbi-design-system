import { useEffect, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, Easing } from 'react-native'
import { Icon } from '../Icon/Icon'

/**
 * One turn of `loader-circle`, the web `Spinner`'s period: 600ms, linear — a loop's period, not a
 * duration (ADR-0039), and a rotation that eases pulses. Under reduced motion it slows to a
 * quarter of its speed rather than stopping: a stopped spinner says « stuck ».
 */
const PERIOD = 600

export interface SpinnerProps {
  size: number
  color: string
}

export function Spinner({ size, color }: SpinnerProps) {
  const turn = useRef(new Animated.Value(0)).current
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    let alive = true
    AccessibilityInfo.isReduceMotionEnabled?.().then((on) => alive && setReduced(on))
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', setReduced)
    return () => {
      alive = false
      sub?.remove()
    }
  }, [])

  useEffect(() => {
    turn.setValue(0)
    const loop = Animated.loop(
      Animated.timing(turn, {
        toValue: 1,
        duration: reduced ? PERIOD * 4 : PERIOD,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    )
    loop.start()
    return () => loop.stop()
  }, [turn, reduced])

  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] })
  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <Icon name="loader-circle" size={size} weight={2.5} color={color} />
    </Animated.View>
  )
}
