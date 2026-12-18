<script setup lang="ts">
import { ref } from 'vue'
import { Icon } from '../Icon'

/**
 * The line a list is searched with (ADR-0262) — `InputDropdown`'s own (ADR-0095),
 * given out so a `Dropdown` can hold it in `#header`: no box, `spacing-md` ×
 * `spacing-lg`, the glyph in `text-subtle`, `body-md`, ruled off from what it
 * filters by a `border-subtle` hairline. Outside the scroll, above the rows.
 *
 * Attributes fall to the field, not the row, so a combobox can wire its
 * `role`, `aria-controls` and `aria-activedescendant` on it (as `InputDropdown`
 * does). The filtering is the caller's: the line says what was typed.
 */
defineOptions({ inheritAttrs: false })

withDefaults(defineProps<{
  /** Written in the empty field. */
  placeholder?: string
  /** The field's name for a reader; the placeholder by default. */
  ariaLabel?: string
}>(), {
  placeholder: 'Rechercher',
  ariaLabel: undefined,
})

const query = defineModel<string>({ default: '' })
const input = ref<HTMLInputElement | null>(null)

defineExpose({
  /** Puts the focus in the field. */
  focus: () => input.value?.focus(),
  /** The field itself. */
  input,
})
</script>

<template>
  <div class="ds-dropdown-search">
    <Icon name="search" :size="16" class="ds-dropdown-search__icon" aria-hidden="true" />
    <input
      ref="input"
      v-model="query"
      class="ds-dropdown-search__input"
      type="text"
      autocomplete="off"
      :aria-label="ariaLabel ?? placeholder"
      :placeholder="placeholder"
      v-bind="$attrs"
    />
  </div>
</template>

<style scoped>
/* The list's own field, ruled off from what it filters — Dropdown's
   `#header` shape (ADR-0069, ADR-0095). */
.ds-dropdown-search {
  display: flex;
  align-items: center;
  gap: var(--ds-spacing-md);
  padding: var(--ds-spacing-md) var(--ds-spacing-lg);
  border-bottom: var(--ds-border-width-default) solid var(--ds-border-subtle);
  flex-shrink: 0;
}

.ds-dropdown-search__icon {
  color: var(--ds-text-subtle);
  flex-shrink: 0;
}

.ds-dropdown-search__input {
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  font: var(--ds-font-body-md);
  color: var(--ds-text-strong);
  cursor: text;
}

.ds-dropdown-search__input::placeholder {
  color: var(--ds-text-placeholder);
}
</style>
