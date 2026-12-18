<script setup lang="ts">
import { computed } from 'vue'
import { cssString } from './context'
import ReportBlock from './ReportBlock.vue'

/**
 * An equation of a report's method (ADR-0253, ADR-0254) — a block of its own,
 * on the grey panel of the report's data blocks: the formula **centred**, its
 * number **on the right** — « (Éq. 3) », counted by the report in the order the
 * equations appear, or the method's own number (`label`, « A8 ») — and under it
 * **« Où : »** and the meaning of each term, 12px below. The formula is the
 * slot: text, `<sub>`/`<sup>`, or MathML (Chrome renders it since 109). Terms
 * come as `terms` (plain text) or as the `#where` slot when a symbol needs
 * markup. It is never cut across two pages.
 */
export interface ReportEquationTerm {
  symbol: string
  meaning: string
}

interface Props {
  /** The method's number — « A8 ». Absent, the report counts. */
  label?: string
  /** « Éq. » — the number's word. */
  equationLabel?: string
  /** The terms, defined under the equation. */
  terms?: ReportEquationTerm[]
  /** « Où : » */
  whereLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
  equationLabel: 'Éq.',
  terms: () => [],
  whereLabel: 'Où :',
})

const style = computed(() => ({ '--report-equation-label': cssString(props.equationLabel) }))
</script>

<template>
  <ReportBlock class="ds-report-equation" :class="{ 'ds-report-equation--counted': !label }" :style="style">
    <div class="ds-report-equation__line">
      <span class="ds-report-equation__formula"><slot /></span>
      <span class="ds-report-equation__number">
        <template v-if="label">({{ equationLabel }} {{ label }})</template>
      </span>
    </div>
    <div v-if="terms.length || $slots.where" class="ds-report-equation__where">
      <span class="ds-report-equation__where-label">{{ whereLabel }}</span>
      <slot name="where">
        <dl class="ds-report-equation__terms">
          <template v-for="t in terms" :key="t.symbol">
            <dt>{{ t.symbol }}</dt>
            <dd>{{ t.meaning }}</dd>
          </template>
        </dl>
      </slot>
    </div>
  </ReportBlock>
</template>

<style scoped>
.ds-report-equation--counted {
  counter-increment: ds-report-equation;
}

/* Three columns: the formula centred on the block, its number at the right edge. */
.ds-report-equation__line {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: baseline;
  gap: var(--ds-spacing-lg);
  padding-block: var(--ds-spacing-xs);
}

.ds-report-equation__formula {
  grid-column: 2;
  font: var(--ds-font-body-lg);
  color: var(--ds-text-strong);
}

.ds-report-equation__formula {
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

.ds-report-equation__where {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-xs);
  margin-top: var(--ds-spacing-lg);
  font: var(--ds-font-body-sm);
  color: var(--ds-text-default);
}

.ds-report-equation__where-label {
  color: var(--ds-text-subtle);
}

.ds-report-equation__terms {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  column-gap: var(--ds-spacing-lg);
  row-gap: var(--ds-spacing-xs);
  margin: 0;
}

.ds-report-equation__terms dt {
  color: var(--ds-text-strong);
}

.ds-report-equation__terms dd {
  margin: 0;
}
</style>
