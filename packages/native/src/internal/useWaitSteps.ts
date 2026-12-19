import { useEffect, useState } from 'react'

/**
 * The three steps of a wait the owner set on 10 Dec. for every check and every waiting screen:
 * `0` at first, `1` once it is slow (5 s), `2` once it is still going (15 s) — the moment
 * « Réessayer » appears. Counted from the moment `active` turns on, and back to `0` when it ends.
 * Shared by `VerificationCode`'s status line and `LoadingIndicator`.
 */
export function useWaitSteps(active: boolean, slowAfter = 5000, stalledAfter = 15000): 0 | 1 | 2 {
  const [step, setStep] = useState<0 | 1 | 2>(0)
  useEffect(() => {
    setStep(0)
    if (!active) return
    const slow = setTimeout(() => setStep(1), slowAfter)
    const stalled = setTimeout(() => setStep(2), stalledAfter)
    return () => {
      clearTimeout(slow)
      clearTimeout(stalled)
    }
  }, [active, slowAfter, stalledAfter])
  return step
}
