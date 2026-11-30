<script setup lang="ts">
import { computed } from 'vue'
import { cssString } from './context'

/**
 * An equation of a report's text (ADR-0253) — **centred, numbered on the
 * right**: « (Éq. 3) », counted by the report in the order the equations
 * appear, or the method's own number when it has one (`label`, « A8 »). The
 * formula is the slot — text, `<sub>`/`<sup>`, or MathML, which Chrome renders
 * since 109. It is never cut across two pages.
 */
interface Props {
  /** The method's number — « A8 ». Absent, the report counts. */
  label?: string
  /** « Éq. » — the number's word. */
  equationLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
  equationLabel: 'Éq.',
})

const style = computed(() => ({ '--report-equation-label': cssString(props.equationLabel) }))
</script>

<template>
  <div class="ds-report-equation" :class="{ 'ds-report-equation--counted': !label }" :style="style">
    <span class="ds-report-equation__formula"><slot /></span>
    <span class="ds-report-equation__number">
      <template v-if="label">({{ equationLabel }} {{ label }})</template>
    </span>
  </div>
</template>

<style scoped>
/* Three columns: the formula centred on the page, its number at the right edge. */
.ds-report-equation {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: baseline;
  gap: var(--ds-spacing-lg);
  margin-block: var(--ds-spacing-lg);
  break-inside: avoid;
}

.ds-report-equation--counted {
  counter-increment: ds-report-equation;
}

.ds-report-equation__formula {
  grid-column: 2;
  font: var(--ds-font-body-lg);
  color: var(--ds-text-strong);
  font-variant-numeric: tabular-nums;
}

.ds-report-equation__number {
  grid-column: 3;
  justify-self: end;
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
  white-space: nowrap;
}

.ds-report-equation--counted .ds-report-equation__number::before {
  content: "(" var(--report-equation-label) " " counter(ds-report-equation) ")";
}
</style>
