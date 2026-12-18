<script setup lang="ts">
import { Button } from '../Button'
import { Icon } from '../Icon'
import { InputField } from '../InputField'

/**
 * What a list is searched and sifted with (ADR-0258) — above a `Table`, outside it,
 * `spacing-lg` from it (the toolbar does not draw that gap: the product's layout does).
 * A search field of 20rem at the start, « Filtrer », and an optional action pushed to
 * the end (`#action`). Filter styles are not decided yet: chips will come in
 * `#filters`, after « Filtrer », the bar keeping its height.
 */
interface Props {
  /** What is typed in the search (`v-model:search`). */
  search?: string
  searchPlaceholder?: string
  /** The search field's name, for a reader. */
  searchLabel?: string
  /** « Filtrer ». `null` removes the button. */
  filterLabel?: string | null
  size?: 'sm' | 'md'
}

withDefaults(defineProps<Props>(), {
  search: '',
  searchPlaceholder: 'Rechercher',
  searchLabel: 'Rechercher',
  filterLabel: 'Filtrer',
  size: 'md',
})

const emit = defineEmits<{
  'update:search': [value: string]
  /** « Filtrer » — the product opens its filters. */
  filter: []
}>()
</script>

<template>
  <div class="ds-table-toolbar" :class="`ds-table-toolbar--${size}`">
    <div class="ds-table-toolbar__search">
      <InputField
        type="search"
        :size="size"
        :model-value="search"
        :placeholder="searchPlaceholder"
        :aria-label="searchLabel"
        @update:model-value="emit('update:search', String($event))"
      >
        <template #icon-leading><Icon name="search" :size="20" /></template>
      </InputField>
    </div>
    <Button
      v-if="filterLabel"
      variant="secondary-gray"
      :size="size"
      icon-leading="filter"
      :label="filterLabel"
      @click="emit('filter')"
    />
    <div v-if="$slots.filters" class="ds-table-toolbar__filters"><slot name="filters" /></div>
    <div v-if="$slots.action" class="ds-table-toolbar__action"><slot name="action" /></div>
  </div>
</template>

<style scoped>
/* One line: the search, « Filtrer », what filters are on, and the action at the end. */
.ds-table-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ds-spacing-md);
  min-width: 0;
}

/* 20rem, a size, not a ceiling — it gives on a narrow screen. */
.ds-table-toolbar__search {
  flex: 0 1 20rem;
  min-width: 12rem;
}

.ds-table-toolbar__filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ds-spacing-sm);
  min-width: 0;
}

.ds-table-toolbar__action {
  display: flex;
  gap: var(--ds-spacing-md);
  margin-left: auto;
}
</style>
