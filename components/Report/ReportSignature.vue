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
 * representative: `signatories`, one block each, under **one** statement, two
 * to a row (a third goes under them). Each block is named by its `party`.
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
  onBehalfOfLabel: 'Signé pour le compte de',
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
  [props.dateLabel, b.date],
  [props.nameLabel, b.name],
] as const
</script>

<template>
  <div class="ds-report-signature" :class="{ 'ds-report-signature--several': blocks.length > 1 }">
    <p v-if="$slots.default" class="ds-report-signature__statement"><slot /></p>
    <div class="ds-report-signature__parties">
      <div v-for="(b, i) in blocks" :key="i" class="ds-report-signature__party">
        <p v-if="b.party" class="ds-report-signature__party-name">{{ b.party }}</p>
        <dl class="ds-report-signature__fields">
          <div v-for="[label, value] in fieldsOf(b)" :key="label" class="ds-report-signature__field">
            <dt>{{ label }} :</dt>
            <dd>{{ value }}</dd>
          </div>
          <div class="ds-report-signature__field ds-report-signature__field--sign">
            <dt>{{ signatureLabel }} :</dt>
            <dd />
          </div>
        </dl>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ds-report-signature {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-lg);
  break-inside: avoid;
}

.ds-report-signature__statement {
  margin: 0;
  font: var(--ds-font-body-md);
  color: var(--ds-text-default);
}

/* Two to a row on A4 (170mm): a block keeps room for a name and a signature. */
.ds-report-signature__parties {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
  gap: var(--ds-spacing-xl);
}

.ds-report-signature--several .ds-report-signature__parties {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.ds-report-signature__party {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-sm);
  min-width: 0;
  break-inside: avoid;
}

.ds-report-signature__party-name {
  margin: 0;
  font: var(--ds-font-label-md-strong);
  color: var(--ds-text-strong);
}

.ds-report-signature__fields {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--ds-spacing-md);
  margin: 0;
  padding: var(--ds-spacing-lg);
  border: var(--ds-border-width-default) solid var(--ds-border-default);
  border-radius: var(--ds-radius-inner);
}

.ds-report-signature__field {
  display: flex;
  align-items: baseline;
  gap: var(--ds-spacing-sm);
  font: var(--ds-font-body-sm);
}

.ds-report-signature__field dt {
  flex: none;
  color: var(--ds-text-subtle);
}

/* A value, or a line to write it on. */
.ds-report-signature__field dd {
  flex: 1;
  min-width: 0;
  min-height: 1lh;
  margin: 0;
  color: var(--ds-text-strong);
  border-bottom: var(--ds-border-width-default) solid var(--ds-border-subtle);
}

.ds-report-signature__field--sign dd {
  min-height: calc(3 * 1lh);
}
</style>
