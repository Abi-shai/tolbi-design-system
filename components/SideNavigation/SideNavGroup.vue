<script setup lang="ts">
import {
  Fragment, cloneVNode, computed, inject, nextTick, onBeforeUnmount, onMounted, ref, useId, useSlots, watch,
  type VNode,
} from 'vue'
import { SIDE_NAVIGATION_KEY, type SideNavMoreScope } from './context'
import SideNavItem from './SideNavItem.vue'
import SideNavMore from './SideNavMore.vue'
import { readDuration } from '../../composables/cssTime'

/**
 * A titled run of `SideNavItem`s — "Suivi", "Données", "Compte".
 *
 * Every panel in the survey groups its pages under a small title (Sentry,
 * Supabase, Intercom, Featurebase), and the second level is where a list grows
 * long enough to need it (ADR-0046). It works in the single column too.
 *
 * It carries **no selection and no position**. The items inside still register
 * with the list above the group, so one pill runs across every group of a
 * level; and the group stays unpositioned so each row's `offsetTop` is still
 * measured from that list — a positioned group would restart the offsets at
 * its own top and park the pill on the wrong row.
 *
 * The title is `label-md` in `text-subtle`: 6.98:1 on `bg-neutral` light and
 * 4.50:1 dark. `text-subtlest` looked like the obvious quieter pick and is
 * 3.13:1 in dark — a 12px title that fails AA in one mode.
 *
 * In the rail the title has nowhere to go, so it leaves the screen and stays in
 * the accessibility tree: the group still has a name, only the space it would
 * take is gone.
 *
 * **`variant="tray"`** (ADR-0246) — the modules in the app's rail, a group
 * set on a **ground**, not inside a line: of 11 systems and 14 products none
 * borders a group in a rail; Discord and Ant Design set it on a ground. The
 * ground is `bg-shell-tray`, one step more marked than the rail, no line,
 * `radius-surface`, `spacing-xxs` in, `spacing-xl` from what precedes it. Its
 * title stays a name for a reader only. A hover inside takes the rail's own
 * grey (`--side-nav-hover`), and the pill still slides into it: the tray is a
 * background, never a positioned box.
 *
 * **It folds** (ADR-0246, « Plus de modules »): `#more` holds the items past
 * the first ones, and **starts unfolded** — every module seen on arrival.
 * **Places are fixed** (ADR-0248): the order is the product's,
 * and a row of `#more` stays in `#more` when it is selected — a module that
 * climbed into the visible part replaced a name under a pill that did not move,
 * and read as one module overwriting another. A chevron, last in the tray,
 * unfolds them below (`v-model:expanded`): the height opens `0fr → 1fr` over
 * `process` on `easing-in-out` and the chevron turns with it. When room runs
 * short **only the unfolded part scrolls**, its bar hidden — a scroller round
 * the whole list would clip its sides, and the tooltips with them. Folded, the
 * part is inert.
 *
 * **A selection in `#more` unfolds the group** (ADR-0248), so the pill has
 * somewhere to land — on each new selection there, never again for the same
 * one: folded by hand while it is inside, the group stays folded.
 *
 * **Folded, the current row stays in sight** (ADR-0250): it is drawn a second
 * time after the visible rows, just above the chevron, taking no row's place,
 * and the pill sits on it; unfolded, the copy goes and the row is back at its
 * place in the order. Unfolding **scrolls the part to the selection**, its
 * edges fade while there is more beyond them, and the pill follows the fold
 * frame by frame — a list whose size does not change gave it nothing to
 * re-measure on.
 */
interface Props {
  label: string
  /**
   * `label` — a title over its rows; `tray` — a ground in the rail, the title for
   * a reader only (ADR-0246); `bordered` — the tray's geometry with no ground,
   * a `border-default` contour, the hover `bg-shell-rail` (ADR-0262): the tray
   * on a rail whose ground is the tray's own grey.
   */
  variant?: 'label' | 'tray' | 'bordered'
  /** The chevron's name while folded. */
  moreLabel?: string
  /** The chevron's name while unfolded. */
  lessLabel?: string
  /** @deprecated ADR-0250: folded, the current row is shown, so nothing describes the chevron. Ignored. */
  currentHint?: string
}

