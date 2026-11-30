<script setup lang="ts">
import { computed } from 'vue'
import { Badge } from '../Badge'
import { Logo } from '../Logo'
import { ModuleIcon, type ModuleName } from '../ModuleIcon'
import { REPORT_STATUS, useReport, type ReportStatus } from './context'

/**
 * A report's cover (ADR-0253) — **past six pages**, in `Report`'s `#cover`
 * slot, where it takes the head's place on a page of its own. Yield's was the
 * only one, a full green page; this one is the paper's: **no full ground**.
 *
 * The status (top right, the report's unless given), the module's mark and its
 * **kicker** (« ARR · Dynamic baseline · VM0047 »), the title — three lines at
 * most —, the subject (the project), and at the foot **three landmarks**
 * (`details`: reference, prepared for, issued on). A regulatory document has no
 * status: none is drawn.
 */
export interface ReportCoverDetail {
  label: string
  value: string
}

interface Props {
  /** The line over the title — the module, the method. */
  kicker?: string
  /** The module's mark beside the kicker; absent, none (`ModuleName` cannot spell a module without artwork). */
  module?: ModuleName
  /** Absent: the report's. */
  title?: string
  /** What the report is about — the project, the lot. */
  subject?: string
  /** Three landmarks at the foot: reference, prepared for, issued on. */
  details?: ReportCoverDetail[]
  /** Absent: the report's. */
  status?: ReportStatus
  statusLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  kicker: undefined,
  module: undefined,
  title: undefined,
  subject: undefined,
  details: () => [],
  status: undefined,
  statusLabel: undefined,
})

const report = useReport()
const shownTitle = computed(() => props.title ?? report?.title.value ?? '')
const shownStatus = computed(() => {
  if (props.status) {
    const s = REPORT_STATUS[props.status]
    return { label: props.statusLabel ?? s.label, tone: s.tone }
  }
  return report?.status.value ?? null
})
</script>

<template>
  <section class="ds-report-cover">
    <div class="ds-report-cover__top">
      <Logo :size="24" />
      <Badge v-if="shownStatus" :label="shownStatus.label" :tone="shownStatus.tone" size="md" />
    </div>

    <div class="ds-report-cover__heading">
      <p v-if="kicker || module" class="ds-report-cover__kicker">
        <ModuleIcon v-if="module" :module="module" variant="illustration" :size="32" :aria-label="null" />
        <span v-if="kicker">{{ kicker }}</span>
      </p>
      <h1 class="ds-report-cover__title">{{ shownTitle }}</h1>
      <p v-if="subject" class="ds-report-cover__subject">{{ subject }}</p>
    </div>

    <dl v-if="details.length" class="ds-report-cover__details">
      <div v-for="d in details" :key="d.label" class="ds-report-cover__detail">
        <dt>{{ d.label }}</dt>
        <dd>{{ d.value }}</dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
/* The first page's content box: A4 less its two 20mm margins. */
.ds-report-cover {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-4xl);
  min-height: calc(297mm - 40mm);
  box-sizing: border-box;
  break-after: page;
}

.ds-report-cover__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* The heading sits in the page's upper third: the space above it grows. */
.ds-report-cover__heading {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-xl);
  margin-top: auto;
}

.ds-report-cover__kicker {
  display: flex;
  align-items: center;
  gap: var(--ds-spacing-md);
  margin: 0;
  font: var(--ds-font-label-lg-strong);
  color: var(--ds-text-subtle);
}

/* Three lines at most: a cover title is a name, not a sentence. */
.ds-report-cover__title {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
  margin: 0;
  font: var(--ds-font-heading-xl);
  letter-spacing: var(--ds-letter-spacing-heading-xl);
  color: var(--ds-text-strong);
  text-wrap: balance;
}

.ds-report-cover__subject {
  margin: 0;
  font: var(--ds-font-body-lg);
  color: var(--ds-text-subtle);
}

/* The three landmarks, side by side at the page's foot, over a rule. */
.ds-report-cover__details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
  gap: var(--ds-spacing-xl);
  margin: auto 0 0;
  padding-top: var(--ds-spacing-xl);
  border-top: var(--ds-border-width-default) solid var(--ds-border-subtle);
}

.ds-report-cover__detail {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-xxs);
  min-width: 0;
}

.ds-report-cover__detail dt {
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
}

.ds-report-cover__detail dd {
  margin: 0;
  font: var(--ds-font-label-lg-strong);
  color: var(--ds-text-strong);
  overflow-wrap: anywhere;
}

@media print {
  .ds-report-cover .ds-badge {
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }
}
</style>
