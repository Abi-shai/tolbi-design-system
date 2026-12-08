<script setup lang="ts">
import {
  Comment, Fragment, Text, computed, nextTick, onBeforeUnmount, ref, useId, useSlots, watch,
  type VNode,
} from 'vue'
import { IconButton } from '../IconButton'
import { Skeleton } from '../Skeleton'
import SideNavList from './SideNavList.vue'
import { readDuration } from '../../composables/cssTime'

/**
 * The product's left-hand navigation column.
 *
 * Decisions it carries, all of which its items would get wrong on their own:
 *
 * **It owns the selection** (ADR-0024). Items register in order and the group
 * holds `v-model`, so exactly one is selected and the group knows *where* — the
 * precondition for a selection that moves rather than cross-fades.
 *
 * **It owns the ground** (ADR-0006). The selected item is `bg-default` on a
 * recessed column, which is the Tabs idiom: the pill rises off its ground
 * rather than tinting. That only reads if the ground is actually there, so the
 * column paints it — an item shipped without it would be white on white.
 *
 * The ground is `bg-neutral`, one step deeper than Tabs' `bg-neutral-subtle`,
 * and not by taste: `bg-hover` and `bg-neutral-subtle` alias the same primitive
 * (gray-light/50), so on Tabs' value the hover state would be invisible.
 *
 * **It owns `collapsed` and the control that flips it.** ADR-0034 first said the
 * toggle belonged to the shell, on the evidence of three products that each
 * placed it differently. Ten more said otherwise: four put an icon button at the
 * top of the column on the trailing edge (Suno, Sentry, Charma, Clay), two at
 * the bottom, one in the top bar. Four out of ten agreeing is a convention, not
 * a free choice, so the component ships it and `toggle` turns it off for a shell
 * that places its own.
 *
 * The rail's width is the row (36px) plus `spacing-xl` each side — 68px — so the
 * pill's height never changes: collapsing moves and narrows it, it does not
 * resize it vertically. The column's edge padding is the same in both forms
 * (12/16): what a collapse narrows is the panel, not the margin its contents
 * are hung on.
 *
 * **A second level is a panel beside the rail** (ADR-0046). Fill `#panel` and
 * the column becomes two: the rail — the collapsed form, always, because a
 * section list that also carries a page list never needs its labels back — and
 * a panel titled with the selected section, holding its pages under their own
 * `v-model:page`. `collapsed` then closes the panel and nothing else; the rail
 * is what is left, which is exactly the rail the single column collapses to.
 * The toggle moves with the panel's edge, into its title row.
 */
interface Props {
  /** The selected item's value — the section, once there is a panel. */
  modelValue?: string
  /** The panel's selected page. Only read when `#panel` is filled. */
  page?: string
  /**
   * The panel's title when its pages belong to something the rail does not
   * carry — a project, a form. Without it (or empty), the panel is titled with
   * the selected section, read off the rail. `#panel-title` replaces the text
   * and falls back to this.
   */
  panelTitle?: string
  /**
   * The object the title names is still loading: the row shows a placeholder
   * instead of a word that would change.
   */
  panelTitleLoading?: boolean
  /**
   * Icon-only rail. Items move their label into a tooltip. With a panel, the
   * rail is already icon-only and this closes the panel instead.
   */
  collapsed?: boolean
  /**
   * Renders the collapse control. Off for a shell that places its own.
   * `'rail'` (ADR-0247): the column is a rail, always, and the control sits
   * fixed at its head — `IconButton lg`, `panel-left-close` / `panel-left-open`
   * — commanding a panel placed apart (`SideNavPanel`) through `v-model:open`.
   * `'shell'` (ADR-0262): the same rail, its control placed by the shell
   * (`SideNavToggle`, wherever it stands) — nothing is drawn at the head.
   */
  toggle?: boolean | 'rail' | 'shell'
  /**
   * With `toggle="rail"`: the id of the `SideNavPanel` the control opens. Its
   * presence decides — absent, there is no panel here (Accueil) and the control
   * stays in place, disabled.
   */
  panelId?: string
  collapseLabel?: string
  expandLabel?: string
  ariaLabel?: string
  /**
   * How the rail draws its items (ADR-0246): `icon` (the glyph, the name in a
   * tooltip) or `stacked` (the glyph over its name, 72px cells, on
   * `bg-shell-rail`) — a rail that carries modules by name.
   */
  railLayout?: 'icon' | 'stacked'
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: undefined,
  page: undefined,
  panelTitle: undefined,
  panelTitleLoading: false,
  collapsed: false,
  toggle: true,
  collapseLabel: 'Réduire la navigation',
  expandLabel: 'Déployer la navigation',
  ariaLabel: undefined,
  railLayout: 'icon',
  panelId: undefined,
})

