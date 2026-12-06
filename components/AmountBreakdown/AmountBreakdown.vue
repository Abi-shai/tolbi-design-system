<script setup lang="ts">
import { Card } from '../Card'
import { MetricValue } from '../MetricValue'
import { DetailRow } from '../DetailRow'

/** One line of the calculation: what it is, and its amount as the product writes it. */
export interface AmountBreakdownRow {
  label: string
  value: string
}

/**
 * A figure a form computes, and how (ADR-0258) — « Net à payer 4 060 000 F », then
 * the lines it comes from. `MetricValue lg` with its label, the lines in `DetailRow`,
 * in a `Card sunk`. The product formats every amount (spaces, « − », the unit): the
 * component writes them as given.
 *
 * It sits right under the fields that compute it; the same figure stays in the foot
 * (`Dialog summary`). What is still owed goes in a `Callout tone="warning"` under it,
 * not in it.
 */
interface Props {
  /** What the figure is — « Net à payer ». */
  label: string
  /** The figure, formatted — « 4 060 000 ». */
  value: string
  /** Its unit — « F ». */
  unit?: string
  /** The calculation, line by line. */
  rows?: AmountBreakdownRow[]
}

withDefaults(defineProps<Props>(), { rows: () => [] })
</script>

<template>
  <Card variant="sunk" padding="md" class="ds-amount-breakdown">
    <MetricValue size="lg" :label="label" :value="value" :unit="unit" />
    <dl v-if="rows.length" class="ds-amount-breakdown__rows">
      <DetailRow
        v-for="(row, i) in rows"
        :key="i"
        :label="row.label"
        :value="row.value"
        label-width="auto"
      />
    </dl>
  </Card>
</template>

<style scoped>
/* The figure, then its lines, each on its rule — the first rule under the figure
   (the product's drawing, Figma 158:7839). */
.ds-amount-breakdown__rows {
  margin: var(--ds-spacing-md) 0 0;
  padding: 0;
}

/* On the sunk ground `border-subtlest` is the ground itself in dark (ADR-0148):
   the rules take `border-subtle`, and the last row has none. */
.ds-amount-breakdown__rows :deep(.ds-detail-row) {
  border-top: var(--ds-border-width-default) solid var(--ds-border-subtle);
  border-bottom: 0;
}

/* The amounts line up on their digits. */
.ds-amount-breakdown__rows :deep(.ds-detail-row__value) {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
</style>
