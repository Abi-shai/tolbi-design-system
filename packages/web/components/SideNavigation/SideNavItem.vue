<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { Icon } from '../Icon'
import { Tooltip } from '../Tooltip'
import type { IconName } from '../Icon'
import { SIDE_NAVIGATION_KEY, SIDE_NAV_MORE_KEY } from './context'

/**
 * A row in `SideNavigation`.
 *
 * It renders a real control — `<a>` when given an `href`, `<button>` otherwise
 * (ADR-0014): a `<div>` that emits `click` is unreachable by keyboard, and this
 * is the product's primary navigation.
 *
 * It carries **no background of its own**. The selection is painted by the
 * group's sliding indicator (ADR-0024), so an opaque item would simply cover it.
 *
 * Selected and default share one weight on purpose. The pill's geometry is what
 * slides, so a weight that changed on selection would resize the pill mid-slide.
 * Colour promotes instead: `text-default` to `text-strong`.
 *
 * **Collapsed, the label does not disappear — it moves.** An icon-only rail with
 * no tooltip is a rail whose items have no name, in the accessibility tree as
 * well as on screen, so the `Tooltip` is part of the collapsed form rather than
 * a nicety, and `aria-label` carries the same string.
 *
 * The outer element exists for that tooltip. It anchors it, which makes it
 * `position: relative` — and it is therefore also what the group registers,
 * because a button inside a positioned wrapper reports `offsetTop: 0`.
 *
 * The same component is both levels of a two-level column (ADR-0046): an icon
 * in the rail, a row in the panel. It learns which from the list it registers
 * with, and so does `aria-current` — `true` for the rail's section, `page` for
 * the destination.
 *
 * **Stacked** (ADR-0246) — a rail that carries modules by name (`SideNavigation
 * railLayout="stacked"`): the glyph over its name, centred, in a 72px cell
 * (`spacing-md` around, `spacing-xs` between) — 72 × 64. The glyph box is 24:
 * a package icon at 20, a `ModuleIcon` from the default slot at 24 (its own
 * margins bring it to the icons' visible size), so every glyph in the rail
 * reads one size. The name is `label-md-strong` (14/20, 600 at rest as when
 * chosen, like the other forms), one line, cut. The pill covers the whole
 * cell. With **`labelVisible: false`** the cell keeps its width and shows the
 * glyph alone, the name in a tooltip — Paramètres, « Plus de modules »: a
 * width exception would break the rail's system.
 *
 * **`selectable: false`** makes a row that is not a destination — a control
 * inside the column (« Plus de modules ») that registers with no list and
 * carries no selection; `expanded` gives it `aria-expanded`.
 */