withDefaults(defineProps<Props>(), {
  variant: 'label',
  moreLabel: 'Plus de modules',
  lessLabel: 'Moins de modules',
  currentHint: 'Contient la page courante',
})

/**
 * Unfolded by default (ADR-0248): arriving in the product, the user sees every
 * module without having to open anything to learn it exists.
 */
const expanded = defineModel<boolean>('expanded', { default: true })

defineSlots<{
  /** The rows always shown. */
  default?: () => unknown
  /** The rows the chevron unfolds (ADR-0246). Their presence adds the chevron. */
  more?: () => unknown
}>()

const slots = useSlots()
const group = inject(SIDE_NAVIGATION_KEY, null)
const rail = computed(() => group?.collapsed.value ?? false)
const id = useId()
const moreId = `${id}-more`
const rootEl = ref<HTMLElement>()
const scroller = ref<HTMLElement>()

/** The selectable values of `#more`, registered by the rows themselves. */
const moreValues = ref<string[]>([])
const scope: SideNavMoreScope = {
  add(value) { if (!moreValues.value.includes(value)) moreValues.value.push(value) },
  remove(value) { moreValues.value = moreValues.value.filter((v) => v !== value) },
}

/** The selected value when it sits in `#more`. */
const selectedInMore = computed(() => moreValues.value.find((v) => group?.isSelected(v)))

// A new selection there unfolds the group; the same one never refolds or
// reopens it, so a hand that folded it is obeyed.
watch(selectedInMore, (value) => {
  if (value !== undefined && !expanded.value) expanded.value = true
})

/**
 * True once a fold has **finished** — the copy waits for it. Drawn at once, it
 * appeared below the part still closing and rose with the chevron while the
 * pill jumped 42px down to it and back up: a reversal. Waiting, the pill
 * leaves with the row it is on (clipped by the closing part, like the row),
 * then the copy and the pill stand above the chevron together.
 */
const folded = ref(!expanded.value)

/** Folded with the selection inside: the current row is drawn above the chevron. */
const foldedCurrent = computed(() => (folded.value ? selectedInMore.value : undefined))

/** Places the pill on the copy once it is laid out, without a trip. */
async function settleOnCopy() {
  await nextTick()
  requestAnimationFrame(() => group?.measure?.(true))
}

function flatten(nodes: VNode[] | undefined): VNode[] {
  return (nodes ?? []).flatMap((n) => (n.type === Fragment ? flatten(n.children as VNode[]) : [n]))
}

/**
 * The selected row of `#more`, rendered again. It registers its value with the
 * list after the original, so the pill measures it while it is there and hands
 * back to the original when it goes (`SideNavList`'s stack). Outside
 * `SideNavMore`, it joins no fold scope.
 */
function FoldedCurrent(props: { value: string }) {
  const node = flatten(slots.more?.() as VNode[]).find((n) => {
    const p = n.props as { value?: string, label?: string } | null
    return (p?.value ?? p?.label) === props.value
  })
  return node ? cloneVNode(node, { key: `folded-${props.value}`, class: 'ds-side-nav-group__folded-current' }) : null
}

/* ── The scroller: the selection in sight, its edges faded ── */
const atStart = ref(true)
const atEnd = ref(true)

function readEdges() {
  const s = scroller.value
  if (!s) return
  atStart.value = s.scrollTop <= 1
  atEnd.value = s.scrollTop + s.clientHeight >= s.scrollHeight - 1
}

/** Scrolls the unfolded part, and only it, until the selected row is whole and clear of the fades. */
function revealSelection() {
  const s = scroller.value
  const row = s?.querySelector('[aria-current]')?.closest('.ds-side-nav-item') as HTMLElement | null
  if (!s || !row) return
  const r = row.getBoundingClientRect()
  const b = s.getBoundingClientRect()
  // Clear of the edge's fade where the scroll allows it: a row under the fade
  // would be in sight and half washed out.
  const fade = 24
  if (r.top < b.top + fade) s.scrollTop -= b.top + fade - r.top
  else if (r.bottom > b.bottom - fade) s.scrollTop += r.bottom - (b.bottom - fade)
  readEdges()
  group?.measure?.(true)
}

