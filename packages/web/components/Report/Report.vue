<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, toRef, useSlots, watch } from 'vue'
import { Badge, type BadgeTone } from '../Badge'
import { Button } from '../Button'
import { Logo } from '../Logo'
import type { ModuleName } from '../ModuleIcon'
import { REPORT_STATUS, cssString, provideReport, type ReportStatus } from './context'

/**
 * A document that prints (ADR-0089, track A) — the DDS first, the dMRV, Scan
 * and Baseline reports after: sober, as the official DDS is. A head of one
 * line (the mark, the status), the title and its reference, then the
 * product's sections (`ReportSection`, numbered by themselves), its
 * `DetailRow`s, `Table`s and figures, and at the end the declaration and its
 * signature (`ReportSignature`, Annex II).
 *
 * **On paper**: A4 portrait, 20mm margins, its own page type (`ds-report`), so
 * printing anything else in the product is left as it was. From the second
 * page a running head (title · reference, date) and, on every page, a running
 * foot (`footer`, « Page n sur N ») — CSS margin boxes, Chrome 131 and later;
 * Firefox and Safari print the document without them. A section's title never
 * ends a page, a table row and the signature are never cut, a table's head
 * repeats, and a badge keeps its colour (`print-color-adjust`).
 *
 * **On screen**: the sheet on the page's recessed ground, A4 wide, and a
 * « Imprimer » button above it that the paper does not show. The PDF is the
 * browser's (« Enregistrer en PDF », tagged since Chrome 85) or the product's
 * server's — not the package's.
 *
 * Print it from a view that holds it alone, or hide the app around it in
 * print: the page prints what it holds.
 *
 * **The status is a closed list** (ADR-0253): `provisional`, `final`,
 * `submitted`, `validated`, `rejected` — the word picks the tone. Past six
 * pages a `#cover` (`ReportCover`) takes the head's place on a page of its own.
 * The running head holds **one line**: a long title is cut with « … ».
 * Inside a report every block takes its printed form (`Table`, `ChartFrame`,
 * `Callout`, `StatTile`), and `ReportToc` reads the sections.
 *
 * **A document, not a product** (ADR-0254): nothing reacts — no button, no
 * hover, no tooltip, no raised surface. The brand opens it — the cover (the
 * project's zone on the Tolbi basemap over the green), the contents' green
 * column, each chapter's green band — and the paper carries the data: every
 * data block on its grey panel (`ReportBlock`), its caption above, its source
 * below, one spacing scale. The running head (title, reference) and foot (the
 * Tolbi lockup, the date, the folio) frame every other page.
 */
interface Props {
  title: string
  /** « DDR-SN-2026-0142 » — written under the title and in the running head. */
  reference?: string
  /** « 27 oct. 2026 » — written under the title and in the running head. */
  date?: string
  /** The document's state, from a closed list: it picks the word and the tone (ADR-0253). */
  status?: ReportStatus
  /** The word, when the document's gender or language asks for another — « Déposée », « Available ». The tone stays the status'. */
  statusLabel?: string
  /** @deprecated 0.193 — the status picks its tone. Read only for a status outside the list. */
  statusTone?: BadgeTone
  /** The module the report belongs to — its mark on the cover and the contents (ADR-0254). */
  module?: ModuleName
  /** The words after the lockup in the running foot. Absent: « édité le {date} ». */
  footer?: string
  /** « édité le » — the foot's default, before the date. */
  issuedLabel?: string
  pageLabel?: string
  ofLabel?: string
  printLabel?: string
  /**
   * The « Imprimer » button above the sheet. **Off by default** (ADR-0254): a
   * report is a static document — the product downloads it, the sheet holds no
   * control.
   */
  printable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  reference: undefined,
  date: undefined,
  status: undefined,
  statusLabel: undefined,
  statusTone: 'neutral',
  module: undefined,
  footer: undefined,
  issuedLabel: 'édité le',
  pageLabel: 'Page',
  ofLabel: 'sur',
  printLabel: 'Imprimer',
  printable: false,
})

const meta = computed(() => [props.reference, props.date].filter(Boolean).join(' · '))

