<script setup lang="ts">
/**
 * A report's running text (ADR-0253) — the method, a project description:
 * paragraphs, lists, and **numbered equations** (`ReportEquation`). The
 * product writes the text in the slot, as plain HTML; the package gives it
 * a body that reads on paper — `body-md`, a measure kept by the page, a
 * paragraph never left with one line at a page's foot or head — and the
 * bullets, which a reset like Tailwind's preflight would remove (ADR-0073).
 */
</script>

<template>
  <div class="ds-report-prose">
    <slot />
  </div>
</template>

<style scoped>
.ds-report-prose {
  font: var(--ds-font-body-md);
  color: var(--ds-text-default);
  orphans: 3;
  widows: 3;
}

.ds-report-prose > :deep(* + *) {
  margin-top: var(--ds-spacing-lg);
}

.ds-report-prose :deep(p) {
  margin-bottom: 0;
}

.ds-report-prose > :deep(p:first-child) {
  margin-top: 0;
}

.ds-report-prose :deep(:is(ul, ol)) {
  margin-bottom: 0;
  padding-left: var(--ds-spacing-3xl);
}

/* Declared, or a reset removes them (ADR-0073). */
.ds-report-prose :deep(ul) { list-style: disc; }
.ds-report-prose :deep(ol) { list-style: decimal; }
.ds-report-prose :deep(ul ul) { list-style: circle; }

.ds-report-prose :deep(li + li) {
  margin-top: var(--ds-spacing-xs);
}

.ds-report-prose :deep(strong) {
  font-weight: var(--ds-font-weight-body-md-emphasis);
  color: var(--ds-text-strong);
}

.ds-report-prose :deep(code) {
  font: var(--ds-font-code-md);
}
</style>