/** With `toggle="rail"`: the separated panel is open (ADR-0247). */
const open = defineModel<boolean>('open', { default: true })

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:page': [value: string]
  'update:collapsed': [value: boolean]
}>()

const slots = useSlots()

const navRef = ref<HTMLElement>()

/**
 * What the rail's list exposes. Written out rather than taken as
 * `InstanceType<typeof SideNavList>`, which would put the internal list's props
 * into this component's published declaration — a type the package does not
 * export and a consumer could not name.
 */
interface ListHandle {
  measure: () => void
  reducedMotion: boolean
  activeLabel: string | undefined
}

/** The rail's list: its selection, its pill, and the label that titles the panel. */
const railList = ref<ListHandle>()

/** The row that restacks. Its two children are what the collapse has to carry. */
const headerEl = ref<HTMLElement>()

/**
 * Two levels as soon as `#panel` is *declared* — not as soon as it has
 * content. A section with no pages renders nothing into the slot, and the
 * column must stay a rail through it: if the slot's emptiness switched the
 * column back to one level, walking from Parcelles to Accueil would give every
 * rail item its label back and double the column's width for one page.
 */
const tiered = computed(() => !!slots.panel)

/** True when the slot renders something other than comments and whitespace. */
function hasContent(nodes: VNode[] | undefined): boolean {
  return !!nodes?.some((n) => {
    if (n.type === Comment) return false
    if (n.type === Fragment) return hasContent(n.children as VNode[])
    if (n.type === Text) return String(n.children).trim().length > 0
    return true
  })
}

/**
 * The selected section has pages. Evaluated while rendering, so the slot's own
 * reads — the section the consumer switches on — are tracked by this computed
 * and it re-runs when they change.
 */
const hasPanel = computed(() => !!slots.panel && hasContent(slots.panel({})))

/**
 * The rail's form: icon-only when the column is collapsed, and always once
 * there is a panel. What the header slot is told, what the items are told, and
 * what puts the rule under the header.
 */
/* The rail's form (ADR-0247) — whether the rail draws its control or the shell
   places it (`'shell'`, ADR-0262). */
const railToggle = computed(() => props.toggle === 'rail' || props.toggle === 'shell')
const drawsRailToggle = computed(() => props.toggle === 'rail')
const rail = computed(() => props.collapsed || railToggle.value)
const railForm = computed(() => rail.value || tiered.value)

const panelOpen = computed(() => hasPanel.value && (railToggle.value ? open.value : !props.collapsed))

/**
 * The rail's toggle has something to open: a separated panel named by
 * `panelId`, or this column's own `#panel` with pages in it. Without either it
 * stays where it is, disabled — **a control that comes and goes moves the rail
 * under the pointer** (ADR-0247).
 */
const railToggleEnabled = computed(() => !!props.panelId || hasPanel.value)
const railToggleOpen = computed(() => railToggleEnabled.value && (props.panelId ? open.value : panelOpen.value))

/**
 * **The toggle is the panel's control, so no panel means no toggle.** A section
 * without pages has nothing to show or hide; a control that stayed would flip a
 * state nothing on screen reflects.
 */
const showToggle = computed(() => drawsRailToggle.value || (props.toggle === true && (!tiered.value || hasPanel.value)))
const hasHeader = computed(() => !!slots.header || showToggle.value)

/**
 * By default the panel is titled with the selected section's label, **read off
 * the rail** rather than passed in: a title that repeats the section as a second
 * prop is a title that can disagree with the pill beside it (ADR-0042's rule —
 * the current item is derived, never declared twice).
 *
 * `panelTitle` is for the other case, and only that one: pages that belong to
 * an **object the rail does not carry** — the project whose pages these are.
 * That name cannot contradict the rail, because the rail never held it, and the
 * panel is the one place in the column that can say it (ADR-0046, amended).
 */
const railTitle = computed(() => railList.value?.activeLabel ?? '')
const title = computed(() => props.panelTitle || railTitle.value)
const titleId = `${useId()}-panel`

/**
 * True while the **column itself** is travelling, and the reason the indicator
 * stops animating for the duration.
 *
 * The composable's `ResizeObserver` re-measures on every frame of the column's
 * width transition. An indicator that also ran its own transition would restart
 * toward a fresh target each of those frames and trail the column's edge by a
 * whole duration — the pill arriving after the rail had finished closing.
 *
 * Dropped, it takes each measured frame straight: **the column owns the easing
 * and the indicator inherits it through the measurement.** One curve, by
 * construction rather than by two lists agreeing.
 */
const travelling = ref(false)
let travelTimer: ReturnType<typeof setTimeout> | undefined

/**
 * The column's travel time, read off the cascade rather than repeated here — a
 * duration written twice is a duration that will disagree once. ADR-0019: the
 * custom property is the source, and the JS export is for what a property
 * cannot serve, which this is not.
 */
