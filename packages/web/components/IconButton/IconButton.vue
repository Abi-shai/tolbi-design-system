<script setup lang="ts">
import { computed } from 'vue'
import { Icon, type IconName } from '../Icon'

/**
 * `sm` is the navigation bar's button and the catalogue's floor for a round
 * control — `Button --icon-only` and `CloseButton` both start at 36px too.
 * `xs` goes below it, for a control riding on someone else's content rather
 * than sitting in a bar of its own.
 */
export type IconButtonSize = 'xs' | 'sm' | 'md' | 'lg'

/**
 * `ghost` — no fill of its own: it takes the surface behind it, the bar or a
 * card's corner. `primary` — the brand fill, for the one action a composite is
 * built around: the Tolbi AI composer's send and record, where green is the
 * action (ADR-0059). The same pair as `Button`'s ghost and primary.
 *
 * `danger` — the error TINT, worn at rest, for the one way out a composite is
 * built around: the live conversation's « Terminer ». It is the mirror of
 * `primary` on the other tone, and it is **not** `tone="danger"`: the variant is
 * the fill a button wears at rest, the tone is how a destructive action behaves
 * on approach (ADR-0112's neutral-at-rest, for a trash repeated down a table).
 * A solid error fill is deliberately absent — measured, `bg-error-solid` is
 * 4.83:1 against the page and reads as a block, and ending a conversation
 * destroys nothing: the exchange lands in the thread.
 *
 * `surface` — a white disc, for a control standing on a tinted ground: the
 * play button of a voice note on its `bg-neutral` bubble (ADR-0060).
 * `neutral` — the same disc the other way round, tinted on a white ground: the
 * composer's « Réécouter » (ADR-0061). A disc stands off its ground; which
 * variant is the one that does depends on the ground.
 *
 * `subtle` — a ghost whose ink recedes, `text-subtle` until the pointer or the
 * judgement comes to it: the actions riding under a Tolbi AI answer, which
 * belong to the content rather than to a bar (ADR-0066), and the composer's
 * microphone on an empty box, a tool rather than the action (ADR-0061).
 */
export type IconButtonVariant = 'ghost' | 'primary' | 'surface' | 'neutral' | 'subtle' | 'danger'

/**
 * `danger` — an action that destroys (delete, remove). **Neutral at rest, red
 * on approach** (ADR-0112): the ink is the variant's until the pointer, the
 * keyboard or an open menu comes to it, then a red veil and the error ink. A
 * row of actions stays calm; the danger is said when it is aimed at. Meant for
 * `ghost` and `subtle`; the filled variants keep their own colours.
 */
export type IconButtonTone = 'neutral' | 'danger'

/**
 * `round` is the catalogue's disc. `square` takes `radius-control`: a button
 * among others in a toolbar — `MapNavigator`'s column (ADR-0171) — where a
 * row of discs reads as separate badges and the chosen one needs a tile.
 */
export type IconButtonShape = 'round' | 'square'

interface Props {
  /** The glyph. Mirrors the `Icône` instance-swap on the Figma component. */
  icon: IconName
  /**
   * Required: the button has no text, so nothing else can name it.
   *
   * Write it `ariaLabel`, not `aria-label`. Both reach the prop at runtime, but
   * vue-tsc keeps every `aria-*` as an HTML attribute (its `htmlAttributes`
   * default) and never camelizes it, so `aria-label` reports this prop as
   * missing. No declaration can match both spellings without breaking one.
   */
  ariaLabel: string
  /**
   * The button holds a surface open — a dropdown, a panel. Reads as hovered
   * for as long as that surface is up, so the trigger stays visibly bound to
   * what it opened.
   */
  active?: boolean
  disabled?: boolean
  size?: IconButtonSize
  variant?: IconButtonVariant
  /** `danger` for an action that destroys: red on approach only (ADR-0112). */
  tone?: IconButtonTone
  type?: 'button' | 'submit' | 'reset'
  /** The box's corners (ADR-0171). */
  shape?: IconButtonShape
  /**
   * The tool is on — its panel open, its mode chosen: `Button`'s `selected`,
   * ADR-0050's mark (`bg-selected` + `text-on-brand-subtle`), the same in every
   * variant that has no fill of its own. The meaning (`aria-expanded`,
   * `aria-pressed`) is the caller's: only it knows what « on » opens.
   */
  selected?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  active: false,
  disabled: false,
  size: 'sm',
  variant: 'ghost',
  tone: 'neutral',
  type: 'button',
  shape: 'round',
  selected: false,
})

/*
  The **padding is what stays**, and the glyph steps. Above 36px the catalogue
  does the opposite — `Button` holds its icon at 20 from `sm` to `xl` and only
  grows the box, because a larger target needs no larger mark. Below 36 there is
  no room for that: 20px inside 32px leaves 6px a side and the glyph all but
  touches the ring. So the ramp turns over at the floor, and `xs` is the same
  8px around the next glyph down (ADR-0004: 16 is a size, 18 is not).
*/
const iconSize = computed(() => (props.size === 'xs' ? 16 : 20))

