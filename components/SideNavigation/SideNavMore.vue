<script setup lang="ts">
import { provide } from 'vue'
import { SIDE_NAV_MORE_KEY, type SideNavMoreScope } from './context'

/**
 * Internal: the scope of a `SideNavGroup`'s folded part. A `provide` reaches
 * everything under the component that calls it, so the group cannot tell its
 * `#more` rows from its visible ones by itself — this boundary does (ADR-0248).
 */
const props = defineProps<{ scope: SideNavMoreScope }>()
provide(SIDE_NAV_MORE_KEY, props.scope)
</script>

<template>
  <slot />
</template>