/* ── The fold: the pill follows it frame by frame ── */
let frame = 0
function follow() {
  cancelAnimationFrame(frame)
  const until = performance.now() + (rootEl.value ? readDuration(rootEl.value, '--ds-motion-duration-process') : 0)
  const tick = () => {
    group?.measure?.(true)
    readEdges()
    if (performance.now() < until) frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}

function onFoldEnd(e: TransitionEvent) {
  if (e.target !== e.currentTarget || e.propertyName !== 'grid-template-rows') return
  cancelAnimationFrame(frame)
  readEdges()
  if (expanded.value) revealSelection()
  else { folded.value = true; settleOnCopy() }
}

watch(expanded, (open) => {
  // Unfolding takes the copy away at once: the row is coming back into sight.
  if (open) folded.value = false
  follow()
  // No transition to wait for (reduced motion): folded is folded now.
  if (!open && rootEl.value && readDuration(rootEl.value, '--ds-motion-duration-process') < 20) {
    folded.value = true
    settleOnCopy()
  }
})
// A new selection in an unfolded part: brought into sight once laid out.
watch(selectedInMore, async (value) => {
  if (value === undefined || !expanded.value) return
  await nextTick()
  revealSelection()
})

let ro: ResizeObserver | undefined
onMounted(async () => {
  await nextTick()
  if (expanded.value) revealSelection()
  readEdges()
  if (scroller.value) {
    ro = new ResizeObserver(readEdges)
    ro.observe(scroller.value)
  }
})
onBeforeUnmount(() => { cancelAnimationFrame(frame); ro?.disconnect() })
</script>

<template>
  <div
    ref="rootEl"
    class="ds-side-nav-group"
    :class="{ 'ds-side-nav-group--rail': rail, 'ds-side-nav-group--tray': variant !== 'label', 'ds-side-nav-group--bordered': variant === 'bordered' }"
    role="group"
    :aria-labelledby="id"
  >
    <span :id="id" class="ds-side-nav-group__label">{{ label }}</span>
    <slot />
    <template v-if="slots.more">
      <div
        :id="moreId"
        class="ds-side-nav-group__more"
        :class="{ 'ds-side-nav-group__more--open': expanded }"
        :inert="!expanded || undefined"
        @transitionend="onFoldEnd"
      >
        <div
          ref="scroller"
          class="ds-side-nav-group__more-inner"
          :class="{
            'ds-side-nav-group__more-inner--fade-start': !atStart,
            'ds-side-nav-group__more-inner--fade-end': !atEnd,
          }"
          @scroll.passive="readEdges"
        >
          <div class="ds-side-nav-group__more-content">
            <SideNavMore :scope="scope"><slot name="more" /></SideNavMore>
          </div>
        </div>
      </div>
      <FoldedCurrent v-if="foldedCurrent" :value="foldedCurrent" />
      <SideNavItem
        icon="chevron-down"
        :label="expanded ? lessLabel : moreLabel"
        :label-visible="false"
        :selectable="false"
        :expanded="expanded"
        :controls="moreId"
        class="ds-side-nav-group__toggle"
        @click="expanded = !expanded"
      />
    </template>
  </div>
</template>

<style scoped>
/* A group break is `spacing-3xl`, the gap the column already puts between its
   head and its list: a panel has two distances, 8 inside a block and 24
   between blocks. It was 16 — twice the row rhythm, a third distance — until
   Figma redrew the set's two-level variant (2012:4183).

   Written as the token less the list's own 8px gap, because the gap is already
   there: the break is the value Figma binds, not two tokens that happen to sum
   to it. Both sides of a group take it, so an untitled row after a group does
   not read as the group's last row; two groups in a row share one break. The
   title still binds to its rows at 8. */
.ds-side-nav-group {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--ds-spacing-md);
  margin-top: calc(var(--ds-spacing-3xl) - var(--ds-spacing-md));
  margin-bottom: calc(var(--ds-spacing-3xl) - var(--ds-spacing-md));
}

.ds-side-nav-group:first-child,
.ds-side-nav-group + .ds-side-nav-group {
  margin-top: 0;
}

