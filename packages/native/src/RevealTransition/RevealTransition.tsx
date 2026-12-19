import type { ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import { Reveal } from '../internal/Reveal'
import { useTheme } from '../theme/ThemeProvider'

export interface RevealTransitionProps {
  /** Whether it is there. Turning it on opens its space; off closes it, then unmounts. */
  show: boolean
  /** Open on mount too. Off by default: what is there when the screen opens is not a change. */
  appear?: boolean
  children: ReactNode
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * A surface that **opens its own height in place** — a band arriving at the top of a screen, a
 * block appearing in a list (ADR-0032, ported in ADR-0265). The height opens over `ambient` on
 * `easing.inOut`; the content follows one `enter` later, rising 6 and fading in over `considered` —
 * that offset is the difference between « it opens » and « it appears ». Leaving, the content goes
 * over `exit` while the height closes.
 *
 * The kit's components do not animate their own arrival — they cannot tell a change from a screen
 * opening. The product wraps what it shows and hides: a `Banner`, a `Callout`, an empty state.
 */
export function RevealTransition({ show, appear, children, testID, style }: RevealTransitionProps) {
  const { motion } = useTheme()
  return (
    <Reveal
      show={show}
      appear={appear}
      timing={{
        height: { duration: motion.duration.ambient, easing: motion.easing.inOut },
        content: { duration: motion.duration.considered, delay: motion.duration.enter, rise: 6, exit: motion.duration.exit },
      }}
      testID={testID}
      style={style}
    >
      {children}
    </Reveal>
  )
}
