<script setup lang="ts">
import { computed } from 'vue'
import { Icon } from '../Icon'
import { Skeleton } from '../Skeleton'

export type MetricTrend = 'up' | 'down' | 'flat'
/**
 * Which way is good (ADR-0253). The arrow says the **direction**, the colour
 * says the **sense**: « parcelles en alerte ↑ » is bad news going up, « émissions
 * ↓ » good news going down. `neutral` — a change that is neither — keeps the
 * arrow and gives no verdict.
 */
export type MetricPolarity = 'higher-is-better' | 'lower-is-better' | 'neutral'
/**
 * `lg` is also the one figure a door is about (ADR-0234): ADR-0231's `xl`
 * (`metric-2xl`, 48) was withdrawn the same day — the figure dominated its
 * block, and the product went the other way.
 */
export type MetricSize = 'sm' | 'md' | 'lg'

interface Props {
  /** Omitted when the block it sits in already names it — a `SectionCard`'s title (ADR-0097). */
  label?: string
  /**
   * `null` or absent: **not measured** — « — » in the figure's type and the
   * receding ink, the unit and the change dropped, read as `absentLabel`
   * (ADR-0105). Say why in `caption` (« Capteur hors service en 2025 »).
   */
  value?: string | null
  /** Unit shown after the value at a smaller size — `t/ha`, `%`, `ha`. */
  unit?: string
  /** Signed change, e.g. `+12 %`. Rendered next to the value. */
  delta?: string
  /**
   * Direction of the change. Drives the colour AND the arrow, so the meaning
   * survives for anyone who cannot separate the two hues.
   */
  trend?: MetricTrend
  /** Which way is good — picks the change's colour, the arrow staying the direction's. */
  polarity?: MetricPolarity
  size?: MetricSize
  /** What the figure counts, under it — « pour tous les modules » (ADR-0231). */
  caption?: string
  /** The figure is on its way: a placeholder in its place, the unit and caption kept. */
  loading?: boolean
  /** Read in the dash's place — the eye sees « — ». */
  absentLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  value: null,
  trend: 'flat',
  polarity: 'higher-is-better',
  absentLabel: 'non mesuré',
  size: 'md',
  caption: undefined,
  loading: false,
})

const arrow = computed(() =>
  props.trend === 'up' ? 'trending-up' : props.trend === 'down' ? 'trending-down' : 'minus',
)

/* A figure not measured is a dash, never a number to make strong. A placeholder
   for « loading » is another state: the value is on its way. */
const absent = computed(() => !props.loading && (props.value === null || props.value === ''))

/*
  The verdict is the polarity's, the arrow the trend's (ADR-0253). Until 0.186
  the colour followed the direction — « parcelles en alerte ↑ » printed green.
*/
const verdict = computed<'good' | 'bad' | 'none'>(() => {
  if (props.trend === 'flat' || props.polarity === 'neutral') return 'none'
  const up = props.trend === 'up'
  return up === (props.polarity === 'higher-is-better') ? 'good' : 'bad'
})
</script>

<template>
  <div class="ds-metric" :class="`ds-metric--${size}`">
    <span v-if="label" class="ds-metric__label">{{ label }}</span>

    <div class="ds-metric__row">
      <span class="ds-metric__value">
        <span v-if="absent" class="ds-metric__number ds-metric__absent"><span aria-hidden="true">—</span><span class="ds-metric__hidden">{{ absentLabel }}</span></span>
        <template v-else>
          <span class="ds-metric__number"><Skeleton v-if="loading" width="3.5em" class="ds-metric__pending" /><template v-else>{{ value }}</template></span><span v-if="unit" class="ds-metric__unit">{{ unit }}</span>
        </template>
      </span>

      <span
        v-if="delta && !absent"
        class="ds-metric__delta"
        :class="`ds-metric__delta--${verdict}`"
      >
        <Icon :name="arrow" :size="16" />
        {{ delta }}
      </span>
    </div>

    <span v-if="caption" class="ds-metric__caption">{{ caption }}</span>
  </div>
</template>

<style scoped>
.ds-metric {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-xs);
  min-width: 0;
  font-family: var(--ds-typography-font-family-poppins);
}

.ds-metric__label {
  font: var(--ds-font-label-md);
  color: var(--ds-text-subtle);
}

.ds-metric__row {
  display: flex;
  align-items: baseline;
  gap: var(--ds-spacing-md);
  flex-wrap: wrap;
}

.ds-metric__value {
  font: var(--ds-font-metric-lg);
  letter-spacing: var(--ds-letter-spacing-metric-lg);
  color: var(--ds-text-strong);
}

.ds-metric__value {
  /* Digits must not jitter as a value updates. */
  font-variant-numeric: tabular-nums;
}

/* A number never breaks inside: « 28 940 » is one word to the eye, and its
   French thin space is a breaking one (ADR-0131). If a figure and its unit
   cannot share the line, the unit is what moves, never half the number. */
.ds-metric__number,
.ds-metric__unit {
  white-space: nowrap;
}

/* The unit is set by its figure, and the figures did not grow (ADR-0144): so
   it holds its 14px by taking the role a step down — at 16 « 28 940 tCO2e »
   ran 2px out of a 2 × 2 tile in a reading panel. */
.ds-metric__unit {
  margin-left: 0.25em;
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
}

.ds-metric__unit {
  line-height: 1;
}

.ds-metric__delta {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-spacing-xxs);
  font: var(--ds-font-label-md);
}

.ds-metric__delta {
  font-variant-numeric: tabular-nums;
}

/* The colour is the verdict, not the direction (ADR-0253). No verdict takes
   `text-subtle`: `subtlest` is 3.13:1 in dark, under AA for a figure. */
.ds-metric__delta--good { color: var(--ds-text-success); }
.ds-metric__delta--bad  { color: var(--ds-text-error); }
.ds-metric__delta--none { color: var(--ds-text-subtle); }

/* Not measured: the dash in the figure's own type, receding (ADR-0105). */
.ds-metric__absent { color: var(--ds-text-subtlest); }

/* Visually hidden, still read — never display:none. */
.ds-metric__hidden {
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

/* ── Sizes ────────────────────────────────────────────────────────── */
.ds-metric--sm .ds-metric__value {
  font: var(--ds-font-heading-lg);
}
.ds-metric--lg .ds-metric__value { font: var(--ds-font-metric-xl); letter-spacing: var(--ds-letter-spacing-metric-xl); }
/* The unit grows with its figure (ADR-0132): 14px beside 40 read as a footnote.
   16px, held by a role a step down since ADR-0144 (body-lg went to 18). */
.ds-metric--lg .ds-metric__unit { font: var(--ds-font-body-md); }

.ds-metric--lg .ds-metric__unit {
  line-height: 1;
}

.ds-metric__caption {
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
}

/* The placeholder sits on the figure's line, as wide as a few digits. */
.ds-metric__pending {
  display: inline-block;
  vertical-align: middle;
}

/*
 * Deliberately no brand-surface variant. The metric is only supported on the
 * default surface, which makes the bad pairing impossible by construction
 * rather than something the caller has to remember to opt out of (ADR-0006).
 */
</style>
