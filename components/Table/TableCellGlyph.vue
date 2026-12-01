<script setup lang="ts">
import { ProjectGlyph, type ProjectGlyphKind, type ProjectGlyphStatus } from '../ProjectGlyph'

/**
 * A cell's leading drawing (ADR-0254) — internal to `Table`. When a row is a
 * place (a parcel, a zone), its first cell opens on the product's own glyph for
 * it — `ProjectGlyph`, the range the project cards use — at **24**, so the row
 * keeps its height (the owner's choice A: a 128-row table stays its length).
 * Decorative: the cell's text names the row.
 */
export interface TableGlyph {
  kind: ProjectGlyphKind
  status?: ProjectGlyphStatus
  /** Keeps the drawing stable for a row — its id. */
  seed?: string | number
  count?: number
}

defineProps<{ glyph?: TableGlyph | null }>()
defineSlots<{ default?: () => unknown }>()
</script>

<template>
  <div v-if="glyph" class="ds-table-cell-glyph">
    <ProjectGlyph
      class="ds-table-cell-glyph__mark"
      :kind="glyph.kind"
      :status="glyph.status"
      :seed="glyph.seed"
      :count="glyph.count"
      :size="24"
      aria-hidden="true"
    />
    <div class="ds-table-cell-glyph__body"><slot /></div>
  </div>
  <slot v-else />
</template>

<style scoped>
.ds-table-cell-glyph {
  display: flex;
  align-items: center;
  gap: var(--ds-spacing-lg);
  min-width: 0;
}

.ds-table-cell-glyph__mark {
  flex: none;
}

.ds-table-cell-glyph__body {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
</style>
