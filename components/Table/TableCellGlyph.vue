<script setup lang="ts">
import { ProjectGlyph, type ProjectGlyphKind, type ProjectGlyphStatus } from '../ProjectGlyph'
import { Avatar } from '../Avatar'
import type { IconName } from '../Icon'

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

/**
 * A row that is a person or a thing one deals with (ADR-0258) — a producer, a
 * cooperative: the cell opens on its `Avatar` at 40, before the name and its
 * meta (`secondary`). A photo, else initials, else a glyph of what the row is
 * (ADR-0091). Decorative: the name says who.
 */
export interface TableAvatar {
  src?: string
  initials?: string
  icon?: IconName
}

defineProps<{ glyph?: TableGlyph | null; avatar?: TableAvatar | null }>()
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
  <div v-else-if="avatar" class="ds-table-cell-glyph">
    <Avatar
      class="ds-table-cell-glyph__mark"
      size="md"
      :src="avatar.src"
      :initials="avatar.initials"
      :icon="avatar.icon"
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
