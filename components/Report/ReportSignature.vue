<script setup lang="ts">
import { computed } from 'vue'

/**
 * The declaration and its signature (ADR-0089) — Regulation (EU) 2023/1115,
 * Annex II: « Signed for and on behalf of / Date / Name and function /
 * Signature ». None of the ten documents benchmarked carried one, the
 * regulation asks for it. The statement is the default slot; a value left
 * empty is a line to write on, on paper. It is never cut across two pages.
 *
 * **Several parties sign side by side** (ADR-0253) — the operator and its EUDR
 * representative: `signatories`, one column each, under **one** statement, two
 * to a row (a third goes under them). Each column is named by its `party`.
 *
 * **Lines to sign** (ADR-0254): each value stands on a rule in the strong ink,
 * its label under it — Pour le compte de, Nom et fonction, Date — and the
 * signature has a taller line. The paper one signs by hand, whether a value
 * is filled or left blank; the two columns stay level, whatever is written.
 */
export interface ReportSignatory {
  /** The block's name — « Opérateur », « Mandataire ». */
  party?: string
  onBehalfOf?: string
  date?: string
  /** « Awa Diop, responsable conformité ». */
  name?: string
}

interface Props {
  onBehalfOf?: string
  date?: string
  /** « Awa Diop, responsable conformité ». */
  name?: string
  /** Several parties, side by side. Given, the single-party props are ignored. */
  signatories?: ReportSignatory[]
  onBehalfOfLabel?: string
  dateLabel?: string
  nameLabel?: string
  signatureLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  onBehalfOf: undefined,
  date: undefined,
  name: undefined,
  signatories: undefined,
  onBehalfOfLabel: 'Pour le compte de',
  dateLabel: 'Date',
  nameLabel: 'Nom et fonction',
  signatureLabel: 'Signature',
})

const blocks = computed<ReportSignatory[]>(() =>
  props.signatories?.length
    ? props.signatories
    : [{ onBehalfOf: props.onBehalfOf, date: props.date, name: props.name }],
)

const fieldsOf = (b: ReportSignatory) => [
  [props.onBehalfOfLabel, b.onBehalfOf],
  [props.nameLabel, b.name],
  [props.dateLabel, b.date],
] as const
</script>

<template>
  <div class="ds-report-signature" :class="{ 'ds-report-signature--several': blocks.length > 1 }">
    <p v-if="$slots.default" class="ds-report-signature__statement"><slot /></p>
    <div class="ds-report-signature__parties">
      <div v-for="(b, i) in blocks" :key="i" class="ds-report-signature__party">
        <p v-if="b.party" class="ds-report-signature__party-name">{{ b.party }}</p>
        <div v-for="[label, value] in fieldsOf(b)" :key="label" class="ds-report-signature__field">
          <span class="ds-report-signature__value">{{ value }}</span>
          <span class="ds-report-signature__label">{{ label }}</span>
        </div>
        <div class="ds-report-signature__field ds-report-signature__field--sign">
          <span class="ds-report-signature__value" />
          <span class="ds-report-signature__label">{{ signatureLabel }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ds-report-signature {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-3xl);
  break-inside: avoid;
}

.ds-report-signature__statement {
  max-width: 150mm;
  margin: 0;
  font: var(--ds-font-body-md);
  color: var(--ds-text-default);
}

/* Two to a row on A4: a column keeps room for a name and a signature. */
.ds-report-signature__parties {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
  gap: var(--ds-spacing-4xl);
}

.ds-report-signature--several .ds-report-signature__parties {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.ds-report-signature__party {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-lg);
  min-width: 0;
  break-inside: avoid;
}

.ds-report-signature__party-name {
  margin: 0;
  font: var(--ds-font-label-md-strong);
  color: var(--ds-text-strong);
}

.ds-report-signature__field {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-xxs);
}

/* A value on its line — or the line alone, to write on. */
.ds-report-signature__value {
  display: flex;
  align-items: flex-end;
  min-height: var(--ds-spacing-3xl);
  border-bottom: var(--ds-border-width-default) solid var(--ds-text-strong);
  font: var(--ds-font-body-md);
  color: var(--ds-text-strong);
}

.ds-report-signature__field--sign .ds-report-signature__value {
  min-height: var(--ds-spacing-7xl);
}

.ds-report-signature__label {
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
}
</style>