function travelMs() {
  const el = navRef.value
  return el ? readDuration(el, '--ds-motion-duration-enter') : 0
}

/** The curve, off the cascade for the same reason as the length above. */
function travelEasing() {
  const el = navRef.value
  return el
    ? getComputedStyle(el).getPropertyValue('--ds-motion-easing-in-out').trim()
    : ''
}

/**
 * The header restacks — a row becomes a column — and `flex-direction` is not
 * animatable, so both its children land somewhere new the instant `collapsed`
 * flips. Filmed frame by frame, that cut measured **100px on the toggle
 * collapsing and 9px expanding**, with the remainder of the travel arriving
 * smoothly afterwards because the column's own width carries a centred child.
 * Half a movement, and — ADR-0042's rule again — *it failed asymmetrically*, so
 * watching the gesture expand certified it.
 *
 * FLIP cancels only that discontinuity: measure before the restack, translate
 * back by the difference, release on the next frame. What it does **not** do is
 * drive the whole journey, and that is the point — the second half still comes
 * from the layout following the column's width. Both run `enter` on
 * `easing-in-out`, so the two compose into one eased travel rather than two
 * motions on one gesture (ADR-0037). The column owns the curve; this only stops
 * the element from starting somewhere it never was.
 *
 * **Web Animations, not a transition, and the reason is two frames.** A
 * transition-driven FLIP needs a double `requestAnimationFrame` before its
 * inverse transform counts as a start value (ADR-0032) — so the trip began two
 * frames after the column's width, which begins on the flip. Invisible while
 * the header only restacked; once the toggle rode the panel's edge it was
 * measured: the gap to the closing edge fell from 52px to **31.5** mid-flight,
 * the button overhanging the page by 4.5px (ADR-0046). `animate()` takes the
 * start value as a keyframe, so the trip starts on the frame the width does,
 * and the sum ADR-0045 wrote down — the FLIP plus the layout, one eased trip —
 * holds frame by frame instead of on average. It also leaves nothing inline to
 * clean up.
 */
function flipHeader(kids: HTMLElement[], first: DOMRect[]) {
  if (!kids.length || railList.value?.reducedMotion) return
  const duration = travelMs()
  const easing = travelEasing() || 'ease-in-out'

  kids.forEach((k, i) => {
    // A trip still in flight is part of `first` — that is where the element is
    // on screen — but must not be part of `last`, or the new trip would be
    // measured from a position the layout never gave it.
    for (const a of k.getAnimations()) a.cancel()
    const last = k.getBoundingClientRect()
    const dx = first[i].left - last.left
    const dy = first[i].top - last.top
    if (!dx && !dy) return
    k.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
      { duration, easing },
    )
  })
}

// Collapsing changes every row's width, so the indicator has to re-measure. The
// ResizeObserver watches the container, whose width is set by the consumer and
// may not change at all — so this cannot be left to it.
watch(() => props.collapsed, async () => {
  travelling.value = true
  clearTimeout(travelTimer)

  // Read before `nextTick`: a pre-flush watcher still sees the old layout, and
  // that is the only moment the header's *previous* geometry exists.
  const kids = headerEl.value ? (Array.from(headerEl.value.children) as HTMLElement[]) : []
  const first = kids.map((k) => k.getBoundingClientRect())

  await nextTick()
  railList.value?.measure()
  flipHeader(kids, first)

  travelTimer = setTimeout(() => { travelling.value = false }, travelMs())
})

onBeforeUnmount(() => { clearTimeout(travelTimer) })
</script>