interface Props {
  /** Identifies this row to the group's `v-model`. */
  value?: string
  label?: string
  icon?: IconName
  /** Renders an `<a>` instead of a `<button>`. */
  href?: string
  disabled?: boolean
  /** In a stacked rail, `false` shows the glyph alone, the name in a tooltip (ADR-0246). */
  labelVisible?: boolean
  /** `false`: a control, not a destination — no registration, no selection (ADR-0246). */
  selectable?: boolean
  /** For a control that unfolds something: `aria-expanded`, and its glyph turns. */
  expanded?: boolean
  /** The id of what that control unfolds — `aria-controls`. */
  controls?: string
  /** Ids describing the control — `aria-describedby`. */
  describedby?: string
  /** A dot on the glyph: what it folds holds the current page (ADR-0248). */
  marked?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  value: undefined,
  label: undefined,
  icon: undefined,
  href: undefined,
  disabled: false,
  labelVisible: true,
  selectable: true,
  expanded: undefined,
  controls: undefined,
  describedby: undefined,
  marked: false,
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const group = inject(SIDE_NAVIGATION_KEY, null)
const more = inject(SIDE_NAV_MORE_KEY, null)
const el = ref<HTMLElement>()
const key = computed(() => props.value ?? props.label ?? '')

onMounted(() => {
  if (!props.selectable) return
  if (group && el.value) group.register(key.value, el.value, () => props.label)
  more?.add(key.value)
})
onBeforeUnmount(() => {
  if (!props.selectable) return
  group?.unregister(key.value, el.value)
  more?.remove(key.value)
})

const selected  = computed(() => props.selectable && (group?.isSelected(key.value) ?? false))
const rail      = computed(() => group?.collapsed.value ?? false)
const stacked   = computed(() => rail.value && group?.layout.value === 'stacked')
/* The name is off screen — in a tooltip and the control's name — on an icon
   rail, and in a stacked rail when the cell shows the glyph alone. */
const collapsed = computed(() => (stacked.value ? !props.labelVisible : rail.value))
const current   = computed(() => group?.current.value ?? 'page')

const isLink = computed(() => !!props.href && !props.disabled)
const tag = computed(() => (isLink.value ? 'a' : 'button'))

const hovered = ref(false)
const showTip = computed(() => collapsed.value && hovered.value && !!props.label)

function handleClick(event: MouseEvent) {
  if (props.disabled) { event.preventDefault(); return }
  if (props.selectable) group?.select(key.value)
  emit('click', event)
}
</script>

<template>
  <div
    ref="el"
    class="ds-side-nav-item"
    :class="{
      'ds-side-nav-item--collapsed': collapsed && !stacked,
      'ds-side-nav-item--stacked': stacked,
      'ds-side-nav-item--glyph-only': stacked && !labelVisible,
    }"
    @mouseenter="hovered = true"
    @mouseleave="hovered = false"
  >
    <component
      :is="tag"
      :type="isLink ? undefined : 'button'"
      :href="isLink ? href : undefined"
      :disabled="isLink ? undefined : disabled || undefined"
      :aria-disabled="isLink && disabled ? 'true' : undefined"
      :aria-current="selected ? current : undefined"
      :aria-label="collapsed ? label : undefined"
      :aria-expanded="expanded"
      :aria-controls="controls"
      :aria-describedby="describedby"
      :class="[
        'ds-side-nav-item__control',
        selected && 'ds-side-nav-item__control--selected',
        disabled && 'ds-side-nav-item__control--disabled',
      ]"
      @click="handleClick"
      @focus="hovered = true"
      @blur="hovered = false"
    >
      <!-- Stacked (ADR-0246): one 24px glyph box — the icon at 20, or the
           slotted ModuleIcon held at 24 — then the name under it. -->
      <span v-if="stacked" class="ds-side-nav-item__glyph" :class="{ 'ds-side-nav-item__glyph--turned': expanded }" aria-hidden="true">
        <Icon v-if="icon" :name="icon" :size="20" />
        <slot v-else />
        <span v-if="marked" class="ds-side-nav-item__mark" />
      </span>
      <Icon
        v-else-if="icon"
        :name="icon"
        :size="20"
        class="ds-side-nav-item__icon"
        aria-hidden="true"
      />
      <span v-if="stacked && labelVisible && label" class="ds-side-nav-item__stacked-label">{{ label }}</span>
      <!-- The label stays in the DOM and loses its column instead: a `v-if` has
           nothing to animate, and the collapse is where this row's motion is. -->
      <span v-if="label && !stacked" class="ds-side-nav-item__label-track">
        <span class="ds-side-nav-item__label">{{ label }}</span>
      </span>
      <slot v-if="!stacked" />
    </component>

    <Tooltip
      v-if="showTip"
      class="ds-side-nav-item__tip"
      :title="label!"
      arrow="left"
      role="presentation"
    />
  </div>
</template>

<style scoped>
.ds-side-nav-item {
  position: relative;
  z-index: var(--ds-z-raised);
  display: flex;
  width: 100%;
}


.ds-side-nav-item__control {
  display: flex;
  align-items: center;
  gap: var(--ds-spacing-lg);
  width: 100%;
  /* The expanded row's inset; `SideNavPanel` tightens it to 6/8 (ADR-0247). */
  padding: var(--side-nav-item-padding, var(--ds-control-padding-sm));
  box-sizing: border-box;
  border: none;
  border-radius: var(--ds-radius-control);
  /* The indicator paints the selection — an opaque row would cover it. */
  background-color: transparent;
  font: var(--ds-font-label-lg-strong);
  color: var(--ds-text-default);
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  outline: none;
  transition:
    background-color var(--ds-motion-duration-quick) var(--ds-motion-easing-default),
    color            var(--ds-motion-duration-quick) var(--ds-motion-easing-default),
    box-shadow       var(--ds-motion-duration-instant) var(--ds-motion-easing-default),
    padding          var(--ds-motion-duration-enter) var(--ds-motion-easing-in-out),
    gap              var(--ds-motion-duration-enter) var(--ds-motion-easing-in-out);
}

/* The row keeps filling the column and lets the column's own width carry it
   down — a row pinned to `--side-nav-rail-row` would have jumped to 36px while
   the column was still closing. It ends up square anyway: the rail's inner
   width *is* that row, which is how the token derives the rail in the first
   place. What changes here is what a transition can follow — the padding
   tightening to `spacing-md` and the gap closing, which is what walks the glyph
   to the middle. Height never moves: 6 + 24 + 6 in both forms — the label's
   line box still stands at zero width (ADR-0144: 16/24, was 8 + 20 + 8). */
.ds-side-nav-item--collapsed .ds-side-nav-item__control {
  justify-content: center;
  gap: 0;
  padding: var(--ds-spacing-sm) var(--ds-spacing-md);
}

.ds-side-nav-item__icon {
  flex: none;
  color: currentColor;
}

