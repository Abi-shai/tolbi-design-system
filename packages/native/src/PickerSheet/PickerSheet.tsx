import { useMemo, useState, type ReactNode } from 'react'
import { View } from 'react-native'
import { BottomSheet } from '../BottomSheet/BottomSheet'
import { EmptyState } from '../EmptyState/EmptyState'
import { ListGroup } from '../ListGroup/ListGroup'
import { ListItem } from '../ListItem/ListItem'
import { SearchField } from '../SearchField/SearchField'
import { SectionHeader } from '../SectionHeader/SectionHeader'
import { useTheme } from '../theme/ThemeProvider'

export interface PickerSheetOption {
  value: string
  label: string
  /** A short value at the row's end (« +221 »). */
  detail?: string
  /** The object itself, at its size: a `Flag`, an `Avatar`. */
  leading?: ReactNode
  /** Other words the search finds it by (a country's code, an old name). */
  keywords?: string[]
}

export interface PickerSheetSection {
  /** As a sentence (« Pays fréquents ») — `SectionHeader` sets the capitals. */
  title: string
  options: PickerSheetOption[]
}

export interface PickerSheetProps {
  visible: boolean
  onClose: () => void
  title: string
  /** The frequent choices first, then all of them. A value may sit in both: it is shown once, in the first. */
  sections: PickerSheetSection[]
  value?: string
  /** Choosing applies and closes: `onChange` then `onClose`. */
  onChange: (value: string) => void
  /** Absent = no search (a short list). */
  searchPlaceholder?: string
  /** The results' header (« 4 résultats »). */
  resultsLabel?: (count: number) => string
  noResultsLabel?: string
  noResultsDescription?: string
  closeLabel?: string
  /** `BottomSheet`'s: unset, read from the app's `SafeAreaProvider`. */
  bottomInset?: number
  testID?: string
}

/** Accents and capitals aside: « senegal » finds « Sénégal ». */
const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()

/**
 * A list to choose one thing from, in a sheet (Figma « Feuille de choix » 154:695) — Material 3's
 * « bottom sheet » holding a list, HIG's sheet with a « search field ». Nothing drawn here: it is
 * `BottomSheet` (`tall`, no footer — the touch applies), `SearchField`, `SectionHeader`, and
 * `ListGroup`s of `ListItem end="check"`.
 *
 * The **current choice is checked and moved to the head** of the first section, so it is in view on
 * opening; the frequent choices follow, then everything. A search (accents and capitals aside, on
 * the label, the detail and the keywords) replaces the sections by one, « N résultats »; nothing found
 * is the block's empty state. Choosing calls `onChange`, then `onClose`: a sheet of choices has no
 * « Valider ».
 */
export function PickerSheet({
  visible,
  onClose,
  title,
  sections,
  value,
  onChange,
  searchPlaceholder,
  resultsLabel = (n) => `${n} résultat${n > 1 ? 's' : ''}`,
  noResultsLabel = 'Aucun résultat',
  noResultsDescription,
  closeLabel,
  bottomInset,
  testID,
}: PickerSheetProps) {
  const { spacing } = useTheme()
  const [query, setQuery] = useState('')
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)

  const ordered = useMemo(() => {
    const seen = new Set<string>()
    const current = sections.flatMap((s) => s.options).find((o) => o.value === value)
    return sections
      .map((section, i) => {
        const options = section.options.filter((o) => o.value !== value && !seen.has(o.value))
        options.forEach((o) => seen.add(o.value))
        return { title: section.title, options: i === 0 && current ? [current, ...options] : options }
      })
      .filter((s) => s.options.length > 0)
  }, [sections, value])

  const q = fold(query)
  const results = useMemo(() => {
    if (!q) return null
    return ordered
      .flatMap((s) => s.options)
      .filter((o) => [o.label, o.detail ?? '', ...(o.keywords ?? [])].some((w) => fold(w).includes(q)))
  }, [ordered, q])

  const choose = (next: string) => {
    onChange(next)
    onClose()
  }

  const rows = (options: PickerSheetOption[]) => (
    <ListGroup>
      {options.map((o) => (
        <ListItem
          key={o.value}
          title={o.label}
          detail={o.detail}
          leading={o.leading}
          end="check"
          selected={o.value === value}
          onPress={() => choose(o.value)}
          testID={id(`option-${o.value}`)}
        />
      ))}
    </ListGroup>
  )

  const close = () => {
    setQuery('')
    onClose()
  }

  return (
    <BottomSheet visible={visible} onClose={close} title={title} height="tall" closeLabel={closeLabel} bottomInset={bottomInset} testID={testID}>
      <View style={{ gap: spacing.md }}>
        {searchPlaceholder ? <SearchField placeholder={searchPlaceholder} value={query} onChangeText={setQuery} testID={id('search')} /> : null}
        {results ? (
          results.length > 0 ? (
            <View>
              <SectionHeader title={resultsLabel(results.length)} testID={id('results')} />
              {rows(results)}
            </View>
          ) : (
            <EmptyState variant="block" icon="search" title={noResultsLabel} description={noResultsDescription} testID={id('empty')} />
          )
        ) : (
          ordered.map((s) => (
            <View key={s.title}>
              <SectionHeader title={s.title} />
              {rows(s.options)}
            </View>
          ))
        )}
      </View>
    </BottomSheet>
  )
}
