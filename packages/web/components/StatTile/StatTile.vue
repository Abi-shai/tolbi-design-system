<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { SwapTransition } from '../SwapTransition'
import { Tooltip } from '../Tooltip'
import { HelpIcon } from '../HelpIcon'
import { Card } from '../Card'
import { MetricValue, type MetricPolarity, type MetricTrend } from '../MetricValue'
import { Badge, type BadgeTone } from '../Badge'
import { Skeleton } from '../Skeleton'
import { usePrintForm } from '../Report/context'

interface Props {
  label: string
  /**
   * `null` or absent: **not measured** — « — », the unit dropped, read as
   * `absentLabel`; say why in `caption` (ADR-0253).
   */
  value?: string | null
  unit?: string
  delta?: string
  trend?: MetricTrend
  /** Which way is good: « parcelles en alerte » is `lower-is-better` (ADR-0253). */
  polarity?: MetricPolarity
  absentLabel?: string
  /**
   * What the label's term means (ADR-0263) — a `HelpIcon` right of the label,
   * on its first line, named by the label: `PanelBlock` / `SectionCard`'s `help`.
   * Not on paper (nothing waits for a pointer there).
   */
  help?: string
  /** Short qualifier shown beside the label — `Mesuré`, `Estimé`, `Standard`. */
  tag?: string
  tagTone?: BadgeTone
  loading?: boolean
  /**
   * What the figure is measured against, right under it — « sur 40 · seuil 30 »,
   * « tCO2e » (ADR-0097). The figure stays a short number; the rest goes here.
   */
  caption?: string
  /**
   * The printed form (ADR-0254): a figure on the paper, not a tile — no
   * surface, a rule above it, the label and caption whole (nothing waits for a
   * pointer). Absent, it is on inside a `Report`.
   */
  print?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  value: null,
  trend: 'flat',
  polarity: 'higher-is-better',
  absentLabel: 'non mesuré',
  help: undefined,
  tagTone: 'neutral',
  loading: false,
  print: undefined,
})

const printed = usePrintForm(() => props.print)

/* The label holds two lines; cut, it is given whole in a tooltip — only when
   cut, or a whole label would be said twice (ProjectCard's title, ADR-0109). */
const labelEl = ref<HTMLElement | null>(null)
const labelCut = ref(false)
let ro: ResizeObserver | null = null
const measure = () => {
  const el = labelEl.value
  labelCut.value = !!el && el.scrollHeight > el.clientHeight + 1
}
onMounted(() => {
  measure()
  ro = new ResizeObserver(measure)
  if (labelEl.value) ro.observe(labelEl.value)
  document.fonts?.ready.then(measure)
})
onBeforeUnmount(() => ro?.disconnect())
</script>

<template>
  <!--
    Composes Card rather than drawing its own surface (ADR-0001). The audit that
    prompted this component counted "six tiles, four radii" — the radius is
    Card's to own, and no prop here can override it.
  -->
  <Card class="ds-stat-tile" :class="{ 'ds-stat-tile--print': printed, 'ds-stat-tile--absent': !loading && (value === null || value === '') }">
    <div class="ds-stat-tile__head">
      <span v-if="printed" class="ds-stat-tile__label">{{ label }}</span>
      <Tooltip v-else :title="label" :disabled="!labelCut" placement="top-start" class="ds-stat-tile__label-tip">
        <span ref="labelEl" class="ds-stat-tile__label">{{ label }}</span>
      </Tooltip>
      <span v-if="help && !printed" class="ds-stat-tile__help"><HelpIcon :title="label" :supporting-text="help" /></span>
      <Badge v-if="tag" :label="tag" :tone="tagTone" size="sm" />
    </div>

    <SwapTransition>
      <div v-if="loading" class="ds-stat-tile__loading">
        <Skeleton variant="text" width="55%" height="32px" />
      </div>

      <MetricValue
        v-else
        :value="value"
        :unit="unit"
        :delta="delta"
        :trend="trend"
        :polarity="polarity"
        :absent-label="absentLabel"
        class="ds-stat-tile__metric"
      />
    </SwapTransition>

    <div v-if="caption || $slots.default" class="ds-stat-tile__tail">
      <p v-if="caption" class="ds-stat-tile__caption">{{ caption }}</p>
      <div v-if="$slots.default" class="ds-stat-tile__footer">
        <slot />
      </div>
    </div>
  </Card>
</template>

<style scoped>
.ds-stat-tile {
  min-width: 0;
  font-family: var(--ds-typography-font-family-poppins);
}

/*
  Three rows — the label, the figure, what it is measured against — and in a
  grid they are the **row's**, not the tile's (ADR-0097): the tile spans three
  of its parent's rows and takes them as a subgrid, so every figure of a row
  sits on one line whatever its label or its caption runs to. A label of two
  lines and a caption of one, beside a label of one and a caption of two, keep
  their figures level — `margin-top: auto` (0.83) did that for the label only,
  and a two-line caption lifted its figure off the line.

  Outside a grid, `subgrid` falls back to plain rows: the tile on its own reads
  label, figure, caption, top to bottom.
*/
/* Two classes: `Card`'s own `display: flex` must lose to this one. */
.ds-card.ds-stat-tile {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
  row-gap: 0;
}

.ds-stat-tile :deep(.ds-card__body) {
  display: grid;
  grid-row: 1 / -1;
  grid-template-rows: subgrid;
  row-gap: 0;
}

.ds-stat-tile__head {
  display: flex;
  align-items: flex-start;
  gap: var(--ds-spacing-md);
  min-width: 0;
  /* At the top of its tile, always (ADR-0131, amended — track C of `3872:1427`,
     was A): beside a label of two lines, a short label stays on the tile's top
     line and the line left over goes under it, between label and figure. The
     figures still share one line across the row (the subgrid); track A sat a
     short label against its figure and moved it to the tile's foot, which read
     as a tile out of line once `help` broke a neighbour's label in two. */
  align-self: start;
}

