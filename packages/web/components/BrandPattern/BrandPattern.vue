<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { marks, placements, stamp, tile } from './tile'

/**
 * The ground the pattern is printed on, and the ink it is printed in. The two
 * travel together (ADR-0006): a pattern is only ever a backdrop for something,
 * so the component that paints the surface owns what reads on it.
 *
 * `inverse` is the brand sheet — white ink on the dark ground — and it flips
 * with the colour mode, because that is what `inverse` means here (ADR-0029).
 *
 * `accent` is a door's ground on the home page (ADR-0231): `bg-accent`, the
 * yellow a step deeper than the credits' tint, the content in `text-default`,
 * and the pattern in the brand's ink at **1.2 %** — a ground to be read on, not
 * the brand sheet, so the pattern is barely there (ADR-0214's value).
 */
export type BrandPatternSurface = 'inverse' | 'brand' | 'neutral' | 'accent'

/**
 * How big the mark is drawn. Each step doubles it, and `lg` is the brand
 * sheet's own size — which is a specimen's size, not the pattern's: the sheet
 * is 3538px wide and nothing in the product is (ADR-0031 made the same call
 * about a drawn width). `md` is the one that reads as a page backdrop.
 */
export type BrandPatternScale = 'sm' | 'md' | 'lg'

/** The same vocabulary as `Card`, so the two pad alike. */
export type BrandPatternPadding = 'none' | 'sm' | 'md' | 'lg'

/**
 * A pattern that fades out under what it backs (ADR-0254): absent before
 * `from`, whole from `to` — fractions of the surface, measured from the edge
 * opposite `toward`. **It is drawn stamp by stamp**, each in its own ink
 * alpha, with no mask and no repeating tile: a CSS mask over a tiling pattern
 * prints as a soft mask on a PDF pattern, which every PDF reader draws its own
 * way (macOS's at the wrong scale, Poppler in patches). Constant alpha on a
 * plain path is the one transparency every reader agrees on.
 */
export interface BrandPatternFade {
  toward: 'top' | 'right' | 'bottom' | 'left'
  from: number
  to: number
}

interface Props {
  surface?: BrandPatternSurface
  scale?: BrandPatternScale
  padding?: BrandPatternPadding
  /** Fades the pattern in toward one edge. Absent: the pattern is even. */
  fade?: BrandPatternFade
}

const props = withDefaults(defineProps<Props>(), {
  surface: 'inverse',
  scale: 'md',
  padding: 'none',
  fade: undefined,
})

defineSlots<{ default?: () => unknown }>()

/* Ratios, not lengths: the tile carries the only measurement there is, and a
   second one here would be a second source of truth for the mark's size. */
const SCALES = { sm: 0.25, md: 0.5, lg: 1 } as const

/* Two ids, because two patterns on one page must not share either. */
const uid = useId()
const markId = `ds-brand-pattern-mark-${uid}`
const patternId = `ds-brand-pattern-${uid}`

const patternTransform = computed(() => `scale(${SCALES[props.scale]})`)

const placement = (x: number, y: number, rotation: number) =>
  `translate(${x} ${y}) rotate(${rotation}) translate(${-stamp.anchorX} ${-stamp.anchorY})`

/*
  The faded form. The stamps are laid from the edge the pattern grows toward,
  inside an <svg> pinned to that edge, so the grid does not move when the
  surface is wider on paper than where it was measured; and they cover 1.5×
  the measured size on both axes, for the same reason. A stamp the tile repeats
  at its edges (the tile is seamless by redrawing them) is kept once.
*/
const root = ref<HTMLElement | null>(null)
const size = ref<{ w: number, h: number } | null>(null)
const measure = () => {
  const r = root.value?.getBoundingClientRect()
  if (r && r.width && r.height) size.value = { w: r.width, h: r.height }
}
let ro: ResizeObserver | null = null
onMounted(() => {
  if (!props.fade) return
  measure()
  if (typeof ResizeObserver !== 'undefined' && root.value) {
    ro = new ResizeObserver(measure)
    ro.observe(root.value)
  }
})
onBeforeUnmount(() => ro?.disconnect())

const anchor = computed(() => {
  const t = props.fade?.toward
  return { x: t === 'right' ? '100%' : '0', y: t === 'bottom' ? '100%' : '0' }
})