<template>
  <nav
    ref="navRef"
    class="ds-side-nav"
    :class="{
      'ds-side-nav--collapsed': rail,
      'ds-side-nav--rail-toggle': railToggle,
      'ds-side-nav--tiered': tiered,
      'ds-side-nav--panel-open': panelOpen,
      'ds-side-nav--stacked': railForm && railLayout === 'stacked',
    }"
    :aria-label="ariaLabel"
  >
    <!-- The rail. One level, it IS the column (`display: contents`); two
         levels, it is the column's first box and the panel is the second. -->
    <div class="ds-side-nav__rail">
      <!-- The workspace mark and the collapse control share a row, and stack
           once the rail is one column wide. With a panel open, the control
           is drawn in the panel's title row — see `--panel-open` below. -->
      <div v-if="hasHeader" class="ds-side-nav__head">
        <div ref="headerEl" class="ds-side-nav__header">
          <div v-if="slots.header" class="ds-side-nav__header-slot">
            <slot name="header" :collapsed="railForm" />
          </div>
          <IconButton
            v-if="drawsRailToggle"
            size="lg"
            :icon="railToggleOpen ? 'panel-left-close' : 'panel-left-open'"
            :ariaLabel="railToggleOpen ? collapseLabel : expandLabel"
            :aria-expanded="railToggleEnabled ? railToggleOpen : undefined"
            :aria-controls="panelId"
            :disabled="!railToggleEnabled"
            class="ds-side-nav__toggle ds-side-nav__toggle--rail"
            @click="open = !railToggleOpen"
          />
          <IconButton
            v-else-if="showToggle"
            icon="panel-left"
            :ariaLabel="collapsed ? expandLabel : collapseLabel"
            class="ds-side-nav__toggle"
            @click="emit('update:collapsed', !collapsed)"
          />
        </div>
        <div v-if="railForm" class="ds-side-nav__divider" aria-hidden="true" />
      </div>

      <SideNavList
        ref="railList"
        :model-value="modelValue"
        :collapsed="railForm"
        :current="tiered ? 'true' : 'page'"
        :animate="!travelling"
        :layout="railLayout"
        @update:model-value="emit('update:modelValue', $event)"
      >
        <slot />
        <template v-if="slots.footer" #footer><slot name="footer" /></template>
      </SideNavList>
    </div>

    <!-- The second level. Always in the DOM once there are two levels, so
         opening and closing it is a width that travels, not a mount. -->
    <div
      v-if="tiered"
      class="ds-side-nav__panel"
      :class="{ 'ds-side-nav__panel--closed': !panelOpen }"
    >
      <div class="ds-side-nav__panel-inner">
        <template v-if="hasPanel">
          <!-- The row is the component's whatever fills it: its height, the
               one-line truncation, the room held for the toggle drawn over
               it, and the id that names the group below. The slot replaces
               the text only, and keeps it inline so the truncation holds. -->
          <div class="ds-side-nav__panel-head">
            <span
              :id="titleId"
              class="ds-side-nav__panel-title"
              :class="{ 'ds-side-nav__panel-title--loading': panelTitleLoading }"
            >
              <template v-if="panelTitleLoading">
                <Skeleton
                  variant="rect"
                  emphasis="strong"
                  :height="24"
                  class="ds-side-nav__panel-title-skeleton"
                />
                <!-- The group keeps a name while its object loads: the
                     section's, which is true of these pages already. -->
                <span class="ds-side-nav__visually-hidden">{{ railTitle }}</span>
              </template>
              <slot v-else name="panel-title" :title="title">{{ title }}</slot>
            </span>
          </div>
          <!-- Keyed by section: a different section is a different list, and
               a pill that slid from Parcelles' third row to Producteurs' first
               would be claiming the two were one list. -->
          <SideNavList
            :key="modelValue"
            role="group"
            :aria-labelledby="titleId"
            :model-value="page"
            @update:model-value="emit('update:page', $event)"
          >
            <slot name="panel" />
          </SideNavList>
        </template>
      </div>
    </div>
  </nav>
</template>

<style scoped>
/*
  The collapse is **one movement with two carriers**: the column's own box
  (its width and its ceiling), and — one step later — the labels. The padding
  is not one of them any more — see the derivation below.

  `easing-in-out` is not a taste here, its description names
  this case: "a thing that travels, rather than a state that changes. Lateral
  movement (tab indicator, drawer slide)". `easing-default` is a pronounced
  ease-out that leaves flat out, which ADR-0032 measured as a snap on a large
  surface.

  `enter` (200ms) rather than `considered` (400ms), which is the one the scale
  literally names for drawers and which still has no consumer (ADR-0022). The
  indicator inside this column already travels at `enter`, and the two move
  together during a collapse — so the duration was decided by an existing
  consumer, not chosen. Moving both would mean moving `Tabs` and `ButtonGroup`
  with them.
*/
.ds-side-nav {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--ds-spacing-3xl);
  padding: var(--ds-spacing-lg) var(--ds-spacing-xl);
  box-sizing: border-box;
  max-width: 100%;
  /*
    The column runs the full height of whatever it is dropped into, and says so
    itself rather than relying on the shell. Two defences, because there are two
    ways a shell withholds the height:

    `align-self: stretch` is already the default in a flex row — but a shell
    that centres or top-aligns its children (`align-items: center`, `flex-start`)
    takes it away, and the column then shrinks to its five rows with the ground
    stopping under them.

    `min-height: 100%` covers the other case: a block or absolutely-positioned
    shell has no stretch to give at all.

    The ground is not decoration here — the selected pill is `bg-default` ON it
    (ADR-0006), so a column whose ground ends early is a column that stops
    working where it ends.
  */
  align-self: stretch;
  min-height: 100%;
  background-color: var(--ds-bg-neutral);
  transition:
    width     var(--ds-motion-duration-enter) var(--ds-motion-easing-in-out),
    max-width var(--ds-motion-duration-enter) var(--ds-motion-easing-in-out);
}

