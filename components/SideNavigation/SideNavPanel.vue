<script setup lang="ts">
import SideNavList from './SideNavList.vue'

/**
 * The second level **apart from the rail** (ADR-0247) — the module's pages, or
 * the project's, in a column the product places where it wants.
 *
 * ADR-0046 put the panel inside `SideNavigation`, beside the rail in one box.
 * The app's shell needs it elsewhere: the rail runs the window's full height,
 * the bar runs from the rail to the right edge, and the panel opens **under the
 * bar**, against the rail, pushing the page — so opening it never moves the bar
 * a pixel (Gmail's arrangement). One box cannot hold a rail that passes beside
 * the bar and a panel that sits under it; two components can.
 *
 * What it is: `SideNavList` — the same list, the same pill, its own selection
 * (`v-model`) — on the shell's calmest ground (`bg-shell`), **240px** (`15rem`),
 * the rows in the expanded form at `spacing-sm` / `spacing-md` with their 20px
 * glyph. What it is not: **titled** (the module's mark is in the bar, once), or
 * **ruled** against the rail (the step between the two grounds is the edge).
 *
 * **Closed, it is gone** — no strip of glyphs, no preview on hover (tried in
 * the product and withdrawn). Opening and closing is the width travelling
 * 0 ↔ 240 on `enter` / `easing-in-out`, its contents anchored to the right edge
 * so they slide out from under the rail as a drawer (ADR-0046), then fade in a
 * `quick` later; closed, it is hidden and inert. **When** it opens is the
 * product's (a remembered preference, Paramètres, entering a project of several
 * pages): the panel only makes `open` controllable.
 */
interface Props {
  /** The selected page's value. */
  modelValue?: string
  /** The landmark's name — a second `<nav>` beside the rail's. */
  ariaLabel?: string
  /** What `aria-current` says on the selected row. */
  current?: 'page' | 'true'
}

withDefaults(defineProps<Props>(), {
  modelValue: undefined,
  ariaLabel: 'Pages',
  current: 'page',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

/** Open or closed — the product's rule, the toggle's press. */
const open = defineModel<boolean>('open', { default: true })

defineSlots<{
  /** `SideNavItem`s and `SideNavGroup`s — the pages. */
  default?: () => unknown
}>()
</script>

<template>
  <nav
    class="ds-side-nav-panel"
    :class="{ 'ds-side-nav-panel--closed': !open }"
    :aria-label="ariaLabel"
    :inert="!open || undefined"
  >
    <div class="ds-side-nav-panel__inner">
      <SideNavList
        :model-value="modelValue"
        :current="current"
        @update:model-value="emit('update:modelValue', $event)"
      >
        <slot />
      </SideNavList>
    </div>
  </nav>
</template>

<style scoped>
/* A size, not a ceiling (ADR-0046): a panel that hugged its labels would move
   the page on every module. The width travels; `visibility` lands at the end
   of the close, which also takes the rows out of the tab order. */
.ds-side-nav-panel {
  --side-nav-panel-width: 15rem;
  --side-nav-item-padding: var(--ds-spacing-sm) var(--ds-spacing-md);
  display: flex;
  flex-direction: column;
  flex: none;
  align-self: stretch;
  width: var(--side-nav-panel-width);
  min-height: 0;
  box-sizing: border-box;
  overflow: hidden;
  background-color: var(--ds-bg-shell);
  transition:
    width      var(--ds-motion-duration-enter) var(--ds-motion-easing-in-out),
    visibility 0s;
}

.ds-side-nav-panel--closed {
  width: 0;
  visibility: hidden;
  transition:
    width      var(--ds-motion-duration-enter) var(--ds-motion-easing-in-out),
    visibility 0s linear var(--ds-motion-duration-enter);
}

/* The contents keep the open width and hang on the right edge, so they travel
   with it — out from under the rail — instead of re-truncating on the way. The
   second movement (ADR-0037): in a `quick` later, out at `exit` at once. */
.ds-side-nav-panel__inner {
  flex: 1 1 auto;
  align-self: flex-end;
  width: var(--side-nav-panel-width);
  min-height: 0;
  /* `spacing-xl` at the sides (ADR-0262; was `spacing-md`): the rows' edge
     falls under the bar's mark. */
  padding: var(--ds-spacing-lg) var(--ds-spacing-xl);
  box-sizing: border-box;
  overflow-y: auto;
  opacity: 1;
  transition: opacity var(--ds-motion-duration-moderate) var(--ds-motion-easing-out)
    var(--ds-motion-duration-quick);
}

.ds-side-nav-panel--closed .ds-side-nav-panel__inner {
  opacity: 0;
  transition: opacity var(--ds-motion-duration-exit) var(--ds-motion-easing-in);
}

@media (prefers-reduced-motion: reduce) {
  .ds-side-nav-panel,
  .ds-side-nav-panel--closed,
  .ds-side-nav-panel__inner,
  .ds-side-nav-panel--closed .ds-side-nav-panel__inner {
    transition: none;
  }
}
</style>
