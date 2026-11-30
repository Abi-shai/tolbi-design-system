<script setup lang="ts">
import { computed } from 'vue'
import { FileGlyph, type FileGlyphFormat } from '../FileGlyph'
import { Table, type TableColumn } from '../Table'
import ReportSection from './ReportSection.vue'

/**
 * A report's annexes (ADR-0253) — **the list of the files** that go with it:
 * the format's glyph (`FileGlyph`), the name, what it holds, and a **short
 * fingerprint** — the hash's first characters, enough for a reader to check
 * the file in hand is the one the report cites. A numbered `ReportSection`
 * holding a `Table` (ADR-0001), so the paper's rules come with it.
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
  fileLabel?: string
  descriptionLabel?: string
  fingerprintLabel?: string
  /** How many characters of the hash are printed. */
  fingerprintLength?: number
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Annexes',
  fileLabel: 'Fichier',
  descriptionLabel: 'Contenu',
  fingerprintLabel: 'Empreinte',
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

const hasFingerprint = computed(() => props.files.some(f => f.fingerprint))

const FINGERPRINT_WIDTH = '7rem' // token-lint-disable no-literal-dimension-js — eight characters of code and the cell's inset, a rule of the component, not layout rhythm

const columns = computed<TableColumn[]>(() => [
  { key: 'name', label: props.fileLabel, width: '40%' },
  { key: 'description', label: props.descriptionLabel },
  ...(hasFingerprint.value ? [{ key: 'fingerprint', label: props.fingerprintLabel, width: FINGERPRINT_WIDTH }] : []),
])

const rows = computed(() =>
  props.files.map((f, i) => ({
    id: i,
    name: f.name,
    format: formatOf(f),
    description: f.description ?? '',
    fingerprint: f.fingerprint ? f.fingerprint.slice(0, props.fingerprintLength) : '',
  })),
)
</script>

<template>
  <ReportSection v-if="files.length" :title="title">
    <Table :columns="columns" :rows="rows" density="compact" print>
      <template #cell-name="{ row }">
        <span class="ds-report-annexes__file">
          <FileGlyph :format="(row.format as FileGlyphFormat)" :size="16" />
          <span class="ds-report-annexes__name">{{ row.name }}</span>
        </span>
      </template>
      <template #cell-fingerprint="{ value }">
        <code class="ds-report-annexes__fingerprint">{{ value }}</code>
      </template>
    </Table>
  </ReportSection>
</template>

<style scoped>
.ds-report-annexes__file {
  display: flex;
  align-items: flex-start;
  gap: var(--ds-spacing-sm);
  min-width: 0;
}

/* The glyph on the name's first line, the name wrapping under itself. */
.ds-report-annexes__file :deep(svg) {
  flex: none;
  margin-top: var(--ds-spacing-xxs);
}

/* A file's name is one word to the eye, broken anywhere rather than overflowing. */
.ds-report-annexes__name {
  min-width: 0;
  font: var(--ds-font-body-sm);
  color: var(--ds-text-strong);
  overflow-wrap: anywhere;
}

.ds-report-annexes__fingerprint {
  font: var(--ds-font-code-md);
  color: var(--ds-text-subtle);
}
</style>