/* The rail is *derived*, not asserted: a square row plus `spacing-xl` each
   side. Both halves have to agree or the rows sit off-centre, so the row size
   is a private component token (ADR-0010 — an own-value, not an alias) that
   `SideNavItem` reads off the cascade.

   **The edge padding does not change, and that is the whole derivation.**
   16px each side in both forms, so the rail is 68px and the collapse has one
   carrier fewer: the column narrows, its margin holds still. It also shortens
   the glyph's trip — measured, the icon's left edge sits at 28px expanded and
   23.5px collapsed, four and a half pixels apart where the 60px rail put them
   eight and a half. (The row's own padding is what remains of the difference:
   `control-padding-sm` expanded, `spacing-md` collapsed.)

   ADR-0044 had it go symmetric — 12 all round, a 60px rail — reading ADR-0036's
   rule for a square icon-only control onto the column. What that rule governs
   is a *control's* box, where the padding is the glyph's own surround. A
   column's edge padding is not that: it is where the panel's contents hang,
   and the two forms are the same panel.

   `max-width` as well as `width`, and the second one is what actually holds:
   a shell sets the column's width on the element — `width: 100%` in a grid,
   `flex: 1` in a flex row — and an inline style beats every rule a component
   can write. A ceiling is not in that fight at all, because it clamps whatever
   `width` resolves to rather than competing with it. ADR-0031 reached the same
   shape from the other direction: a width you are handed is a ceiling, not a
   size. Collapsing must narrow the column even when the consumer asked it to
   fill, or the rail is icons floating in the middle of the old width. */
/* The header's row in the expanded form, and the second half of a pair: a
   height that travels needs two lengths, because `height: auto` is not
   animatable (ADR-0025) and the mark's box was snapping 48 → 36 at frame 0
   while everything around it travelled. An own-value, so a component token
   (ADR-0010) — 48 is the control's own height (8 + Avatar sm + 8) and not a
   step of layout rhythm, which is ADR-0013's argument for why control padding
   is its own scale. */
/* The row used to be declared on the collapsed form alone, the only place that
   read it. The second level reads it expanded — the rail is always a rail there,
   and the panel's title row is one row tall — so it moved to the base, with the
   rail it derives beside it rather than the same `calc` written four times.

   `--side-nav-panel` is the panel's width, Figma's number (1924:3907, 199 + the
   1px rule), and **a size rather than a ceiling** for once (ADR-0031's rule,
   met from its exception). A ceiling lets a box hug its content, and a panel
   that hugged its labels would change width with every section — the page
   beside it shifting on each click in the rail. 68 + 200 is 268, the single
   column's 260 give or take its rule: two levels cost the page nothing. */
.ds-side-nav {
  --side-nav-header-row: 48px;
  --side-nav-rail-row: 36px;
  --side-nav-rail: calc(var(--side-nav-rail-row) + 2 * var(--ds-spacing-xl));
  --side-nav-panel: 200px;
}

.ds-side-nav--collapsed {
  width: var(--side-nav-rail);
  max-width: var(--side-nav-rail);
  flex: none;
  /* No `padding` here on purpose: it is the base rule's, unchanged. */
}

/* No `align-items: center` here any more. Centring the *items* was how the rail
   used to be built, and a centred item cannot travel: it changes width while
   its own box jumps. Every row still fills the column, and the icon reaches the
   middle because the row's padding tightens and its content centres — which is
   a transition rather than a cut. */

/* ── Header ───────────────────────────────────────────────────────── */
/* `spacing-md`, the same gap the destinations use. ADR-0034 set 4px here on the
   argument that a tighter gap *binds* the mark, the toggle and the rule into
   one object — which was true while the gap was the only thing saying so. The
   rule below it says it now, and the 24px to the navigation says it again, so
   the gap was doing a third time what two other things already did. One rhythm
   runs the column instead: 8px between anything adjacent, 24px between the two
   blocks. */
.ds-side-nav__head {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-md);
  width: 100%;
}

/*
  The rule separates *where you are and what you can do to the panel* from
  *where you can go*, and it is the **rail's** alone: there, a bare `panel-left`
  glyph 4px above a bare `house` glyph reads as a sixth destination.

  ADR-0034 drew it in both forms, exempting neither, on the reasoning that the
  expanded toggle "sits beside a boxed selector". ADR-0036 deleted that premise —
  the selector is bare at rest now too — but the ambiguity the rule answers is
  *vertical stacking*, which the expanded header does not have: its two controls
  share a row. Figma reaches the same place from the other side, drawing a
  `Filet` in the rail and none in either expanded frame.

  `border-default`, not `border-subtle` — which is what `DropdownDivider` uses
  and is the semantically right one, a divider being decorative rather than
  load-bearing. It does not survive this ground: on `bg-neutral` it measures
  1.073:1, against `border-default`'s 1.338:1. Its own description says 1.18:1,
  which is its figure on `bg-default`. The ramp was solved on white and loses a
  step on a recessed surface — see ADR-0034's open items.
*/
.ds-side-nav__divider {
  height: var(--ds-border-width-default);
  width: 100%;
  background-color: var(--ds-border-default);
}

