import { computed, inject, provide, ref, type ComputedRef, type InjectionKey, type Ref } from 'vue'
import type { BadgeTone } from '../Badge'
import type { ModuleName } from '../ModuleIcon'

/**
 * A document's state, from a closed list (ADR-0253) — the word picks the tone,
 * never the caller. Until 0.186 the status was free text with a tone chosen
 * case by case, and one report said « Validée » in green, another in brand.
 */
export type ReportStatus = 'provisional' | 'final' | 'submitted' | 'validated' | 'rejected'

export const REPORT_STATUS: Record<ReportStatus, { label: string; tone: BadgeTone }> = {
  provisional: { label: 'Provisoire', tone: 'warning' },
  final: { label: 'Final', tone: 'neutral' },
  submitted: { label: 'Déposé', tone: 'neutral' },
  validated: { label: 'Validé', tone: 'success' },
  rejected: { label: 'Rejeté', tone: 'error' },
}

/** One section, as the table of contents reads it. */
export interface ReportOutlineEntry {
  id: string
  title: string
  level: 1 | 2
  el: HTMLElement
}

export interface ReportOutlineItem {
  id: string
  title: string
  level: 1 | 2
  /** « 2 », « 2.1 » — the same rule as the sections' own counters. */
  number: string
}

interface ReportContext {
  /** Inside a report, every block takes its printed form by default (ADR-0253). */
  print: true
  title: Ref<string>
  /** The report's module — the cover's and the contents' mark (ADR-0254). */
  module: Ref<ModuleName | undefined>
  status: ComputedRef<{ label: string; tone: BadgeTone } | null>
  outline: ComputedRef<ReportOutlineItem[]>
  register: (entry: Ref<ReportOutlineEntry | null>) => () => void
}

const KEY: InjectionKey<ReportContext> = Symbol('ds-report')

export function provideReport(
  title: Ref<string>,
  status: ComputedRef<{ label: string; tone: BadgeTone } | null>,
  module: Ref<ModuleName | undefined>,
) {
  const entries = ref<Ref<ReportOutlineEntry | null>[]>([])

  /*
    Read in the document's order, not the order the sections mounted in — a
    section shown later (a `v-if`) still takes its place. Numbered by the rule
    the CSS counters apply: a level 1 counts, a level 2 counts inside it.
  */
  const outline = computed<ReportOutlineItem[]>(() => {
    const list = entries.value
      .map(e => e.value)
      .filter((e): e is ReportOutlineEntry => !!e && e.el.isConnected)
      .sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
    let major = 0
    let minor = 0
    return list.map(e => {
      if (e.level === 1) { major += 1; minor = 0 } else minor += 1
      return { id: e.id, title: e.title, level: e.level, number: e.level === 1 ? `${major}` : `${major}.${minor}` }
    })
  })

  const context: ReportContext = {
    print: true,
    title,
    module,
    status,
    outline,
    register(entry) {
      entries.value.push(entry)
      return () => { entries.value = entries.value.filter(e => e !== entry) }
    },
  }
  provide(KEY, context)
  return context
}

/** `null` outside a `Report` — a block used alone keeps its screen form. */
export function useReport(): ReportContext | null {
  return inject(KEY, null)
}

/** A block's `print` prop: declared, it wins; absent, it is the report's. */
export function usePrintForm(prop: () => boolean | undefined) {
  const report = useReport()
  return computed(() => prop() ?? !!report)
}

/** The figure's numbering string, for `content: var(--…)` — a CSS string. */
export const cssString = (s: string | undefined) => (s ? `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"` : '')
