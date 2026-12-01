<script setup lang="ts">
import { ref, watch } from 'vue'
import ReportBlock from './ReportBlock.vue'
import ReportKey, { type ReportKeyRamp } from './ReportKey.vue'

/**
 * An image of a report (ADR-0253, ADR-0254) — a raster that **codes a
 * measure**, a photograph, a chart exported as an image: full width, its ratio
 * kept, in a `ReportBlock` (its caption above, one sentence; its source below).
 *
 * When the image codes a measure, its **scale is under the image, on one
 * line** (`scale`: the ramp and its two bounds, with its title) — where a
 * `ReportMap`'s key is, so a picture is never covered. **An image that is not
 * there is said**, never an empty frame: no `src`, or an image that fails,
 * draws the frame at its ratio with a card in its middle — what is missing, why. For parcels on a
 * basemap, `ReportMap` draws their outlines under that message instead.
 */
export interface ReportFigureScale extends ReportKeyRamp {
  /** The scale's title — « Rendement (t/ha) ». */
  title?: string
}

interface Props {
  /** One sentence: what the image shows. */
  caption: string
  source?: string
  src?: string
  /** The image's text alternative; absent, the caption names it. */
  alt?: string
  /** The frame's ratio when there is nothing to keep one — `16 / 9`. */
  ratio?: string
  scale?: ReportFigureScale
  /** Said in the frame when the image is missing or fails. */
  unavailableLabel?: string
  unavailableReason?: string
}

const props = withDefaults(defineProps<Props>(), {
  source: undefined,
  src: undefined,
  alt: undefined,
  ratio: '16 / 9',
  scale: undefined,
  unavailableLabel: 'Image indisponible',
  unavailableReason: undefined,
})

const failed = ref(false)
watch(() => props.src, () => { failed.value = false })
</script>

<template>
  <ReportBlock :caption="caption" :source="source">
    <div class="ds-report-figure" :style="!src || failed ? { aspectRatio: ratio } : undefined">
      <slot v-if="$slots.default" />
      <img
        v-else-if="src && !failed"
        :src="src"
        :alt="alt ?? caption"
        class="ds-report-figure__image"
        @error="failed = true"
      >
      <ReportKey
        v-if="(!src || failed) && !$slots.default"
        class="ds-report-figure__key ds-report-figure__key--centre"
        :message="unavailableLabel"
        :reason="unavailableReason"
      />
    </div>
    <ReportKey
      v-if="scale && src && !failed && !$slots.default"
      line
      :title="scale.title"
      :ramp="scale"
    />
  </ReportBlock>
</template>

<style scoped>
.ds-report-figure {
  position: relative;
  overflow: hidden;
  border-radius: var(--ds-radius-inner-sm);
  background-color: var(--ds-bg-default);
}

.ds-report-figure__image {
  display: block;
  width: 100%;
  height: auto;
}

.ds-report-figure__key--centre {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
</style>