.ds-side-nav__header {
  display: flex;
  align-items: center;
  gap: var(--ds-spacing-md);
}

.ds-side-nav__header-slot {
  flex: 1 1 auto;
  min-width: 1px;
}

/* ── The rail's toggle (ADR-0247) ─────────────────────────────────── */
/*
  Fixed at the rail's head, in the same place open or closed — it used to jump
  from the panel's title row to the rail's. `IconButton lg`, a 48px target with
  the 20px glyph, so it is never larger than the destinations' glyphs; centred
  on the rail's axis, which a 48px box needs in a 68px icon rail. The rule
  under it is the rail's only one, at a cell's width, `spacing-lg` on each side.
*/
.ds-side-nav--rail-toggle {
  gap: var(--ds-spacing-lg);
}

.ds-side-nav--rail-toggle .ds-side-nav__head {
  gap: var(--ds-spacing-lg);
  align-items: center;
}

.ds-side-nav--rail-toggle.ds-side-nav--tiered .ds-side-nav__rail {
  gap: var(--ds-spacing-lg);
}

.ds-side-nav--rail-toggle .ds-side-nav__header {
  align-self: stretch;
}

.ds-side-nav__toggle--rail {
  align-self: center;
}

/* Open, it says `aria-expanded="true"` for a reader, but no menu stands open
   from it: the glyph says the state (`panel-left-close`), so the ghost's open
   veil stays off at rest — ADR-0227's rule for a fold. */
.ds-side-nav__toggle--rail:hover:not(:disabled) {
  background: var(--side-nav-hover, var(--ds-bg-hover));
}

.ds-side-nav__toggle--rail[aria-expanded='true']:not(:hover, :active, .ds-icon-button--active) {
  background: transparent;
}

.ds-side-nav--rail-toggle .ds-side-nav__divider {
  width: var(--side-nav-rail-row);
}

.ds-side-nav--rail-toggle.ds-side-nav--stacked .ds-side-nav__divider {
  width: var(--side-nav-stacked-cell);
}

/* Measured at **32×36** in the expanded form: the slot beside it is
   `flex: 1 1 auto` and this had no `flex` of its own, so the default
   `flex-shrink: 1` let a 36px control be squeezed 4px — and with `radius-pill`
   a 32×36 box is an ellipse, not a round button. ADR-0039's family: a box that
   is derived where it should be declared. It also meant the collapse had 4px of
   *growth* folded into its cut. */
.ds-side-nav__toggle {
  flex: none;
}

/*
  One column wide: the toggle leaves the mark's side and goes **above** it.

  The two forms want opposite orders — expanded is mark-then-toggle across a
  row, collapsed is toggle-then-mark down a column — so one of them is going to
  read against the DOM whatever we do. `column-reverse` rather than a `v-if`
  pair puts that cost where it is cheapest.

  A DOM swap would unmount and remount the `IconButton`, and that button is what
  *causes* the collapse: activated from the keyboard it would destroy the
  element holding focus, dropping the user to `<body>` mid-gesture. Against
  that, the reversed pair here is two controls that neither depend on nor
  explain each other — a switcher and a panel toggle — so the sequence carries
  no meaning to preserve (WCAG 1.3.2), and either order is operable (2.4.3).
  The DOM keeps identity first, which is the better sentence to hear anyway.
*/
.ds-side-nav--collapsed .ds-side-nav__header {
  flex-direction: column-reverse;
  /*
    `stretch`, not `center`, and it is a motion decision rather than a layout
    one. Centred, a child's x is `padding + (header − child) / 2`, so any
    disagreement between the two widths is *amplified* on the way down —
    measured, the mark's x ran 16 → 12.30, reversed to 13.81 and then snapped
    1.8px to 12 on the last frame, because it was resolving its own
    `width: 36px` against a header still following the column. Stretched, every
    child is the header's width and x is just the padding: one curve, and
    nothing left to disagree.
  */
  align-items: stretch;
  gap: var(--ds-spacing-md);
}

.ds-side-nav--collapsed .ds-side-nav__header-slot {
  flex: none;
}

/* ── Items ────────────────────────────────────────────────────────── */
/* The rows, their gap and the pill live in `SideNavList`, which both levels
   use. What separates the rows from the head is the rule and the
   `spacing-3xl` above, neither of which is a gap between siblings. */

