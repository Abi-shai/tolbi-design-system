<script lang="ts">
/**
 * Exported, though the list is internal, because `SideNavigation` holds a
 * template ref to it: a ref's type ends up in the parent's published
 * declaration, and a props interface nobody can name broke its emit.
 */
export interface SideNavListProps {
  /** The selected item's value. */
  modelValue?: string
  /** Icon-only rows. */
  collapsed?: boolean
  /** What `aria-current` says on the selected row. */
  current?: 'page' | 'true'
  /**
   * Lets the pill travel. Withheld while the column itself is in flight: the
   * composable's `ResizeObserver` re-measures every frame of a width
   * transition, and a pill that also ran its own transition would restart
   * toward a fresh target each frame and trail the edge by a whole duration
   * (ADR-0037).
   */
  animate?: boolean
  /** How the rail's items are drawn (ADR-0246). */
  layout?: 'icon' | 'stacked'
}
</script>

<script setup lang="ts">
import { computed, nextTick, provide, reactive, ref, toRef, watch } from 'vue'
import { useSlidingIndicator } from '../../composables/useSlidingIndicator'
import { SIDE_NAVIGATION_KEY, type SideNavigationContext } from './context'

/**
 * One list of `SideNavItem`s, one selection, one sliding pill. Internal — it
 * is how `SideNavigation` builds each of its levels, not a component a shell
 * reaches for.
 *
 * It exists because a column with two levels has **two selections**, and a
 * selection is scoped by `provide`: an item registers with the nearest list
 * above it. The rail's items and the panel's items sit inside the same
 * `SideNavigation`, so one `provide` in that component would have put the
 * pages and the sections in a single list — one pill for both, and a page
 * could deselect its own section. A component boundary per level is the only
 * way to scope two contexts inside one parent (ADR-0046).
 *
 * The rail used to keep this machinery inline. It moved here rather than being
 * written a second time for the panel, because two copies of the pill are two
 * owners of it (ADR-0036): the day one of them changed its elevation, the two
 * levels would have disagreed on what "selected" looks like.
 *
 * The pill is Tabs' idiom and the reasoning is ADR-0033's: a surface that rises
 * off a recessed ground, which is why it only reads on the ground the column
 * paints.
 */

const props = withDefaults(defineProps<SideNavListProps>(), {
  modelValue: undefined,
  collapsed: false,
  current: 'page',
  animate: true,
  layout: 'icon',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const values = ref<string[]>([])
const concealedBy = reactive<Record<string, string[]>>({})
const concealed = computed(() => {
  const v = values.value[activeIndex.value]
  return v !== undefined && Object.values(concealedBy).some((list) => list.includes(v))
})
const labels = ref<(() => string | undefined)[]>([])
const activeIndex = computed(() => values.value.indexOf(props.modelValue ?? ''))

const { containerRef, itemRefs, style, ready, measure, reducedMotion } = useSlidingIndicator(activeIndex)

const context: SideNavigationContext = {
  register(value, el, label) {
    const existing = values.value.indexOf(value)
    const i = existing === -1 ? values.value.length : existing
    if (existing === -1) values.value.push(value)
    itemRefs.value[i] = el
    labels.value[i] = label ?? (() => undefined)
    return i
  },
  unregister(value) {
    const i = values.value.indexOf(value)
    if (i === -1) return
    values.value.splice(i, 1)
    itemRefs.value.splice(i, 1)
    labels.value.splice(i, 1)
  },
  select(value) { emit('update:modelValue', value) },
  isSelected: (value) => value === props.modelValue,
  collapsed: toRef(props, 'collapsed'),
  current: toRef(props, 'current'),
  layout: toRef(props, 'layout'),
  // Written, never read, here: a group calls this from an effect, and a read
  // would make that effect depend on what it writes.
  conceal(owner, list) { concealedBy[owner] = list },
}
provide(SIDE_NAVIGATION_KEY, context)

watch(values, async () => { await nextTick(); measure() }, { deep: true })

/** The selected item's label — what titles the panel beside the rail. */
const activeLabel = computed(() => labels.value[activeIndex.value]?.())

defineExpose({ measure, reducedMotion, activeLabel })
</script>

<template>
  <div ref="containerRef" class="ds-side-nav-list" :class="{ 'ds-side-nav-list--stacked': collapsed && layout === 'stacked' }">
    <!-- Sliding selection — behind the items, like Tabs' indicator -->
    <div
      v-if="activeIndex !== -1"
      class="ds-side-nav-list__indicator"
      :class="{
        'ds-side-nav-list__indicator--animated': ready && animate,
        'ds-side-nav-list__indicator--concealed': concealed,
      }"
      :style="style"
      aria-hidden="true"
    />

    <div class="ds-side-nav-list__items">
      <slot />
      <!-- The rail's foot (ADR-0246): Paramètres, in the same list so the pill
           can travel there — pushed down by the room left. -->
      <div v-if="$slots.footer" class="ds-side-nav-list__footer">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>

<style scoped>
/* The containing block for the pill, and the `offsetParent` of every row it
   measures — which is why a group inside it must never be positioned. */
.ds-side-nav-list {
  position: relative;
}

/* `spacing-md` between rows, the column's one rhythm. What keeps five
   destinations from reading as a single block is that each one is a surface. */
.ds-side-nav-list__items {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--ds-spacing-md);
}

.ds-side-nav-list__footer {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--ds-spacing-md);
  margin-top: auto;
}

/* A stacked rail (ADR-0246) takes the column's height, so its foot reaches the
   bottom and a group that unfolds can scroll inside what is left. The cells
   are centred: 72 wide in a rail a tray's padding wider. */
.ds-side-nav-list--stacked {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
}

.ds-side-nav-list--stacked > .ds-side-nav-list__items {
  flex: 1 1 auto;
  min-height: 0;
  align-items: center;
}

.ds-side-nav-list--stacked .ds-side-nav-list__footer {
  align-items: center;
}

.ds-side-nav-list__indicator {
  position: absolute;
  left: 0;
  top: 0;
  border-radius: var(--ds-radius-control);
  background-color: var(--ds-bg-default);
  box-shadow: var(--ds-elevation-surface);
  pointer-events: none;
  z-index: 0;
  /* No transform transition until after the first paint, or it flies in from 0.
     Opacity has nothing to fly from. */
  transition: opacity var(--ds-motion-duration-process) var(--ds-motion-easing-in-out);
}

/* The selected row is folded out of sight (ADR-0248): the pill goes with
   the part that closes, over the fold's own duration and curve. */
.ds-side-nav-list__indicator--concealed {
  opacity: 0;
}

/* A column animates `height`, where a row animates `width` — the composable
   carries both axes and leaves the choice here. */
.ds-side-nav-list__indicator--animated {
  transition:
    transform var(--ds-motion-duration-enter) var(--ds-motion-easing-in-out),
    height    var(--ds-motion-duration-enter) var(--ds-motion-easing-in-out),
    opacity   var(--ds-motion-duration-process) var(--ds-motion-easing-in-out);
}
</style>
