<script setup lang="ts">
/**
 * A data block of a report (ADR-0254) — the one frame every block of data sits
 * in: the identity sheet, a chart, a map, a table, an equation, the annexes.
 * A grey panel (`bg-neutral-subtle`, `radius-inner`, 16px inside), its
 * **caption above** — one sentence that says what the block shows, never
 * « Figure n » or « Tableau n » — and its **source below**, in italic. Blocks
 * follow one another 24px apart (the section's rhythm); nothing on paper
 * reacts, so the panel has no hover, no border, no shadow.
 *
 * It is never cut across two pages.
 */
interface Props {
  /** One sentence: what the block shows — « Le stock de carbone du projet, par année ». */
  caption?: string
  /** Where the data comes from — « Source : TOLBI, suivi satellite 2021–2025. » */
  source?: string
}

defineProps<Props>()
</script>

<template>
  <figure class="ds-report-block">
    <figcaption v-if="caption || $slots.caption" class="ds-report-block__caption">
      <slot name="caption">{{ caption }}</slot>
    </figcaption>
    <div class="ds-report-block__body">
      <slot />
    </div>
    <p v-if="source || $slots.source" class="ds-report-block__source">
      <slot name="source">{{ source }}</slot>
    </p>
  </figure>
</template>

<style scoped>
.ds-report-block {
  display: flex;
  flex-direction: column;
  min-width: 0;
  margin: 0;
  padding: var(--ds-spacing-xl);
  border-radius: var(--ds-radius-inner);
  background-color: var(--ds-bg-neutral-subtle);
  break-inside: avoid;
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

/* Caption → content 12, content → source 8 (ADR-0254's one scale). */
.ds-report-block__caption {
  margin-bottom: var(--ds-spacing-lg);
  font: var(--ds-font-label-md-strong);
  color: var(--ds-text-default);
}

.ds-report-block__body {
  min-width: 0;
}

.ds-report-block__source {
  margin: var(--ds-spacing-md) 0 0;
  font: var(--ds-font-body-sm);
  font-style: italic;
  color: var(--ds-text-subtlest);
}
</style>