.ds-stat-tile__label-tip {
  min-width: 0;
}

/* The help sits on the label's first line whatever the label wraps to: a box
   one label line tall, the 16px glyph centred in it (ADR-0263). */
.ds-stat-tile__help {
  display: inline-flex;
  flex: none;
  align-items: center;
  font: var(--ds-font-label-md);
  height: 1lh;
}

/* A tile in a row of seven is ~152px wide: two lines before the cut (ADR-0095). */
.ds-stat-tile__label {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
  font: var(--ds-font-label-md);
  color: var(--ds-text-subtle);
}

.ds-stat-tile__metric,
.ds-stat-tile__loading { margin-top: var(--ds-spacing-md); }

/* The figure's size answers the tile's width (ADR-0131) — measured on the
   figure's own box, the tile's content width: a container on the tile itself
   would contain its layout, and a contained element cannot be a subgrid. */
.ds-stat-tile__metric {
  container-type: inline-size;
}

.ds-stat-tile__tail {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-lg);
  margin-top: var(--ds-spacing-xs);
  min-width: 0;
}

/* `text-subtle`, not the drawing's `subtlest`: on a raised dark ground that is 4.18:1 (ADR-0048).
   Two lines at most (ADR-0131). */
.ds-stat-tile__caption {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
  margin: 0;
  /* 12px, 14 in a reading panel (ADR-0132). */
  font: var(--reading-secondary-font, var(--ds-font-body-sm));
  color: var(--ds-text-subtle);
}

/*
  A narrow tile takes the figure one step down — 32px to 24px under 11rem of
  content (ADR-0131): « 28 940 tCO2e » is 156px at 32 for the 145 a tile of a
  25rem panel has, 128px at 24. Every tile of a group shares the width, so they
  share the size: one size in a group, the rule ADR-0109 kept for the cards.
  The unit stays on its line.
*/
@container (width < 11rem) {
  .ds-stat-tile__metric :deep(.ds-metric__value) {
    font: var(--ds-font-heading-xl);
    letter-spacing: var(--ds-letter-spacing-heading-xl);
  }
}

/* A second step for narrower still (ADR-0132): 20px under 8rem — the figure
   gives before the unit is pushed off its line. */
@container (width < 8rem) {
  .ds-stat-tile__metric :deep(.ds-metric__value) {
    font: var(--ds-font-heading-lg);
    letter-spacing: var(--ds-letter-spacing-heading-lg);
  }
}

/* MetricValue carries its own label; the tile supplies it above instead. */
.ds-stat-tile__metric :deep(.ds-metric__label) { display: none; }

/*
  The printed form (ADR-0254): a figure on its own grey tile — no border, no
  shadow, the report's block ground — its label at the top whatever its length
  (the figures of a row stay level through the subgrid, the room a short label
  leaves goes under it), the change on its own line under the figure, the
  label and the caption whole (paper never cuts). The figure's size is the
  group's (`StatGroup`), measured. Two classes, to outweigh Card's own.
*/
.ds-card.ds-stat-tile--print {
  border: 0;
  border-radius: var(--ds-radius-inner);
  box-shadow: none;
  background-color: var(--ds-bg-neutral-subtle);
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

.ds-stat-tile--print :deep(.ds-card__body) {
  padding: var(--ds-spacing-xl);
}

.ds-stat-tile--print .ds-stat-tile__head {
  align-self: start;
}

.ds-stat-tile--print .ds-stat-tile__label,
.ds-stat-tile--print .ds-stat-tile__caption {
  display: block;
  -webkit-line-clamp: unset;
  line-clamp: none;
  overflow: visible;
}

.ds-stat-tile--print .ds-stat-tile__label {
  font: var(--ds-font-body-sm);
}

/* Not measured: the reason, in italic — a statement about the figure, not a figure. */
.ds-stat-tile--print.ds-stat-tile--absent .ds-stat-tile__caption {
  font-style: italic;
}

.ds-stat-tile--print .ds-stat-tile__metric,
.ds-stat-tile--print .ds-stat-tile__loading {
  margin-top: var(--ds-spacing-md);
}

.ds-stat-tile--print .ds-stat-tile__tail {
  margin-top: var(--ds-spacing-xs);
}

/* The figure takes the group's measured size; the change goes under it. */
.ds-stat-tile--print :deep(.ds-metric__row) {
  flex-direction: column;
  align-items: flex-start;
  gap: var(--ds-spacing-xs);
}

.ds-card.ds-stat-tile--print .ds-stat-tile__metric :deep(.ds-metric__value) {
  display: flex;
  flex-wrap: var(--stat-figure-wrap, nowrap);
  align-items: baseline;
  column-gap: var(--ds-spacing-xs);
  font: var(--stat-figure-font, var(--ds-font-metric-lg));
}

.ds-stat-tile--print :deep(.ds-metric__unit) {
  margin-left: 0;
}

@media print {
  /*
    Never cut on paper: the group's size was measured on screen, and a document
    exported as HTML keeps that measure whatever the paper's width or the font
    that loaded. A figure that no longer holds its line puts its unit under it
    (ADR-0254's second step) rather than losing it. The number never breaks.
  */
  .ds-card.ds-stat-tile--print .ds-stat-tile__metric :deep(.ds-metric__value) {
    flex-wrap: wrap;
  }

  .ds-stat-tile__label,
  .ds-stat-tile__caption {
    display: block;
    -webkit-line-clamp: unset;
    line-clamp: none;
    overflow: visible;
  }
}

.ds-stat-tile__footer {
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
}
</style>
