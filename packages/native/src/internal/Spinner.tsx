import { useEffect, useRef } from 'react'
import { Animated, Easing } from 'react-native'
import { useReducedMotion } from './useReducedMotion'
import { loopDriver } from './loopDriver'
import { Icon, type IconWeight } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'

/**
 * One turn of `loader-circle`, the web `Spinner`'s period: 600ms, linear — a loop's period, not a
 * duration (ADR-0039), and a rotation that eases pulses. Under reduced motion it slows to a
 * quarter of its speed rather than stopping: a stopped spinner says « stuck ».
 */
const PERIOD = 600

export interface SpinnerProps {
  size: number
  color: string
  /** The stroke. A button's spinner is 2.5 (its glyph's weight); a status line's is 2 (Figma). */
  weight?: IconWeight
  /** The glyph that turns: `loader-circle`, or a band's own sign (`refresh-cw` while sending). */
  name?: IconName
}

export function Spinner({ size, color, weight = 2.5, name = 'loader-circle' }: SpinnerProps) {
  const turn = useRef(new Animated.Value(0)).current
  const reduced = useReducedMotion()

  useEffect(() => {
    turn.setValue(0)
    const loop = Animated.loop(
      Animated.timing(turn, {
        toValue: 1,
        duration: reduced ? PERIOD * 4 : PERIOD,
        easing: Easing.linear,
        useNativeDriver: loopDriver,
      }),
    )
    loop.start()
    return () => loop.stop()
  }, [turn, reduced])

  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] })
  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <Icon name={name} size={size} weight={weight} color={color} />
    </Animated.View>
  )
}