/* ── Rail ─────────────────────────────────────────────────────────── */
/* One level, the rail wrapper generates no box: the head and the list stay
   the column's own children, so the single column lays out exactly as it did
   before the second level existed — the wrapper is a DOM fact, not a layout
   one. */
.ds-side-nav__rail {
  display: contents;
}

/* ── A stacked rail (ADR-0246) ─────────────────────────────────────── */
/*
  A rail that carries modules by name: 72px cells (`--side-nav-stacked-cell`),
  a tray `spacing-xxs` wider, `spacing-md` beside it — 92px — on the shell's
  rail ground. **Amended (ADR-0262)**: the ground is `bg-shell-tray` and a hover
  `bg-shell-rail`, one step lighter, everywhere on the rail — the product's
  shell of 1–8 Dec. (was `bg-shell-rail` / `bg-shell`). The list takes the
  rail's height, so its foot (Paramètres) reaches the bottom and an unfolded
  group scrolls inside what is left.
*/
.ds-side-nav--stacked {
  --side-nav-stacked-cell: 4.5rem;
  --side-nav-rail: calc(var(--side-nav-stacked-cell) + 2 * var(--ds-spacing-xxs) + 2 * var(--ds-spacing-md));
  --side-nav-hover: var(--ds-bg-shell-rail);
  padding-inline: var(--ds-spacing-md);
  background-color: var(--ds-bg-shell-tray);
}

.ds-side-nav--stacked.ds-side-nav--tiered .ds-side-nav__rail {
  padding-inline: var(--ds-spacing-md);
  min-height: 0;
}

/* ── Two levels ───────────────────────────────────────────────────── */
/*
  The column becomes a row of two boxes and hands its padding to them: the rail
  keeps the 12/16 it always had, the panel takes the same, so both levels hang
  their contents on one margin.

  The width follows what is open — rail alone, or rail and panel — and it is
  **declared in both states**, with the ceiling beside it for the reason the
  base rule gives. It was the ceiling alone at first, the open width left to
  the content: filmed at a tenth of the speed, closing put `width: auto` →
  `68px` on the column — `auto` does not interpolate — so the box snapped to
  the rail on the first frame and the page slid over a panel still closing
  underneath it. Two lengths travel; `auto` jumps. Declared, the column's edge
  and the panel's edge move as one edge, on one curve.
*/
.ds-side-nav--tiered {
  flex-direction: row;
  gap: 0;
  padding: 0;
  flex: none;
  width: var(--side-nav-rail);
  max-width: var(--side-nav-rail);
}

.ds-side-nav--tiered.ds-side-nav--panel-open {
  width: calc(var(--side-nav-rail) + var(--side-nav-panel));
  max-width: calc(var(--side-nav-rail) + var(--side-nav-panel));
}

/*
  The rail is a **stacking context above the panel**, and the containing block
  the toggle is placed against when the panel is open — see below. The toggle
  is then drawn over the panel's title row, and without the rail's own height
  the panel's head, later in the DOM, took the click: measured, the point at
  the toggle's centre hit `ds-side-nav__panel-head`.
*/
.ds-side-nav--tiered .ds-side-nav__rail {
  position: relative;
  z-index: var(--ds-z-raised);
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--ds-spacing-3xl);
  flex: none;
  width: var(--side-nav-rail);
  padding: var(--ds-spacing-lg) var(--ds-spacing-xl);
  box-sizing: border-box;
}

/*
  **With the panel open, the toggle is drawn in the panel's title row** — on
  its trailing edge, where the single column keeps it beside the mark. Figma
  moved it there (1924:3907), and it is ADR-0034's convention intact: top of
  the column, trailing edge, first row. Only the column got wider.

  Drawn there, not *moved* there. It stays the rail header's child, placed
  against the rail's box — the panel's right padding and one row in from the
  rail's far edge — so collapsing never swaps the element that caused it:
  a remount would drop keyboard focus mid-gesture (ADR-0044). The restack's
  FLIP then carries it home to the rail's first row, and because it is 16px in
  from an edge that closes on the same curve, it rides that edge the whole way
  (ADR-0046).
*/
.ds-side-nav--panel-open .ds-side-nav__toggle:not(.ds-side-nav__toggle--rail) {
  position: absolute;
  top: var(--ds-spacing-lg);
  left: calc(100% + var(--side-nav-panel) - var(--ds-spacing-xl) - var(--side-nav-rail-row));
}

