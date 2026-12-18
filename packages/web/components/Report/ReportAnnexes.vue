<script setup lang="ts">
import { computed } from 'vue'
import { FileGlyph, type FileGlyphFormat } from '../FileGlyph'
import ReportBlock from './ReportBlock.vue'
import ReportSection from './ReportSection.vue'

/**
 * A report's annexes (ADR-0253) — **the list of the files** that go with it:
 * the format's glyph (`FileGlyph`), the name, what it holds, and a **short
 * fingerprint** — the hash's first characters, enough for a reader to check
 * the file in hand is the one the report cites. A chapter of the report
 * (ADR-0254): its band, then one block — each file a row, the glyph at 32, the
 * name and what it holds under it, the fingerprint at the end in the mono
 * face, hairlines between rows. A row never cuts a name: it wraps.
 *
 * **No files, no section**: an empty « Annexes » says nothing a reader needs.
 * The format is read from the name's extension unless given (`points` cannot
 * be: a GeoJSON of points is a `.geojson` like any other).
 */
export interface ReportAnnexFile {
  name: string
  /** What the file holds — « Les 40 points du projet ». */
  description?: string
  format?: FileGlyphFormat
  /** The file's hash, whole — only its first characters are printed. */
  fingerprint?: string
}

interface Props {
  files: ReportAnnexFile[]
  title?: string
  /** The chapter's sentence, in its band. */
  summary?: string
  /** The block's caption. */
  caption?: string
  /** Under the block: what the fingerprint is. */
  fingerprintNote?: string
  /** `false`: a sub-section, not a chapter. */
  chapter?: boolean
  /** How many characters of the hash are printed. */
  fingerprintLength?: number
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Annexes',
  summary: undefined,
  caption: 'Les fichiers joints au rapport',
  fingerprintNote: 'Empreinte : les 8 premiers caractères du SHA-256 de chaque fichier.',
  chapter: true,
  fingerprintLength: 8,
})

const BY_EXTENSION: Record<string, FileGlyphFormat> = {
  pdf: 'pdf',
  doc: 'doc',
  docx: 'doc',
  odt: 'doc',
  csv: 'csv',
  xls: 'csv',
  xlsx: 'csv',
  json: 'json',
  geojson: 'geo',
  shp: 'geo',
  gpkg: 'geo',
  kml: 'kml',
  kmz: 'kml',
}

const formatOf = (f: ReportAnnexFile): FileGlyphFormat =>
  f.format ?? BY_EXTENSION[f.name.split('.').pop()?.toLowerCase() ?? ''] ?? 'file'

const rows = computed(() =>
  props.files.map(f => ({
    name: f.name,
    format: formatOf(f),
    description: f.description ?? '',
    fingerprint: f.fingerprint ? f.fingerprint.slice(0, props.fingerprintLength) : '',
  })),
)
const hasFingerprint = computed(() => rows.value.some(r => r.fingerprint))
</script>

<template>
  <ReportSection v-if="files.length" :title="title" :summary="summary" :chapter="chapter">
    <ReportBlock :caption="caption" :source="hasFingerprint ? fingerprintNote : undefined">
      <ul class="ds-report-annexes">
        <li v-for="r in rows" :key="r.name" class="ds-report-annexes__file">
          <FileGlyph :format="r.format" :size="32" class="ds-report-annexes__glyph" />
          <span class="ds-report-annexes__text">
            <span class="ds-report-annexes__name">{{ r.name }}</span>
            <span v-if="r.description" class="ds-report-annexes__description">{{ r.description }}</span>
          </span>
          <code v-if="r.fingerprint" class="ds-report-annexes__fingerprint">{{ r.fingerprint }}</code>
        </li>
      </ul>
    </ReportBlock>
  </ReportSection>
</template>

<style scoped>
.ds-report-annexes {
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Glyph, name over what it holds, fingerprint at the end. */
.ds-report-annexes__file {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  column-gap: var(--ds-spacing-lg);
  padding-block: var(--ds-spacing-md);
  break-inside: avoid;
}

.ds-report-annexes__file + .ds-report-annexes__file {
  border-top: var(--ds-border-width-default) solid var(--ds-border-subtle);
}

.ds-report-annexes__glyph {
  flex: none;
}

.ds-report-annexes__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

/* A file's name is one word to the eye: broken anywhere rather than cut. */
.ds-report-annexes__name {
  font: var(--ds-font-label-md-strong);
  color: var(--ds-text-strong);
  overflow-wrap: anywhere;
}

.ds-report-annexes__description {
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
}

.ds-report-annexes__fingerprint {
  font: var(--ds-font-code-md);
  color: var(--ds-text-subtlest);
}
</style>
