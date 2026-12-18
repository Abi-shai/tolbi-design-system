import { useEffect, useState } from 'react'
import { AccessibilityInfo } from 'react-native'

/** The system's « reduce motion », followed while mounted. A component asks it itself: there is no `motion.css` here. */
export function useReducedMotion(): boolean {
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
  return reduced
}
