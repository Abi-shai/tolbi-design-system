<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { usePrintForm } from '../Report/context'

/**
 * A group of `StatTile`s (ADR-0131) — the grid every product drew for itself.
 * It chooses **how many columns from its own width** (a container query, one to
 * four): a tile never under 9.5rem, never more than four in a row, so the same
 * group is a 2 × 2 in a 25rem `MapPanel` and a row of four in a 2xl window.
 * The gap is the package's (`spacing-md`).
 *
 * The tiles of a row **share their three lines** — label, figure, what it is
 * measured against — as a subgrid (ADR-0097): figures on one line, captions on
 * one line. A label of one line beside one of two stays at the top of its tile,
 * the spare line under it (ADR-0131, amended — track C of `3872:1427`).
 *
 * **The printed form** (ADR-0254) — on inside a `Report` — holds **any data**:
 * - **four tiles to a row at most; five or six go in rows of three**;
 * - **one figure size for the group, measured**: the largest of 32, 24 and 20px
 *   at which every figure and its unit hold their line; then the units go under
 *   their figures; then the group takes fewer columns (4 → 3 → 2 → 1). A number
 *   is never cut and never ellipsised; a label and a caption wrap whole;
 * - `note` says once what the changes are measured against — « Variations
 *   depuis 2024. » — so a tile's change stays « ↑ +3,2 % », on one line.
 *
 * It draws nothing itself and names nothing: a list of figures is read tile by
 * tile, each its label, its figure, its caption.
 */
interface Props {
  /** Under the group, in italic: what the changes are measured against. */
  note?: string
  /** The printed form. Absent, it is on inside a `Report`. */
  print?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  note: undefined,
  print: undefined,
})

defineSlots<{
  /** The `StatTile`s. */
  default?: () => unknown
}>()

const printed = usePrintForm(() => props.print)
const grid = ref<HTMLElement | null>(null)

/* The figure's three steps, largest first — the metric role, then two headings. */
const STEPS = ['var(--ds-font-metric-lg)', 'var(--ds-font-heading-xl)', 'var(--ds-font-heading-lg)']

/*
  Fit (ADR-0254): every figure on its line, at one size for the whole group.
  Measured on the figure's own box — the number and its unit, `nowrap` — against
  the tile's width; the tile's column is `minmax(0, 1fr)`, so a long figure
  overflows instead of widening it, and the overflow is what is read.
*/
function fit() {
  const el = grid.value
  if (!el || !printed.value) return
  const tiles = el.children.length
  const values = () => [...el.querySelectorAll<HTMLElement>('.ds-metric__value')]
  const fits = () => values().every(v => v.scrollWidth <= v.clientWidth + 0.5)
  const setColumns = (n: number) => el.style.setProperty('--stat-columns', String(n))
  const tryStep = (font: string, wrap: string) => {
    el.style.setProperty('--stat-figure-font', font)
    el.style.setProperty('--stat-figure-wrap', wrap)
    return fits()
  }
  let columns = tiles <= 4 ? Math.max(tiles, 1) : 3
  for (;;) {
    setColumns(columns)
    if (STEPS.some(font => tryStep(font, 'nowrap'))) return
    if (tryStep(STEPS[STEPS.length - 1], 'wrap')) return
    if (columns === 1) return
    columns -= 1
  }
}

let ro: ResizeObserver | null = null
onMounted(async () => {
  await nextTick()
  fit()
  document.fonts?.ready.then(fit)
  if (grid.value) {
    ro = new ResizeObserver(() => fit())
    ro.observe(grid.value)
  }
})
onBeforeUnmount(() => ro?.disconnect())
</script>

<template>
  <div class="ds-stat-group" :class="{ 'ds-stat-group--print': printed }">
    <div ref="grid" class="ds-stat-group__grid"><slot /></div>
    <p v-if="note" class="ds-stat-group__note">{{ note }}</p>
  </div>
</template>

<style scoped>
.ds-stat-group {
  container-type: inline-size;
  min-width: 0;
}

/*
  As many 9.5rem columns as fit, never more than four: `max()` makes a quarter
  the floor once the group is wide enough for four, so the columns stay equal
  and a fifth never opens. Below 9.5rem, one column. `auto-fit`, not
  `auto-fill` (ADR-0131, amended): two or three tiles take the row's whole width — the
  columns they leave empty collapse instead of holding a void at the end. 9.5, not 10 (ADR-0132): a
  `SectionCard` in a 25rem panel leaves the group 324px, and two 10rem tiles
  want 328 — the 2 × 2 fell to one column.
*/
.ds-stat-group__grid {
  display: grid;
  grid-template-columns:
    repeat(auto-fit, minmax(max(9.5rem, calc((100% - 3 * var(--ds-spacing-md)) / 4)), 1fr));
  gap: var(--ds-spacing-md);
}

@container (width < 9.5rem) {
  .ds-stat-group__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* A narrow group tightens its tiles' inset, 16 → 12 (Card's own `sm`): in the
   324px of a panel's section, that is what keeps « 28 940 tCO2e » on one line
   at 24px — 128px for 132. */
@container (width < 22rem) {
  .ds-stat-group__grid > :deep(.ds-card.ds-stat-tile) {
    --card-pad: var(--ds-spacing-lg);
  }
}

/* The printed form (ADR-0254): the measured columns, 12px apart, equal widths. */
.ds-stat-group--print .ds-stat-group__grid {
  grid-template-columns: repeat(var(--stat-columns, 4), minmax(0, 1fr));
  column-gap: var(--ds-spacing-lg);
  row-gap: var(--ds-spacing-lg);
}

/* A tile's column never grows with its figure: an overflow is what `fit()` reads. */
.ds-stat-group--print .ds-stat-group__grid > :deep(.ds-stat-tile),
.ds-stat-group--print .ds-stat-group__grid > :deep(.ds-stat-tile .ds-card__body) {
  grid-template-columns: minmax(0, 1fr);
}

.ds-stat-group__note {
  margin: var(--ds-spacing-md) 0 0;
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtlest);
}

.ds-stat-group__note {
  font-style: italic;
}
</style>