const emit = defineEmits<{ click: [event: MouseEvent] }>()
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    :aria-label="ariaLabel"
    class="ds-icon-button"
    :class="[`ds-icon-button--${size}`, `ds-icon-button--${variant}`, { 'ds-icon-button--active': active, 'ds-icon-button--danger': tone === 'danger', 'ds-icon-button--square': shape === 'square', 'ds-icon-button--selected': selected }]"
    @click="emit('click', $event)"
  >
    <!-- The glyph, by default. A composite that animates its glyph — a check
         stamping in after a copy (ADR-0066) — fills the slot, at this size. -->
    <slot :size="iconSize"><Icon :name="icon" :size="iconSize" /></slot>
  </button>
</template>

<style scoped>
/*
  The round action button in the navigation bar: 8px around a 20px glyph = 36px
  (Figma Nav/IconButton, 613:306) — `sm`, and the floor every round control in
  the catalogue shares. `xs` is the same padding around a 16px glyph: 32px.
*/
/*
  The box is **declared, not derived** — `Button --icon-only` and `CloseButton`
  both size themselves this way, and it is what makes the size honest: this
  button is routinely given a border by whatever it sits on (`ProjectCard` puts
  one on it to lift it off a photograph), and 8px of padding plus a 1px border
  is a 34px disc claiming to be 32. With `border-box` the outer size is the size
  whatever the consumer paints on it, and the glyph stays centred by flex.
*/
.ds-icon-button {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--ds-radius-pill);
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--ds-text-default);
  /* The ground and the ink move together: a state that turned the disc and cut
     the glyph would show a white arrow on a grey disc for most of the fade. */
  transition:
    background var(--ds-motion-duration-moderate) var(--ds-motion-easing-default),
    color      var(--ds-motion-duration-moderate) var(--ds-motion-easing-default);
}

.ds-icon-button--sm { width: 36px; height: 36px; }
/* 40, the glyph still 20 (ADR-0179): a target for a pointer on a map, where Google
   Maps' controls are ~40 — the box grows, the mark does not, as `Button` does above 36. */
.ds-icon-button--md { width: 40px; height: 40px; }
/* 48, the glyph still 20 (ADR-0245): the app rail's toggle — a target as large as a
   rail cell's, a mark never larger than the tabs' glyphs beside it. */
.ds-icon-button--lg { width: 48px; height: 48px; }
.ds-icon-button--xs { width: 32px; height: 32px; }

/*
  Hover, and the open state of the menu it opens (ADR-0216): `active` set by
  hand, or `aria-expanded="true"` on its own — a trigger already says it is
  open, it should not have to say it twice. On map glass, `bg-hover` is the
  glass's own white and the open menu did not show: a surface there hands
  down `--on-glass-hover`, an ink veil that reads on any glass.
*/
.ds-icon-button:hover:not(:disabled),
.ds-icon-button--active,
.ds-icon-button:is(.ds-icon-button--ghost, .ds-icon-button--subtle)[aria-expanded='true'] {
  background: var(--on-glass-hover, var(--ds-bg-hover));
}

/* Pressed (ADR-0121): the press is seen before what it causes arrives — a map
   that zooms over 300ms, a panel that opens. `Table`'s pressed veil, catalogue
   wide (`text-strong` 12 %, stacks on any ground), and it comes in at `instant`
   so a 80ms click shows it; the release fades back on the button's own pace. */
.ds-icon-button:is(.ds-icon-button--ghost, .ds-icon-button--subtle):active:not(:disabled) {
  background: color-mix(in srgb, var(--ds-text-strong) 12%, transparent);
  transition-duration: var(--ds-motion-duration-instant);
}

/* ADR-0006: one focus treatment, and no component defines its own. */
.ds-icon-button:focus-visible {
  outline: none;
  /* On map glass the pale halo is under 3:1: a white gap and 2px of brand-700 (ADR-0174). */
  box-shadow: var(--on-glass-focus, var(--ds-focus-ring-gray));
}

.ds-icon-button:disabled {
  cursor: not-allowed;
  color: var(--ds-text-disabled);
}

/* ── Subtle: a ghost whose ink recedes ─────────────────────────────── */
.ds-icon-button--subtle {
  color: var(--ds-text-subtle);
}

.ds-icon-button--subtle:hover:not(:disabled),
.ds-icon-button--subtle.ds-icon-button--active,
.ds-icon-button--subtle[aria-expanded='true'] {
  color: var(--ds-text-default);
}

/* Off, it must look off (ADR-0118): `text-disabled` is gray 500 and `subtle`'s
   rest is gray 600 — 4.97 against 7.69:1, two greys nobody tells apart, so a
   timeline's spent ‹ › still read as live. Half of it, then: a disabled
   control owes no contrast, it owes being seen as unavailable. */
