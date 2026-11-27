import { ref, watch, onMounted, onBeforeUnmount, nextTick, type Ref } from 'vue'

/**
 * The mechanics behind a selection that *moves* rather than cross-fades: an
 * absolutely-positioned element that measures the active child and slides to it.
 *
 * ADR-0024. Extracted from `Tabs`, which had it inline, so `ButtonGroup` could
 * have the same motion instead of a second copy.
 *
 * It carries **both axes in the transform**. The first two consumers were
 * horizontal rows, so the vertical offset never moved and shipped as a static
 * `top` — which meant a vertical consumer would have *jumped*, because `top`
 * is not what the transition list animates. `SideNavigation` is that consumer.
 * A horizontal row has `offsetTop` constant, so `translate(x, 0)` is exactly
 * what `translateX(x)` was: the change is free for Tabs and ButtonGroup.
 *
 * Which axis actually animates is the consumer's CSS, not this composable's:
 * a row transitions `transform, width`, a column `transform, height`.
 *
 * Two details that are easy to get wrong and are the reason this is shared:
 *
 * - The transition is withheld until after the first paint (`ready`). Without
 *   that the indicator flies in from `translateX(0)` on mount.
 * - A `ResizeObserver` re-measures, because the active child's geometry changes
 *   when the container reflows — a label wrapping, a font loading — and a stale
 *   indicator is worse than none.
 * - **Reduced motion is answered here**, not in three stylesheets. `ready` simply
 *   never turns true, so the consumer's `--animated` class never lands and its
 *   transition is never applied. A fourth consumer inherits it without knowing.
 *
 * - **A scroller between the item and the container** (a `SideNavGroup`'s
 *   unfolded part, ADR-0248) is followed: the offset subtracts its scroll, the
 *   indicator is clipped to its box so it never stands over what the scroller
 *   hides, and a scroll re-measures without a transition — the indicator rides
 *   the content, it does not chase it.
 *
 * `transition: none` is the honest reduced form for *this* motion. ADR-0032's
 * rule — less motion must not mean less content — bit on the marquee, where
 * stopping the loop would have hidden everything past the clip. Here nothing is
 * hidden: a selection that jumps still says which item is selected, and only
 * the travel is lost.
 */
export interface SlidingIndicatorStyle {
  transform: string
  width: string
  height: string
  clipPath?: string
  transition?: string
}

export function useSlidingIndicator(activeIndex: Ref<number>) {
  const containerRef = ref<HTMLElement>()
  const itemRefs = ref<HTMLElement[]>([])
  const style = ref<SlidingIndicatorStyle>({
    transform: 'translate(0px, 0px)', width: '0px', height: '0px',
  })
  /**
   * False until the first paint, so the indicator does not fly in on mount —
   * and false forever when the system asks for less motion.
   */
  const ready = ref(false)
  const reducedMotion = ref(false)

  /** Scrollers strictly between the item and the container. */
  function scrollers(el: HTMLElement) {
    const out: HTMLElement[] = []
    for (let n = el.parentElement; n && n !== containerRef.value; n = n.parentElement) {
      const o = getComputedStyle(n)
      if (/(auto|scroll|hidden)/.test(o.overflowY + o.overflowX)) out.push(n)
    }
    return out
  }

  function measure(scrolled = false) {
    const el = itemRefs.value[activeIndex.value]
    if (!el) return
    let x = el.offsetLeft
    let y = el.offsetTop
    let clipPath: string | undefined
    const between = scrollers(el)
    if (between.length) {
      const r = el.getBoundingClientRect()
      let top = 0, bottom = 0, left = 0, right = 0
      for (const s of between) {
        x -= s.scrollLeft
        y -= s.scrollTop
        const b = s.getBoundingClientRect()
        top = Math.max(top, b.top - r.top)
        bottom = Math.max(bottom, r.bottom - b.bottom)
        left = Math.max(left, b.left - r.left)
        right = Math.max(right, r.right - b.right)
      }
      if (top || bottom || left || right) clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px)`
    }
    style.value = {
      transform: `translate(${x}px, ${y}px)`,
      width:     `${el.offsetWidth}px`,
      height:    `${el.offsetHeight}px`,
      ...(clipPath ? { clipPath } : {}),
      ...(scrolled ? { transition: 'none' } : {}),
    }
  }

  const onScroll = (e: Event) => {
    if (e.target !== containerRef.value) measure(true)
  }

  let ro: ResizeObserver | null = null

  let query: MediaQueryList | null = null
  const onMotionChange = (e: MediaQueryListEvent) => {
    reducedMotion.value = e.matches
    ready.value = !e.matches
  }

  onMounted(async () => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      query = window.matchMedia('(prefers-reduced-motion: reduce)')
      reducedMotion.value = query.matches
      query.addEventListener('change', onMotionChange)
    }
    await nextTick()
    measure()
    requestAnimationFrame(() => { ready.value = !reducedMotion.value })
    ro = new ResizeObserver(() => measure())
    if (containerRef.value) {
      ro.observe(containerRef.value)
      containerRef.value.addEventListener('scroll', onScroll, true)
    }
  })

  onBeforeUnmount(() => {
    containerRef.value?.removeEventListener('scroll', onScroll, true)
    ro?.disconnect(); ro = null
    query?.removeEventListener('change', onMotionChange); query = null
  })

  watch(activeIndex, async () => { await nextTick(); measure() })

  /* A container that arrives after mount — a strip behind a `v-if`, its
     placeholders replaced (ADR-0122) — is observed in its turn, or nothing
     ever measures it again and the indicator stays where the first layout
     left it. Its first placement is not a movement: no transition until the
     frame after. */
  watch(containerRef, (el, old) => {
    if (!ro) return
    if (old) { ro.unobserve(old); old.removeEventListener('scroll', onScroll, true) }
    if (!el) return
    ready.value = false
    ro.observe(el)
    el.addEventListener('scroll', onScroll, true)
    requestAnimationFrame(() => requestAnimationFrame(() => { ready.value = !reducedMotion.value }))
  })

  return {
    containerRef,
    itemRefs,
    style,
    ready,
    measure,
    /** True when the system asks for less motion. The indicator then jumps. */
    reducedMotion,
  }
}