/*
  A status outside the list (a string from before 0.193) still prints, with the
  tone it was given — the type no longer offers it.
*/
const statusShown = computed(() => {
  if (!props.status) return null
  const known = REPORT_STATUS[props.status as ReportStatus]
  return known
    ? { label: props.statusLabel ?? known.label, tone: known.tone }
    : { label: props.statusLabel ?? String(props.status), tone: props.statusTone }
})

provideReport(toRef(props, 'title'), statusShown, toRef(props, 'module'))

const slots = useSlots()
const hasCover = computed(() => !!slots.cover)

/*
  The paper's margin boxes read custom properties from the document's root —
  not from this component — so the running texts are set there while the
  report is shown, as CSS strings, and taken back when it goes.

  ADR-0254: the head is the title (left, cut to one line) and the reference
  (right, whole); the foot is the Tolbi lockup and « édité le {date} » (left)
  and the folio « 08 / 10 » (right). A margin box prints no component, so the
  lockup is an image composed from `Logo`'s own files (`npm run report-mark`).
*/
const VARS = ['--ds-report-head', '--ds-report-reference', '--ds-report-foot', '--ds-report-folio'] as const

const MM = 96 / 25.4
const PAGE_WIDTH = 170 * MM
const HEAD_GAP = 8 * MM

function fitOneLine(text: string, room: number, font: string): string {
  const ctx = document.createElement('canvas').getContext('2d')
  if (!ctx || !font) return text
  ctx.font = font
  if (ctx.measureText(text).width <= room) return text
  let lo = 0
  let hi = text.length
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2)
    if (ctx.measureText(`${text.slice(0, mid).trimEnd()}…`).width <= room) lo = mid
    else hi = mid - 1
  }
  return `${text.slice(0, lo).trimEnd()}…`
}

/* A token's value, read off a probe: the margin boxes and the lockup image need
   resolved values, a custom property does not reach inside an image. */
function probe(style: Partial<CSSStyleDeclaration>, read: (c: CSSStyleDeclaration) => string): string {
  const el = document.createElement('span')
  Object.assign(el.style, style)
  document.body.appendChild(el)
  const value = read(getComputedStyle(el))
  el.remove()
  return value
}

/* The title gives first, the reference stays whole: the reference is the line's anchor. */
function runningHead(): string {
  const font = probe({ font: 'var(--ds-font-body-sm)' }, c => c.font)
  const ctx = document.createElement('canvas').getContext('2d')
  if (!ctx || !font) return props.title
  ctx.font = font
  const reference = props.reference ? ctx.measureText(props.reference).width + HEAD_GAP : 0
  return fitOneLine(props.title, PAGE_WIDTH - reference, font)
}

function setRunning() {
  const root = document.documentElement.style
  const words = props.footer ?? (props.date ? `${props.issuedLabel} ${props.date}` : '')
  const values: Record<(typeof VARS)[number], string> = {
    '--ds-report-head': cssString(runningHead()),
    '--ds-report-reference': cssString(props.reference),
    '--ds-report-foot': cssString(words),
    '--ds-report-folio': 'counter(page, decimal-leading-zero) " / " counter(pages, decimal-leading-zero)',
  }
  for (const name of VARS) {
    if (values[name]) root.setProperty(name, values[name])
    else root.removeProperty(name)
  }
}

onMounted(() => {
  setRunning()
  document.fonts?.ready.then(setRunning)
})
watch(() => [props.title, props.reference, props.date, props.footer, props.issuedLabel], setRunning)
onBeforeUnmount(() => { for (const name of VARS) document.documentElement.style.removeProperty(name) })

function print() {
  window.print()
}
</script>

<template>
  <div class="ds-report-preview">
    <div v-if="printable" class="ds-report__toolbar">
      <Button variant="secondary-gray" size="sm" icon-leading="printer" :label="printLabel" @click="print" />
    </div>
    <article class="ds-report">
      <!-- Loads the folio's font: a margin box alone does not. Out of flow, so it opens no page. -->
      <span class="ds-report__folio-font" aria-hidden="true">0123456789 /</span>
      <!-- Past six pages, the cover takes the head's place, on a page of its own. -->
      <slot name="cover" />
      <header v-if="!hasCover || $slots.summary" class="ds-report__head">
        <template v-if="!hasCover">
          <div class="ds-report__brand">
            <Logo :size="24" />
            <Badge v-if="statusShown" :label="statusShown.label" :tone="statusShown.tone" size="md" class="ds-report__status" />
          </div>
          <div class="ds-report__heading">
            <h1 class="ds-report__title">{{ title }}</h1>
            <p v-if="meta" class="ds-report__meta">{{ meta }}</p>
          </div>
        </template>
        <slot name="summary" />
      </header>
      <slot />
    </article>
  </div>
