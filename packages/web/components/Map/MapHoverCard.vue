<script setup lang="ts">
import { ref } from 'vue'
import { Badge, type BadgeTone } from '../Badge'
import { usePointerPlace, type MapPointerAt } from './usePointerPlace'

/**
 * What the pointer is over, on a map (ADR-0168) — Google Weather Lab's hover:
 * a small card beside the object, its code and status, one line of facts, one
 * figure. It is **not** `MapTooltip`: that one is opened by a click and stays,
 * a dialog with its close; this one follows the pointer and holds nothing —
 * no close, no focus, no pointer (`pointer-events: none`), so it never sits
 * between the pointer and the map. The click keeps its own rule: it opens the
 * object's sheet (`MapPanel lg closable`), which is where a reader and a
 * keyboard get the same facts — so the card is `aria-hidden`.
 *
 * **It places itself beside the pointer** (ADR-0190) when given `at`, the
 * pointer's position in the map's pixels: `spacing-xl` to its right, centred
 * on it vertically, over the map, to the left near the right edge — the
 * product gives the point and nothing else. Without `at` it stays where the
 * product puts it. It
 * arrives after a short wait (`duration-quick`) so a pointer crossing the map
 * does not light every parcel on its way, then fades in; under reduced motion
 * it appears at once. On a touch screen there is no hover: it shows nothing.
 */
interface Props {
  /** The object's code — « P-2041 ». */
  title: string
  /** Its status in a word, on a neutral or toned `Badge`. */
  status?: string
  statusTone?: BadgeTone
  /** One line of facts — « Koné Affoué · 18,5 ha ». */
  meta?: string
  /** One figure, and its unit. */
  value?: string
  unit?: string
  /** The pointer, in the map's pixels (`event.point`): the card stands beside it. */
  at?: MapPointerAt
}

const props = withDefaults(defineProps<Props>(), {
  status: undefined,
  statusTone: 'neutral',
  meta: undefined,
  value: undefined,
  unit: undefined,
  at: undefined,
})

const root = ref<HTMLElement | null>(null)
const placed = usePointerPlace(root, () => props.at)
</script>

<template>
  <div ref="root" class="ds-map-hover-card" :style="placed" aria-hidden="true">
    <div class="ds-map-hover-card__head">
      <span class="ds-map-hover-card__title">{{ title }}</span>
      <Badge v-if="status" :label="status" :tone="statusTone" size="sm" class="ds-map-hover-card__status" />
    </div>
    <p v-if="meta" class="ds-map-hover-card__meta">{{ meta }}</p>
    <p v-if="value" class="ds-map-hover-card__value">
      {{ value }}<span v-if="unit" class="ds-map-hover-card__unit">{{ unit }}</span>
    </p>
  </div>
</template>

<style scoped>
/* MapTooltip's surface, at its content's width up to the same 280px. */
.ds-map-hover-card {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-xs);
  box-sizing: border-box;
  width: max-content;
  max-width: 17.5rem;
  padding: var(--ds-spacing-lg);
  border-radius: var(--ds-radius-control);
  /* Pilot glass (ADR-0172): the map shows through as colour. */
  border: var(--ds-border-width-default) solid var(--ds-border-map-edge);
  background: var(--ds-bg-map-control);
  -webkit-backdrop-filter: var(--ds-backdrop-map-control);
  backdrop-filter: var(--ds-backdrop-map-control);
  /* On the darkest imagery behind it, text-subtlest fails (3.0–4.3:1); subtle holds (4.6). */
  /* token-lint-disable-next-line no-shadowing-var — on map glass the role's value changes, not its name (ADR-0172) */
  --ds-text-subtlest: var(--ds-text-subtle);
  --on-glass-focus: var(--ds-focus-ring-map);
  /* Hover and an open menu on glass (ADR-0216): an ink veil, `bg-hover` being the glass's white. */
  --on-glass-hover: color-mix(in srgb, var(--ds-text-strong) 7%, transparent);
  --on-glass-field-bg: var(--ds-bg-map-raised);
  --on-glass-field-border: color-mix(in srgb, var(--ds-text-strong) 16%, transparent);
  --on-glass-field-shadow: var(--ds-elevation-map-raised);
  --on-glass-disabled: var(--ds-text-disabled);
  /* Brand text at 72 % over near-black imagery: brand-600 measured 4.08:1, brand-700 holds (ADR-0175). */
  --on-glass-brand: var(--ds-text-brand-hover);
  --on-glass-rule: color-mix(in srgb, var(--ds-text-strong) 8%, transparent);
  /* A rim of light on top, a wide soft shadow (ADR-0173). */
  box-shadow: var(--ds-elevation-map-glass);
  pointer-events: none;
  animation: ds-map-hover-card-in var(--ds-motion-duration-quick) var(--ds-motion-easing-default)
    var(--ds-motion-duration-quick) both;
}

@keyframes ds-map-hover-card-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .ds-map-hover-card {
    animation: none;
  }
}

/* No hover on a touch screen: nothing to follow. */
@media (hover: none) {
  .ds-map-hover-card {
    display: none;
  }
}

.ds-map-hover-card__head {
  display: flex;
  align-items: center;
  gap: var(--ds-spacing-md);
  min-width: 0;
}

.ds-map-hover-card__title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: var(--ds-font-label-md-strong);
  color: var(--ds-text-strong);
}

.ds-map-hover-card__status {
  flex: none;
}

.ds-map-hover-card__meta {
  margin: 0;
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
}

.ds-map-hover-card__value {
  margin: 0;
  font: var(--ds-font-heading-sm);
  color: var(--ds-text-strong);
}

.ds-map-hover-card__value {
  font-variant-numeric: tabular-nums;
}

.ds-map-hover-card__unit {
  margin-inline-start: var(--ds-spacing-xs);
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
}

/* Less transparency asked for: the same surface, opaque, nothing blurred (ADR-0172). */
@media (prefers-reduced-transparency: reduce) {
  .ds-map-hover-card {
    border-color: var(--ds-border-subtle);
    background: var(--ds-bg-default);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    --on-glass-raised: var(--ds-bg-default);
    --on-glass-sunk: var(--ds-bg-neutral-subtle);
  }
}
</style>