.ds-icon-button--subtle:disabled {
  /* On map glass the half ink measured 1.7:1 — the button no longer read as
     present; the whole `text-disabled` there (ADR-0174). */
  color: var(--on-glass-disabled, color-mix(in srgb, var(--ds-text-disabled) 50%, transparent));
}

/*
  ── Danger: neutral at rest, red on approach (ADR-0112) ────────────────
  Track A of `3785:1465`, after a 13-system benchmark: the red **veil**, not a
  fill — `text-error` at 12 % (18 % pressed), translucent, so it reads on white
  and on a hovered table row alike (1.212:1 light, 1.183:1 dark on the row) —
  and the ink of an error tint, `text-on-error-subtle` (5.19:1, 4.09:1 dark).
  The veil takes `text-error` rather than `bg-error-solid` because the red
  travels toward the light end in dark (ADR-0029): the solid's 10 % vanished
  there (1.053:1).
*/
.ds-icon-button--danger:is(.ds-icon-button--ghost, .ds-icon-button--subtle):is(:hover, .ds-icon-button--active):not(:disabled) {
  background: color-mix(in srgb, var(--ds-text-error) 12%, transparent);
  color: var(--ds-text-on-error-subtle);
}

.ds-icon-button--danger:is(.ds-icon-button--ghost, .ds-icon-button--subtle):active:not(:disabled) {
  background: color-mix(in srgb, var(--ds-text-error) 18%, transparent);
}

/* ── Primary: the brand fill, as Button's primary ─────────────────── */
.ds-icon-button--primary {
  background: var(--ds-bg-brand-solid);
  color: var(--ds-text-on-brand-solid);
}

.ds-icon-button--primary:hover:not(:disabled),
.ds-icon-button--primary.ds-icon-button--active {
  background: var(--ds-bg-brand-solid-hover);
}

.ds-icon-button--primary:focus-visible {
  box-shadow: var(--on-glass-focus, var(--ds-focus-ring-brand));
}

.ds-icon-button--primary:disabled {
  background: var(--ds-bg-disabled);
}

/*
  The error tint at rest — the exact pair the system guarantees
  (`bg-error-subtle` / `text-on-error-subtle`, measured 6.05:1), so the disc
  stops being a block and the glyph carries the colour.
*/
.ds-icon-button--danger {
  background: var(--ds-bg-error-subtle);
  color: var(--ds-text-on-error-subtle);
}

.ds-icon-button--danger:hover:not(:disabled),
.ds-icon-button--danger.ds-icon-button--active {
  background: var(--ds-bg-error-subtle-hover);
}

.ds-icon-button--danger:focus-visible {
  box-shadow: var(--on-glass-focus, var(--ds-focus-ring-error));
}

.ds-icon-button--danger:disabled {
  background: var(--ds-bg-disabled);
}

/* ── Square (ADR-0171): a tool among tools ─────────────────────────── */
.ds-icon-button--square {
  border-radius: var(--ds-radius-control);
}

/* ── Selected (ADR-0171): the tool is on — ADR-0050's mark ──────────── */
.ds-icon-button--selected:is(.ds-icon-button--ghost, .ds-icon-button--subtle, .ds-icon-button--surface, .ds-icon-button--neutral):not(:disabled) {
  background: var(--ds-bg-selected);
  color: var(--ds-text-on-brand-subtle);
}

.ds-icon-button--selected:is(.ds-icon-button--ghost, .ds-icon-button--subtle, .ds-icon-button--surface, .ds-icon-button--neutral):hover:not(:disabled) {
  background: var(--ds-bg-selected-hover);
}

/* ── Surface and neutral: a disc that stands off its ground ────────── */
.ds-icon-button--surface {
  background: var(--ds-bg-default);
}

.ds-icon-button--neutral {
  background: var(--ds-bg-neutral);
}

/*
  On white, no tint can say hover — `bg-hover` is 1.045:1 against it (ADR-0044)
  — so the hover is a contour, drawn as an outline inside the edge. An outline,
  not a shadow: the focus ring owns `box-shadow`, and a hovered button that has
  the focus must show both.
*/
.ds-icon-button--surface:hover:not(:disabled),
.ds-icon-button--surface.ds-icon-button--active,
.ds-icon-button--neutral:hover:not(:disabled),
.ds-icon-button--neutral.ds-icon-button--active {
  outline: var(--ds-border-width-default) solid var(--ds-border-default);
  outline-offset: calc(-1 * var(--ds-border-width-default));
}

.ds-icon-button--surface:hover:not(:disabled),
.ds-icon-button--surface.ds-icon-button--active {
  background: var(--ds-bg-default);
}

.ds-icon-button--neutral:hover:not(:disabled),
.ds-icon-button--neutral.ds-icon-button--active {
  background: var(--ds-bg-neutral);
}
</style>