</template>

<style scoped>
/* On screen: the sheet on the recessed ground, A4 wide. */
.ds-report-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ds-spacing-xl);
  padding: var(--ds-spacing-3xl);
  background: var(--ds-bg-neutral);
}

.ds-report__toolbar {
  display: flex;
  justify-content: flex-end;
  width: 100%;
  max-width: 210mm;
}

.ds-report {
  counter-reset: ds-report-section ds-report-figure ds-report-equation;
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-3xl);
  box-sizing: border-box;
  width: 100%;
  max-width: 210mm;
  min-height: 297mm;
  padding: 20mm;
  border: var(--ds-border-width-default) solid var(--ds-border-subtle);
  background: var(--ds-bg-default);
  box-shadow: var(--ds-elevation-raised);
  color: var(--ds-text-default);
  font: var(--ds-font-body-md);
}

.ds-report__head {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-xl);
}

.ds-report__brand {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ds-report__heading {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-xs);
}

.ds-report__title {
  margin: 0;
  font: var(--ds-font-heading-md);
  color: var(--ds-text-strong);
}

.ds-report__meta {
  margin: 0;
  font: var(--ds-font-body-sm);
  color: var(--ds-text-subtle);
}

/* On paper, the sheet is the paper: no ground, frame, shadow or screen margin
   (the page's 20mm take their place), and no button. Here, in the scoped
   block, or the screen's own rules would outweigh them. */
@media print {
  .ds-report-preview {
    display: block;
    padding: 0;
    background: none;
  }

  .ds-report__toolbar {
    display: none;
  }

  /* Block flow on paper: a flex column laid across pages of different widths
     (the cover's and a chapter's 210mm, the others' 170mm) was laid out at the
     widest, and every page shrunk to fit it (measured: 0.81). */
  .ds-report {
    display: block;
    max-width: none;
    min-height: 0;
    padding: 0;
    border: 0;
    box-shadow: none;
  }

  .ds-report > * + * {
    margin-top: var(--ds-spacing-3xl);
  }
}
</style>

<style src="./folio-font.css"></style>

<style src="./report-mark.css"></style>

<style>
/*
  On paper (ADR-0089). Unscoped: `@page` and the margin boxes have no element
  to scope, and the rules below must reach the product's tables and figures
  inside the report. The page type keeps every other printout as it was.
*/
/*
  The page type is named on the article's children, never on the article: a
  cover is then the first box of the first page with no named ancestor. Named
  on the article, Chromium 143 laid page 1 out on `ds-report`'s 170 × 257mm
  area and painted it on the cover's bare A4 — the cover 81 % wide, its title
  thrown onto page 2. Zero specificity, so the cover, the contents and a
  chapter keep their own.
*/
:where(.ds-report) > * {
  page: ds-report;
}

.ds-report__folio-font {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  font-family: 'Tolbi Folio', var(--ds-typography-font-family-poppins);
}