/*
  The panel's own stacking context, one level under the rail's — which is the
  half that keeps the rail's tooltips readable. They open to the right, across
  the panel, and the panel's rows are raised too (`z-raised`, for the pill
  beneath them): left in the column's stacking, they came later in the DOM at
  the same height and painted over every tooltip that crossed them.

  The rule is its left border: `border-default`, for ADR-0034's reason — on
  `bg-neutral` it is 1.34:1 where `border-subtle` is 1.07:1 and reads as
  nothing. It sits inside the 200px, which is what leaves Figma's rows at
  exactly 167.

  **Opening and closing is a width that travels.** The inner box keeps the open
  width throughout and is clipped, so no row reflows or re-truncates on the way,
  and it is **anchored to the panel's right edge** (`align-self: flex-end`
  below), so it travels with that edge and slides under the rail — a drawer —
  rather than being wiped in place. Wiped, the toggle riding the edge crossed
  the fading title: measured, the gap between the two ran 119 → −81px. Anchored,
  it holds at 119 the whole way;
  the border travels to zero with it, or a 1px line would outlive the panel at
  the rail's edge; and `visibility` lands at the end of the close — which is
  also what takes the closed panel's rows out of the tab order and the
  accessibility tree.
*/
.ds-side-nav__panel {
  position: relative;
  z-index: 0;
  display: flex;
  flex-direction: column;
  flex: none;
  width: var(--side-nav-panel);
  box-sizing: border-box;
  border-left: var(--ds-border-width-default) solid var(--ds-border-default);
  overflow: hidden;
  transition:
    width             var(--ds-motion-duration-enter) var(--ds-motion-easing-in-out),
    border-left-width var(--ds-motion-duration-enter) var(--ds-motion-easing-in-out),
    visibility        0s;
}

.ds-side-nav__panel--closed {
  width: 0;
  border-left-width: 0;
  visibility: hidden;
  transition:
    width             var(--ds-motion-duration-enter) var(--ds-motion-easing-in-out),
    border-left-width var(--ds-motion-duration-enter) var(--ds-motion-easing-in-out),
    visibility        0s linear var(--ds-motion-duration-enter);
}

/*
  The panel's contents are the **second** movement, as the labels are in the
  single column (ADR-0037), and on the same two lists: arriving, they wait a
  `quick` and fade in once the width has mostly opened; leaving, they go at
  `exit` with no delay, gone before the edge closes on them. The exit is faster
  than the entrance (ADR-0021).
*/
.ds-side-nav__panel-inner {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-3xl);
  flex: 1 1 auto;
  align-self: flex-end;
  min-height: 0;
  width: calc(var(--side-nav-panel) - var(--ds-border-width-default));
  padding: var(--ds-spacing-lg) var(--ds-spacing-xl);
  box-sizing: border-box;
  overflow-y: auto;
  opacity: 1;
  transition: opacity var(--ds-motion-duration-moderate) var(--ds-motion-easing-out)
    var(--ds-motion-duration-quick);
}

.ds-side-nav__panel--closed .ds-side-nav__panel-inner {
  opacity: 0;
  transition: opacity var(--ds-motion-duration-exit) var(--ds-motion-easing-in);
}

/* One row tall, level with the rail's first row, and the toggle's width held
   free on the right so a long title truncates before it reaches the button
   drawn over it. `spacing-lg` in, like the rows' glyphs and the group titles:
   one left edge for everything the panel says. */
.ds-side-nav__panel-head {
  display: flex;
  align-items: center;
  min-height: var(--side-nav-rail-row);
  padding-left: var(--ds-spacing-lg);
  padding-right: calc(var(--side-nav-rail-row) + var(--ds-spacing-md));
}

.ds-side-nav__panel-title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: var(--ds-font-heading-md);
  color: var(--ds-text-strong);
}

/*
  While the object loads, the row shows **its weight, not a word**: the product
  used to write « Projet » there and swap it for the name, a word that changes
  (ADR-0038: the wait says nothing). The bar is the title's line box, 24px, and
  takes the whole title width, because a project's name fills this row and
  truncates in it — which is the truthful preview of what is coming.

  `emphasis="strong"`, and not by taste: `Skeleton`'s default base **is**
  `bg-neutral`, the panel's own ground, so the obvious placeholder is invisible
  here — the reason the component owns this state rather than leaving a slot to
  get it wrong. `bg-pending` on `bg-neutral` is what reads.
*/
.ds-side-nav__panel-title--loading {
  flex: 1 1 auto;
}

.ds-side-nav__panel-title-skeleton {
  width: 100%;
}

/* Visually hidden, still announced — never display:none. */
.ds-side-nav__visually-hidden {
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

/* The rail is still the rail when it arrives without travelling, so nothing is
   hidden by removing the trip — the same argument `useSlidingIndicator` makes
   for letting the selection jump (ADR-0033), and the opposite of ADR-0032's
   marquee, where stopping the loop would have hidden content. The panel is the
   same case: it opens and closes at once, its contents intact. */
@media (prefers-reduced-motion: reduce) {
  .ds-side-nav,
  .ds-side-nav__panel,
  .ds-side-nav__panel-inner,
  .ds-side-nav__panel--closed .ds-side-nav__panel-inner {
    transition: none;
  }
}
</style>
