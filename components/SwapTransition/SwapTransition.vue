<script setup lang="ts">
/**
 * One thing replacing another in the same slot: a skeleton becoming content, a
 * spinner becoming a chart. The most-watched transition in a data product,
 * because it happens on every page load.
 *
 * ADR-0026. Third sibling of `SurfaceTransition` and `MarkTransition`, and the
 * same unscoped-style caveat applies — Vue puts the classes on the slotted
 * element, which carries the parent's scope id.
 *
 * `mode="out-in"` is not optional here. The two states rarely have the same
 * height — skeleton rows against real rows, a spinner against a chart — so
 * overlapping them would make the container jump mid-fade. Sequencing costs the
 * two durations back to back, which is why they are `quick`.
 *
 * `rise` (ADR-0216) is for a **view** replacing another, not a state: the map
 * giving way to its analytics, under a bar that does not move. The arriver
 * comes up 8px as it fades in, over `enter` (`easing-out`) — a view arrives,
 * where a skeleton only resolves.
 *
 * **It is the handoff of anything that shows one thing at a time** (ADR-0235):
 * a viewer changing document, a parcel's sheet changing parcel, a window
 * changing tab. A handoff, not a move — the things handed over are not in a
 * sequence, so a sideways slide (« next / previous ») would say what is not
 * true. The leaver only fades, over `exit` on `easing-in` (ADR-0021: the exit
 * is shorter than the entrance); the arriver comes up 8px over `enter` on
 * `easing-out`. No bounce. Key the slotted element by what it shows, so
 * choosing the same thing again replays nothing.
 *
 * `blur` (ADR-0255) is the passage into and out of the live conversation: the
 * leaver dissolves into a progressive blur, the arriver resolves out of one —
 * opacity and blur only, nothing travels. Under reduced motion, fades alone.
 */
interface Props {
  /** The arriver comes up 8px over `enter` — a view, not a state (ADR-0216). */
  rise?: boolean
  /** The leaver blurs away, the arriver resolves out of a blur (ADR-0255). */
  blur?: boolean
}

withDefaults(defineProps<Props>(), { rise: false, blur: false })
</script>

<template>
  <Transition :name="blur ? 'ds-swap-blur' : rise ? 'ds-swap-rise' : 'ds-swap'" mode="out-in">
    <slot />
  </Transition>
</template>

<style>
.ds-swap-blur-leave-active {
  transition:
    opacity var(--ds-motion-duration-enter) var(--ds-motion-easing-in),
    filter  var(--ds-motion-duration-enter) var(--ds-motion-easing-in);
}

.ds-swap-blur-enter-active {
  transition:
    opacity var(--ds-motion-duration-enter) var(--ds-motion-easing-out),
    filter  var(--ds-motion-duration-enter) var(--ds-motion-easing-out);
}

/* A leaver that has already played its own exit (`TolbiAiLive`'s `closed`,
   ADR-0255) goes at once: it is invisible, and blurring it away again left the
   panel empty for a whole `enter` while the composer had already returned. */
.ds-swap-blur-leave-active.is-left {
  transition: none;
}

.ds-swap-blur-enter-from,
.ds-swap-blur-leave-to {
  opacity: 0;
  filter: blur(8px);
}

@media (prefers-reduced-motion: reduce) {
  .ds-swap-blur-enter-from,
  .ds-swap-blur-leave-to { filter: none; }
}

.ds-swap-rise-leave-active {
  transition: opacity var(--ds-motion-duration-exit) var(--ds-motion-easing-in);
}

.ds-swap-rise-enter-active {
  transition:
    opacity var(--ds-motion-duration-enter) var(--ds-motion-easing-out),
    transform var(--ds-motion-duration-enter) var(--ds-motion-easing-out);
}

.ds-swap-rise-enter-from,
.ds-swap-rise-leave-to {
  opacity: 0;
}

.ds-swap-rise-enter-from {
  transform: translateY(var(--ds-spacing-md));
}

.ds-swap-enter-active,
.ds-swap-leave-active {
  transition: opacity var(--ds-motion-duration-quick) var(--ds-motion-easing-out);
}

.ds-swap-enter-from,
.ds-swap-leave-to {
  opacity: 0;
}
</style>