/*
  The label is the collapse's **second** movement, not the same one.
  `RevealTransition` found the rule (ADR-0032): the offset between the surface
  opening and the content arriving is the whole difference between "it opens"
  and "it appears". Rotated onto this axis — the column widens, then the labels
  land into it.

  The track is ADR-0025's `0fr -> 1fr` grid, because `width: auto` is not
  animatable and the grid collapses the column without the text reflowing on
  the way. The asymmetry is read off the *target* state, so each direction
  takes its own list: arriving, the fade waits a `quick` and lands just after
  the column settles; leaving, it goes at `exit` with no delay and the labels
  are gone before the rail closes on them. ADR-0021's rule, met from a third
  direction: the exit is faster than the entrance.
*/
.ds-side-nav-item__label-track {
  display: grid;
  grid-template-columns: 1fr;
  min-width: 1px;
  opacity: 1;
  transition:
    grid-template-columns var(--ds-motion-duration-enter) var(--ds-motion-easing-in-out),
    opacity var(--ds-motion-duration-moderate) var(--ds-motion-easing-out)
      var(--ds-motion-duration-quick);
}

.ds-side-nav-item--collapsed .ds-side-nav-item__label-track {
  grid-template-columns: 0fr;
  opacity: 0;
  transition:
    grid-template-columns var(--ds-motion-duration-enter) var(--ds-motion-easing-in-out),
    opacity var(--ds-motion-duration-exit) var(--ds-motion-easing-in);
}

.ds-side-nav-item__label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .ds-side-nav-item__control,
  .ds-side-nav-item__label-track {
    transition: none;
  }
}

/* ── Stacked (ADR-0246) ───────────────────────────────────────────── */
/* A 72px cell, `spacing-md` around, the glyph over its name `spacing-xs`
   apart: 72 × 64. The pill covers the whole cell. */
.ds-side-nav-item--stacked {
  width: var(--side-nav-stacked-cell, 4.5rem);
}

.ds-side-nav-item--stacked .ds-side-nav-item__control {
  flex-direction: column;
  justify-content: center;
  gap: var(--ds-spacing-xs);
  padding: var(--ds-spacing-md);
  text-align: center;
}

.ds-side-nav-item__glyph {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  transition: rotate var(--ds-motion-duration-process) var(--ds-motion-easing-in-out);
}

/* One glyph size in the whole rail: a slotted ModuleIcon is held to the box. */
.ds-side-nav-item__glyph > :deep(svg),
.ds-side-nav-item__glyph > :deep(*) {
  max-width: 24px;
  max-height: 24px;
}

/* What the control folds holds the current page (ADR-0248): a dot on the
   glyph's corner, in the brand — the current place is brand (ADR-0050), and
   the dot is where the pill went. Never drawn while unfolded, so it never
   turns with the glyph. */
.ds-side-nav-item__mark {
  position: absolute;
  top: 0;
  right: 0;
  width: 6px;
  height: 6px;
  border-radius: var(--ds-radius-pill);
  background-color: var(--ds-bg-brand-solid);
}

/* A control that unfolds turns its glyph with what it unfolds. */
.ds-side-nav-item__glyph--turned {
  rotate: 180deg;
}

.ds-side-nav-item__stacked-label {
  max-width: 100%;
  overflow: hidden;
  font: var(--ds-font-label-md-strong);
  white-space: nowrap;
  text-overflow: ellipsis;
}

@media (prefers-reduced-motion: reduce) {
  .ds-side-nav-item__glyph {
    transition: none;
  }
}

/* ── States ───────────────────────────────────────────────────────── */
/* On a rail the hover is one step lighter than the ground it stands on
   (`--side-nav-hover`, set by the rail and its tray, ADR-0246) — `bg-hover`,
   almost white, read as a second selection beside the white pill. */
.ds-side-nav-item__control:hover:not(.ds-side-nav-item__control--selected):not(.ds-side-nav-item__control--disabled) {
  background-color: var(--side-nav-hover, var(--ds-bg-hover));
  color: var(--ds-text-strong);
}

.ds-side-nav-item__control:focus-visible {
  box-shadow: var(--ds-focus-ring-gray-shadow-sm);
}

.ds-side-nav-item__control--selected {
  color: var(--ds-text-strong);
}

.ds-side-nav-item__control--disabled {
  color: var(--ds-text-disabled);
  cursor: not-allowed;
}

/* ── Collapsed tooltip ────────────────────────────────────────────── */
.ds-side-nav-item__tip {
  position: absolute;
  left: 100%;
  top: 50%;
  transform: translateY(-50%);
  margin-left: var(--ds-spacing-md);
  z-index: var(--ds-z-popover);
  pointer-events: none;
  white-space: nowrap;
}
</style>
