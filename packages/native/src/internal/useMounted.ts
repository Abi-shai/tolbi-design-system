import { useEffect, useRef } from 'react'

/**
 * Whether the component has already been on screen. What is there on the first render is not a
 * change — history does not replay (ADR-0265) — so a mark or a fill earned **after** mount plays,
 * and one that was there when the screen opened does not.
 */
export function useMounted(): { readonly current: boolean } {
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
  }, [])
  return mounted
}