const stamps = computed(() => {
  const fade = props.fade
  if (!fade || !size.value) return []
  const s = SCALES[props.scale]
  const horizontal = fade.toward === 'left' || fade.toward === 'right'
  const along = horizontal ? size.value.w : size.value.h
  const across = horizontal ? size.value.h : size.value.w
  /* In the stamp's own units, from the pinned edge: negative toward the far side. */
  const reach = (1.5 * along) / s
  const span = (1.5 * across) / s
  const sign = fade.toward === 'right' || fade.toward === 'bottom' ? -1 : 1
  const tw = tile.width
  const th = tile.height
  const lenX = horizontal ? reach : span
  const lenY = horizontal ? span : reach
  const signX = horizontal ? sign : 1
  const signY = horizontal ? 1 : sign
  const seen = new Set<string>()
  const out: { transform: string, alpha: number }[] = []
  const nx = Math.ceil(lenX / tw) + 1
  const ny = Math.ceil(lenY / th) + 1
  for (let i = -1; i < nx; i++) {
    for (let j = -1; j < ny; j++) {
      for (const [px, py, rotation] of placements) {
        const gx = signX * (i * tw) + px - (signX < 0 ? tw : 0)
        const gy = signY * (j * th) + py - (signY < 0 ? th : 0)
        const key = `${Math.round(gx)}:${Math.round(gy)}:${rotation}`
        if (seen.has(key)) continue
        seen.add(key)
        /* Where the stamp sits along the axis, as a fraction from the far edge. */
        const g = horizontal ? gx : gy
        const d = Math.max(0, sign < 0 ? -g : g) * s
        const pos = 1 - d / along
        const f = Math.min(1, Math.max(0, (pos - fade.from) / (fade.to - fade.from || 1)))
        if (f <= 0) continue
        out.push({ transform: placement(gx, gy, rotation), alpha: Math.round(f * 1000) / 1000 })
      }
    }
  }
  return out
})
</script>

<template>
  <div
    ref="root"
    class="ds-brand-pattern"
    :class="[`ds-brand-pattern--${surface}`, `ds-brand-pattern--pad-${padding}`]"
  >
    <!--
      Decorative, always: the pattern says nothing the content does not, so it
      leaves the accessibility tree entirely rather than announcing itself.
    -->
    <svg
      class="ds-brand-pattern__art"
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <g :id="markId" fill="currentColor">
          <path v-for="(d, i) in marks" :key="i" :d="d" />
        </g>

        <pattern
          :id="patternId"
          :width="tile.width"
          :height="tile.height"
          :patternTransform="patternTransform"
          patternUnits="userSpaceOnUse"
        >
          <use
            v-for="([x, y, rotation], i) in placements"
            :key="i"
            :href="`#${markId}`"
            :transform="placement(x, y, rotation)"
          />
        </pattern>
      </defs>

      <!--
        `fill-opacity` is inherited from the <svg> so it reaches every path
        inside the tile — including through <use>, which is how a doubled stamp
        composites to 36%. The rect must therefore opt out, or the whole pattern
        would be multiplied by the ink alpha a second time.
      -->
      <svg
        v-if="fade"
        :x="anchor.x"
        :y="anchor.y"
        overflow="visible"
        class="ds-brand-pattern__stamps"
      >
        <g :transform="patternTransform">
          <use
            v-for="(st, i) in stamps"
            :key="i"
            :href="`#${markId}`"
            :transform="st.transform"
            :style="{ fillOpacity: `calc(var(--brand-pattern-ink-alpha) * ${st.alpha})` }"
          />
        </g>
      </svg>
      <rect v-else width="100%" height="100%" :fill="`url(#${patternId})`" fill-opacity="1" />
    </svg>

    <div class="ds-brand-pattern__content">
      <slot />
    </div>
  </div>
</template>

<style scoped>
/*
 * The brand's `Pattern — Kaleidoscope` as a surface: the Tolbi mark tessellated,
 * seamless at any size. The radius is not a prop — it is inherited, so the
 * pattern takes the shape of whatever it is dropped into (a Card, a hero band)
 * and cannot invent a sixth one (ADR-0006).
 */
.ds-brand-pattern {
  --brand-pattern-ink-alpha: 0.2;
  --brand-pattern-pad: var(--ds-spacing-none);

  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: inherit;
}

.ds-brand-pattern__art {
  /* The ink is the content's colour unless the surface names its own. */
  color: var(--brand-pattern-ink, currentColor);
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  fill-opacity: var(--brand-pattern-ink-alpha);
  pointer-events: none;
}

.ds-brand-pattern__content {
  position: relative;
  padding: var(--brand-pattern-pad);
  min-width: 0;
}

/* The three grounds. Each names its own on-colour: the ink and the content are
   the same token, which is what makes the pairing a guarantee rather than a
   hope. */
.ds-brand-pattern--inverse {
  background-color: var(--ds-bg-inverse);
  color: var(--ds-text-on-inverse);
}

.ds-brand-pattern--brand {
  background-color: var(--ds-bg-brand-solid);
  color: var(--ds-text-on-brand-solid);
}

.ds-brand-pattern--neutral {
  background-color: var(--ds-bg-neutral);
  color: var(--ds-text-default);
}

.ds-brand-pattern--accent {
  --brand-pattern-ink: var(--ds-text-brand);
  --brand-pattern-ink-alpha: 0.012;

  background-color: var(--ds-bg-accent);
  color: var(--ds-text-default);
}

.ds-brand-pattern--pad-none { --brand-pattern-pad: var(--ds-spacing-none); }
.ds-brand-pattern--pad-sm   { --brand-pattern-pad: var(--ds-spacing-lg); }
.ds-brand-pattern--pad-md   { --brand-pattern-pad: var(--ds-spacing-xl); }
.ds-brand-pattern--pad-lg   { --brand-pattern-pad: var(--ds-spacing-3xl); }
</style>