/*
  The running head and foot (ADR-0254): a hairline between each and the page —
  the head on a rule under it, 12px of air, the foot on a rule over it, 24px of
  air, so the lockup (taller than the words) stands 15px clear of it.
  The folio says where one is first: the current page in SemiBold, the
  count in Regular. A margin box takes one font, and Chrome drops one whose
  counter has a style of our own, so the weights come from the font: « Tolbi
  Folio » (generated, `folio-font.css`) draws digits SemiBold, and Regular after
  « / ». A font used only in a margin box is not loaded before printing, so the
  report sets one line in it, out of sight (`ds-report__folio-font`).
*/
@page ds-report {
  size: A4;
  margin: 20mm;

  @top-left {
    content: var(--ds-report-head);
    font: var(--ds-font-body-sm);
    color: var(--ds-text-subtle);
    white-space: nowrap;
    vertical-align: bottom;
    padding-bottom: var(--ds-spacing-lg);
    border-bottom: var(--ds-border-width-default) solid var(--ds-border-default);
  }

  @top-right {
    content: var(--ds-report-reference);
    font: var(--ds-font-body-sm);
    color: var(--ds-text-subtle);
    vertical-align: bottom;
    padding-bottom: var(--ds-spacing-lg);
    border-bottom: var(--ds-border-width-default) solid var(--ds-border-default);
  }

  @bottom-left {
    content: var(--ds-report-foot);
    font: var(--ds-font-body-sm);
    color: var(--ds-text-subtle);
    vertical-align: top;
    padding-top: var(--ds-spacing-3xl);
    border-top: var(--ds-border-width-default) solid var(--ds-border-default);
  }

  @bottom-right {
    content: var(--ds-report-folio);
    /* The role's axes one by one, never `font:` + `font-family`: a page exported
       through the CSSOM (the product's `renderReport`) empties every longhand of a
       `font: var()` shorthand that a longhand follows — the folio printed at 16px. */
    font-size: var(--ds-font-size-label-md);
    line-height: var(--ds-line-height-label-md);
    font-weight: var(--ds-font-weight-label-md);
    letter-spacing: var(--ds-letter-spacing-label-md);
    font-family: 'Tolbi Folio', var(--ds-typography-font-family-poppins);
    color: var(--ds-text-strong);
    white-space: nowrap;
    vertical-align: top;
    padding-top: var(--ds-spacing-3xl);
    border-top: var(--ds-border-width-default) solid var(--ds-border-default);
  }
}

/* Without a cover, the first page carries the document's own head: no running head over it. */
@page ds-report:first {
  @top-left { content: none; border: 0; }
  @top-right { content: none; border: 0; }
}

/*
  A chapter's opening page (ADR-0254): the band reaches the paper's edges and
  takes the running head's place, so the page has no top or side margin; the
  foot keeps its 20mm, its boxes pulled in to the text column.
*/
@page ds-report-chapter {
  size: A4;
  margin: 0 0 20mm;

  @bottom-left {
    content: var(--ds-report-foot);
    font: var(--ds-font-body-sm);
    color: var(--ds-text-subtle);
    vertical-align: top;
    margin-left: 20mm;
    padding-top: var(--ds-spacing-3xl);
    border-top: var(--ds-border-width-default) solid var(--ds-border-default);
  }

  @bottom-right {
    content: var(--ds-report-folio);
    /* The role's axes one by one, never `font:` + `font-family`: a page exported
       through the CSSOM (the product's `renderReport`) empties every longhand of a
       `font: var()` shorthand that a longhand follows — the folio printed at 16px. */
    font-size: var(--ds-font-size-label-md);
    line-height: var(--ds-line-height-label-md);
    font-weight: var(--ds-font-weight-label-md);
    letter-spacing: var(--ds-letter-spacing-label-md);
    font-family: 'Tolbi Folio', var(--ds-typography-font-family-poppins);
    color: var(--ds-text-strong);
    white-space: nowrap;
    vertical-align: top;
    margin-right: 20mm;
    padding-top: var(--ds-spacing-3xl);
    border-top: var(--ds-border-width-default) solid var(--ds-border-default);
  }
}

@media print {
  /* A status prints in its colour; browsers drop backgrounds otherwise. */
  .ds-report .ds-badge {
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }

  .ds-report tr,
  .ds-report figure,
  .ds-report img,
  .ds-report-signature {
    break-inside: avoid;
  }

  .ds-report thead {
    display: table-header-group;
  }

  /* On paper a cut cell is a lost figure: a table's text wraps instead of
     ending in an ellipsis. Three classes, to outweigh the table's own two. */
  .ds-report .ds-table .ds-table__cell-text,
  .ds-report .ds-table .ds-table__th-label,
  .ds-report .ds-table .ds-table__th {
    overflow: visible;
    text-overflow: clip;
    white-space: normal;
  }
}
</style>