.ds-side-nav-group:last-child {
  margin-bottom: 0;
}

/* `spacing-lg` in, the row's own padding, so the title sits on the same line
   as the glyphs below it and the panel's title above it. */
.ds-side-nav-group__label {
  padding-left: var(--ds-spacing-lg);
  font: var(--ds-font-label-md);
  color: var(--ds-text-subtle);
}

/* Visually hidden, still announced — never display:none. */
.ds-side-nav-group--rail .ds-side-nav-group__label,
.ds-side-nav-group--tray .ds-side-nav-group__label {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

/* The tray (ADR-0246): a ground one step more marked than the rail, no line,
   `spacing-xxs` in, `spacing-xl` from what precedes it (less the list's gap,
   which is already there). It hugs its 72px cells and may shrink, so a fold
   that opens past the room scrolls inside it. Never positioned: the pill is
   measured from the list above. */
.ds-side-nav-group--tray {
  --side-nav-hover: var(--ds-bg-shell-rail);
  flex: 0 1 auto;
  align-items: center;
  min-height: 0;
  margin-top: calc(var(--ds-spacing-xl) - var(--ds-spacing-md));
  padding: var(--ds-spacing-xxs);
  border-radius: var(--ds-radius-surface);
  background-color: var(--ds-bg-shell-tray);
}

/* Bordered (ADR-0262): the tray's geometry, no ground — the rail's ground is
   the tray's grey now — and a contour drawn inside, so the rail keeps its
   width (a border would add 2px to a rail written as cell + insets). */
.ds-side-nav-group--bordered {
  --side-nav-hover: var(--ds-bg-shell-rail);
  background-color: transparent;
  box-shadow: inset 0 0 0 var(--ds-border-width-default) var(--ds-border-default);
}

/* The unfolded part: `0fr → 1fr` over `process`, `easing-in-out`; only it
   scrolls when room runs short, its bar hidden. Folded, it is hidden once
   closed. */
.ds-side-nav-group__more {
  display: grid;
  flex: 0 1 auto;
  grid-template-rows: 0fr;
  min-height: 0;
  visibility: hidden;
  /* The list's gap above the chevron is cancelled here and given back inside
     the part (the content's padding), so it folds with it — a margin that
     travelled beside the grid swelled the box 4px before it closed (ADR-0248). */
  margin-bottom: calc(-1 * var(--ds-spacing-md));
  transition:
    grid-template-rows var(--ds-motion-duration-process) var(--ds-motion-easing-in-out),
    visibility 0s linear var(--ds-motion-duration-process);
}

.ds-side-nav-group__more--open {
  grid-template-rows: 1fr;
  visibility: visible;
  transition:
    grid-template-rows var(--ds-motion-duration-process) var(--ds-motion-easing-in-out),
    visibility 0s;
}

.ds-side-nav-group__more-inner {
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  scrollbar-width: none;
}

/* Its edges fade while there is more beyond them (ADR-0250) — the content, by
   a mask, as `Scrollbar mask` does on glass, at its 24px; without them Data
   left by the top edge with no sign. `Scrollbar` itself is not used: its thumb
   would stand in a 76px tray whose bar ADR-0246 hid. */
.ds-side-nav-group__more-inner--fade-start,
.ds-side-nav-group__more-inner--fade-end {
  /* token-lint-disable-next-line no-colour-literal — a mask's alpha, not a colour */
  mask-image: linear-gradient(to bottom, transparent 0, black var(--mask-start, 0px), black calc(100% - var(--mask-end, 0px)), transparent 100%);
}

.ds-side-nav-group__more-inner--fade-start { --mask-start: 24px; }
.ds-side-nav-group__more-inner--fade-end { --mask-end: 24px; }

.ds-side-nav-group__more-inner::-webkit-scrollbar {
  display: none;
}

/* The padding is on the scroller's child, so the scroller itself can close to
   0 — a padded grid item cannot shrink below its padding. */
.ds-side-nav-group__more-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ds-spacing-md);
  padding-bottom: var(--ds-spacing-md);
}

@media (prefers-reduced-motion: reduce) {
  .ds-side-nav-group__more,
  .ds-side-nav-group__more--open {
    transition: none;
  }
}
</style>
