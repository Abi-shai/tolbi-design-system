<script setup lang="ts">
import { computed } from 'vue'
import { DetailRow } from '../DetailRow'

/**
 * A list of `DetailRow`s — a sheet's identity, a report's key facts
 * (ADR-0253). It owns the two things each caller got wrong on its own: the
 * `<dl>` around the rows, and **an empty value, which is never an empty box**:
 * « — » in the receding ink, read as `emptyLabel`.
 *
 * **Two columns past eight rows** unless `columns` says otherwise: twelve rows
 * of one line each ran a page long. The columns read down, then across, and
 * fold back to one under 30rem of their own width (a container query, no
 * breakpoint).
 */
export interface DetailListItem {
  /** Names the `#value-<key>` slot; the label otherwise. */
  key?: string
  label: string
  /** `null`, absent or empty: « — ». */
  value?: string | number | null
  /** The monospace face — identifiers, references. */
  mono?: boolean
}

export type DetailListColumns = 1 | 2

interface Props {
  items: DetailListItem[]
  /** Absent: one column up to eight rows, two past them. */
  columns?: DetailListColumns
  /** Read in the dash's place. */
  emptyLabel?: string
  /** The label's share of a row, as `DetailRow`'s. */
  labelWidth?: string
}

const props = withDefaults(defineProps<Props>(), {
  columns: undefined,
  emptyLabel: 'non renseigné',
  labelWidth: '40%',
})

const AUTO_SPLIT = 8
const cols = computed<DetailListColumns>(() => props.columns ?? (props.items.length > AUTO_SPLIT ? 2 : 1))

const keyOf = (item: DetailListItem) => item.key ?? item.label
const isEmpty = (item: DetailListItem) => item.value == null || item.value === ''
</script>

<template>
  <div class="ds-detail-list-wrap">
    <dl class="ds-detail-list" :class="`ds-detail-list--cols-${cols}`">
      <DetailRow
        v-for="item in items"
        :key="keyOf(item)"
        :label="item.label"
        :mono="item.mono && !isEmpty(item)"
        :label-width="labelWidth"
        class="ds-detail-list__row"
      >
        <slot :name="`value-${keyOf(item)}`" :item="item">
          <span v-if="isEmpty(item)" class="ds-detail-list__empty"><span aria-hidden="true">—</span><span class="ds-detail-list__hidden">{{ emptyLabel }}</span></span>
          <template v-else>{{ item.value }}</template>
        </slot>
      </DetailRow>
    </dl>
  </div>
</template>

<style scoped>
.ds-detail-list-wrap {
  container-type: inline-size;
  min-width: 0;
}

.ds-detail-list {
  margin: 0;
}

/* Down, then across: a list is read as a list. A row never splits between the two. */
.ds-detail-list--cols-2 {
  columns: 2;
  column-gap: var(--ds-spacing-4xl);
}

.ds-detail-list__row {
  break-inside: avoid;
}

@container (width < 30rem) {
  .ds-detail-list--cols-2 {
    columns: 1;
  }
}

/* Never an empty box: the dash, receding (ADR-0105). */
.ds-detail-list__empty {
  color: var(--ds-text-subtlest);
}

/* Visually hidden, still read — never display:none. */
.ds-detail-list__hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}
</style>
