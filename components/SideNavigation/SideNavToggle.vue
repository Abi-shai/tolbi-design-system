<script setup lang="ts">
import { computed } from 'vue'
import { IconButton, type IconButtonSize } from '../IconButton'

/**
 * The panel's toggle, detached (ADR-0262) — for a shell that places it out of
 * the rail (above the panel's column, in the bar), with `SideNavigation
 * toggle="shell"` keeping the rail's form. The rail's own control, as a piece:
 * `panel-left-close` / `panel-left-open`, `aria-expanded` and `aria-controls`
 * on the panel, `v-model:open` shared with `SideNavPanel`. **`panelId`'s
 * presence decides** (ADR-0247): absent, there is no panel here and the control
 * stays where it is, disabled — a control that comes and goes moves what is
 * under the pointer. Square `ghost` `md` by default, the shell's form.
 */
const props = withDefaults(defineProps<{
  /** The `SideNavPanel` it opens. Absent: disabled, not hidden. */
  panelId?: string
  collapseLabel?: string
  expandLabel?: string
  size?: IconButtonSize
}>(), {
  panelId: undefined,
  collapseLabel: 'Réduire la navigation',
  expandLabel: 'Déployer la navigation',
  size: 'md',
})

const open = defineModel<boolean>('open', { default: true })
const enabled = computed(() => !!props.panelId)
const shown = computed(() => enabled.value && open.value)
</script>

<template>
  <IconButton
    class="ds-side-nav-toggle"
    variant="ghost"
    shape="square"
    :size="size"
    :icon="shown ? 'panel-left-close' : 'panel-left-open'"
    :ariaLabel="shown ? collapseLabel : expandLabel"
    :aria-expanded="enabled ? shown : undefined"
    :aria-controls="panelId"
    :disabled="!enabled"
    @click="open = !shown"
  />
</template>

<style scoped>
/* Open, it says so to a reader, but no menu stands open from it: the glyph
   says the state, so the ghost's open veil stays off at rest (ADR-0227). */
.ds-side-nav-toggle[aria-expanded='true']:not(:hover, :active) {
  background: transparent;
}
</style>
