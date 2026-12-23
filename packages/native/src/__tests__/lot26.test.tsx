import type { ReactElement } from 'react'
import { StyleSheet, processColor } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { AvatarStack, DownloadRow, IconButton, ModuleIcon, ProgressRing, StorageGauge, ThemeProvider } from '..'
import type { ColorMode } from '../tokens/native.js'

const flat = (style: unknown) => StyleSheet.flatten(style as never) as Record<string, unknown>
const inMode = (mode: ColorMode, el: ReactElement) => render(<ThemeProvider mode={mode}>{el}</ThemeProvider>)
const node = (id: string) => screen.getByTestId(id, { includeHiddenElements: true })
const style = (id: string) => flat(node(id).props.style)
const paint = (c: string) => ({ type: 0, payload: processColor(c) })
const MODES = ['light', 'dark'] as const
interface Json {
  props: Record<string, unknown>
  children: (Json | string)[] | null
}
/** A host subtree as JSON, found by its testID in the last render. */
const subtree = (testID: string) => {
  const walk = (n: Json | Json[] | string | null): Json | null => {
    if (!n || typeof n === 'string') return null
    if (Array.isArray(n)) return n.map(walk).find(Boolean) ?? null
    if (n.props.testID === testID) return n
    return walk((n.children ?? []) as Json[])
  }
  return JSON.stringify(walk(screen.toJSON() as Json)?.children)
}

/** Figma mobile, Clair / Sombre — what the four pieces bind (734:6622, 926:384, 763:17842, 763:17859, 926:487). */
const FIGMA = {
  light: { 'bg/neutral': '#f2f4f7', 'text/brand': '#056033', 'text/subtlest': '#667085', 'bg/brand-solid': '#056033', 'bg/neutral-strong': '#d0d5dd', 'bg/default': '#ffffff', 'text/strong': '#101828', 'text/subtle': '#475467', 'text/default': '#344054' },
  dark: { 'bg/neutral': '#36453d', 'text/brand': '#8cbaa3', 'text/subtlest': '#7f948a', 'bg/brand-solid': '#066938', 'bg/neutral-strong': '#46584f', 'bg/default': '#18201c', 'text/strong': '#d9e2de', 'text/subtle': '#a0b1a8', 'text/default': '#c0cec7' },
} as const

describe('ProgressRing — progression circulaire, Jauge circulaire', () => {
  it.each(MODES)('%s — progress: the track 3 in bg/neutral, Ø21 in a 24 box, the arc in text/brand from twelve, round, the stop 8', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <ProgressRing testID="r" state="progress" value={0.5} accessibilityLabel="Données géospatiales" />)
    expect(style('r')).toMatchObject({ width: 24, height: 24 })
    expect(node('r-track').props).toMatchObject({ cx: 12, cy: 12, r: 10.5, strokeWidth: 3 })
    expect(node('r-track').props.stroke).toEqual(paint(f['bg/neutral']))
    const arc = node('r-arc').props
    expect(arc).toMatchObject({ r: 10.5, strokeWidth: 3, strokeLinecap: 1 })
    expect(arc.stroke).toEqual(paint(f['text/brand']))
    // Half the circumference left undrawn, the start turned to twelve o'clock.
    const c = 2 * Math.PI * 10.5
    expect(Number(arc.strokeDashoffset)).toBeCloseTo(c / 2, 3)
    // rotate(−90 12 12): the start at twelve o'clock, clockwise.
    expect((arc.matrix as number[]).map((n) => Math.round(n * 1e6) / 1e6)).toEqual([0, -1, 1, 0, 0, 24])
    expect(node('r-stop').props).toMatchObject({ x: 8, y: 8, width: 8, height: 8, rx: 1.5 })
    expect(node('r-stop').props.fill).toEqual(paint(f['text/brand']))
  })

  it.each(MODES)('%s — pending: the track’s line alone, 2 thick, text/subtlest', (mode) => {
    inMode(mode, <ProgressRing testID="r" state="pending" />)
    expect(node('r-pending').props).toMatchObject({ r: 10.5, strokeWidth: 2 })
    expect(node('r-pending').props.stroke).toEqual(paint(FIGMA[mode]['text/subtlest']))
    expect(screen.queryByTestId('r-arc', { includeHiddenElements: true })).toBeNull()
  })

  it.each(MODES)('%s — done: the whole ring in text/brand and the check 2, no stop', (mode) => {
    inMode(mode, <ProgressRing testID="r" state="done" />)
    expect(Number(node('r-arc').props.strokeDashoffset)).toBeCloseTo(0, 5)
    expect(node('r-check').props).toMatchObject({ d: 'M8 12.3 L10.8 15.1 L16 9.8', strokeWidth: 2 })
    expect(node('r-check').props.stroke).toEqual(paint(FIGMA[mode]['text/brand']))
    expect(screen.queryByTestId('r-stop', { includeHiddenElements: true })).toBeNull()
  })

  it('nothing at 0 % but the track (a round cap would draw a dot)', () => {
    render(<ProgressRing testID="r" state="progress" value={0} />)
    expect(screen.queryByTestId('r-arc', { includeHiddenElements: true })).toBeNull()
    expect(node('r-stop')).toBeTruthy()
  })

  it('is read as a progress bar with its percentage, clamped', () => {
    render(<ProgressRing testID="r" state="progress" value={1.7} accessibilityLabel="Données géospatiales" />)
    expect(node('r').props).toMatchObject({ accessibilityRole: 'progressbar', accessibilityLabel: 'Données géospatiales', accessibilityValue: { min: 0, max: 100, now: 100, text: '100 %' } })
    render(<ProgressRing testID="r" state="progress" value={0.456} />)
    expect(node('r').props.accessibilityValue.now).toBe(46)
  })
})

describe('DownloadRow — Ligne à télécharger', () => {
  const common = { title: 'Données géospatiales', description: 'Parcelles, images satellitaires, données agronomiques', icon: 'clipboard-list' as const }

  it.each(MODES)('%s — the row: bg/default, the body 12/16 with 12 between, the actions 12 from the right', (mode) => {
    inMode(mode, <DownloadRow testID="d" {...common} state="available" downloaded="0" total="480 Mo" />)
    expect(style('d')).toMatchObject({ flexDirection: 'row', paddingRight: 12, backgroundColor: FIGMA[mode]['bg/default'] })
    expect(style('d-body')).toMatchObject({ gap: 12, paddingVertical: 12, paddingHorizontal: 16 })
    expect(style('d-texts')).toMatchObject({ gap: 2 })
  })

  it.each(MODES)('%s — the words: title labelLg text/strong on two lines, description bodySm text/subtle on two', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <DownloadRow testID="d" {...common} state="available" downloaded="0" total="480 Mo" />)
    expect(style('d-title')).toMatchObject({ fontSize: 16, lineHeight: 24, fontFamily: 'Poppins_500Medium', color: f['text/strong'] })
    expect(node('d-title').props.numberOfLines).toBe(2)
    expect(style('d-description')).toMatchObject({ fontSize: 14, lineHeight: 20, color: f['text/subtle'] })
    expect(node('d-description').props.numberOfLines).toBe(2)
    expect(style('d-icon').width ?? 24).toBe(24)
  })

  it.each(MODES)('%s — the size: what is here in labelMd text/default, then « /480 Mo » in bodySm text/subtle', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <DownloadRow testID="d" {...common} state="available" downloaded="0" total="480 Mo" />)
    expect(style('d-size')).toMatchObject({ fontSize: 14, lineHeight: 20, color: f['text/default'] })
    expect(style('d-total')).toMatchObject({ fontSize: 14, color: f['text/subtle'] })
    expect(node('d-total').props.children).toEqual(['/', '480 Mo'])
    expect(node('d-size').props.accessibilityLabel).toBe('0 sur 480 Mo')
  })

  it('a zone still to choose: « — », read as the state', () => {
    render(<DownloadRow testID="d" {...common} state="available" />)
    expect(node('d-size').props.children).toBe('—')
    expect(node('d-size').props.accessibilityLabel).toBe('Zone à choisir')
  })

  it('available: « Télécharger » alone, 48, named with the row', () => {
    const onDownload = jest.fn()
    render(<DownloadRow testID="d" {...common} state="available" total="480 Mo" onDownload={onDownload} />)
    fireEvent.press(screen.getByLabelText('Télécharger, Données géospatiales'))
    expect(onDownload).toHaveBeenCalled()
    expect(style('d-download')).toMatchObject({ width: 48, height: 48 })
    expect(screen.queryByTestId('d-delete', { includeHiddenElements: true })).toBeNull()
  })

  it('downloading: the ring in a case of 48, then « Supprimer du téléphone » in the danger tone', () => {
    const onDelete = jest.fn()
    // The danger tone's bin, as `IconButton tone="danger"` draws it — read before the row renders.
    render(<IconButton testID="ref" icon="trash-2" label="ref" onPress={() => {}} size="md" tone="danger" />)
    const bin = subtree('ref-glyph')
    render(<DownloadRow testID="d" {...common} state="downloading" progress={0.5} total="480 Mo" onDelete={onDelete} />)
    expect(subtree('d-delete-glyph')).toBe(bin)
    expect(bin).toContain('stroke')
    expect(style('d-progress')).toMatchObject({ width: 48, height: 48 })
    expect(node('d-progress-ring').props.accessibilityValue.now).toBe(50)
    expect(screen.queryByTestId('d-download', { includeHiddenElements: true })).toBeNull()
    fireEvent.press(screen.getByLabelText('Supprimer du téléphone, Données géospatiales'))
    expect(onDelete).toHaveBeenCalled()
  })

  it('on the phone: « Télécharger » off, then the bin; in the storage, the finished ring instead', () => {
    render(<DownloadRow testID="d" {...common} state="onDevice" downloaded="480" total="480 Mo" />)
    expect(node('d-download').props.accessibilityState).toMatchObject({ disabled: true })
    expect(node('d-delete')).toBeTruthy()
    render(<DownloadRow testID="d" variant="storage" leading={<ModuleIcon module="Yield" variant="illustration" size={40} />} title="Achat bord champ · Maïs 2027" state="onDevice" downloaded="480" total="480 Mo" />)
    expect(screen.queryByTestId('d-download', { includeHiddenElements: true })).toBeNull()
    expect(style('d-done')).toMatchObject({ width: 48, height: 48 })
    expect(node('d-done-ring').props.accessibilityValue.now).toBe(100)
    expect(node('d-delete')).toBeTruthy()
  })
})

describe('StorageGauge — Jauge des données', () => {
  const props = { total: '128 Ko', available: { amount: 10, text: '10 Ko' }, remaining: { amount: 480 * 1024, text: '480 Mo' } }

  it.each(MODES)('%s — a card: bg/default, radius 16, 16 in, 12 apart; the figure 17/24 in text/default', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <StorageGauge testID="g" {...props} />)
    expect(style('g')).toMatchObject({ backgroundColor: f['bg/default'], borderRadius: 16, padding: 16, gap: 12 })
    expect(style('g-total')).toMatchObject({ fontSize: 17, lineHeight: 24, color: f['text/default'] })
    expect(screen.queryByTestId('g-label')).toBeNull()
  })

  it.each(MODES)('%s — the bar: 10 high, two parts 3 apart, brand-solid then neutral-strong, in proportion', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <StorageGauge testID="g" total="240 Mo" available={{ amount: 1, text: '1 Mo' }} remaining={{ amount: 3, text: '3 Mo' }} />)
    expect(style('g-bar')).toMatchObject({ flexDirection: 'row', gap: 3, height: 10 })
    expect(style('g-available-part')).toMatchObject({ flexGrow: 1, flexBasis: 0, minWidth: 10, height: 10, borderRadius: 9999, backgroundColor: f['bg/brand-solid'] })
    expect(style('g-remaining-part')).toMatchObject({ flexGrow: 3, backgroundColor: f['bg/neutral-strong'] })
    expect(node('g-bar').props.accessibilityValue).toMatchObject({ now: 25, text: '25 %' })
  })

  it('a share at zero is not drawn; a tiny one is still a dot', () => {
    render(<StorageGauge testID="g" total="480 Mo" available={{ amount: 480, text: '480 Mo' }} remaining={{ amount: 0, text: '0 Mo' }} />)
    expect(screen.queryByTestId('g-remaining-part', { includeHiddenElements: true })).toBeNull()
    render(<StorageGauge testID="g" {...props} />)
    expect(style('g-available-part').minWidth).toBe(10)
  })

  it.each(MODES)('%s — the legend: dots 10 of each part, 8 to the word, 6 between lines, the amount at the end', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <StorageGauge testID="g" label="Données téléchargées" {...props} />)
    expect(screen.getByText('Données téléchargées')).toBeTruthy()
    expect(style('g-available')).toMatchObject({ flexDirection: 'row', gap: 8 })
    expect(style('g-available-dot')).toMatchObject({ width: 10, height: 10, backgroundColor: f['bg/brand-solid'] })
    expect(style('g-remaining-dot')).toMatchObject({ backgroundColor: f['bg/neutral-strong'] })
    expect(screen.getByText('Disponible hors ligne')).toBeTruthy()
    expect(screen.getByText('Reste à télécharger')).toBeTruthy()
    expect(style('g-remaining-value')).toMatchObject({ fontSize: 14, color: f['text/default'] })
  })
})

describe('AvatarStack — Pile du compte', () => {
  it.each(MODES)('%s — 56 behind, 40 in front, 12 over, an edge of the block’s ground 3 and 2 outside, no hairline', (mode) => {
    const f = FIGMA[mode]
    inMode(mode, <AvatarStack testID="s" person={{ initials: 'AN', hue: 'pink' }} organisation={{ initials: 'T', hue: 'yellow' }} />)
    expect(style('s')).toMatchObject({ flexDirection: 'row', alignItems: 'center' })
    expect(style('s-person')).toMatchObject({ width: 56, height: 56, borderWidth: 0 })
    expect(style('s-person-edge')).toMatchObject({ margin: -3, padding: 3, borderRadius: 9999, backgroundColor: f['bg/default'] })
    expect(style('s-organisation')).toMatchObject({ width: 40, height: 40, borderWidth: 0, borderRadius: 10 })
    // The edge follows the square's curve; it starts 12 into the person (−2 edge −12 overlap).
    expect(style('s-organisation-edge')).toMatchObject({ margin: -2, padding: 2, borderRadius: 12, marginLeft: -14, backgroundColor: f['bg/default'] })
  })

  it('the organisation is always a square, the person always round', () => {
    // A shape passed through the types' back door changes nothing.
    const sneaky = { initials: 'T', shape: 'circle' } as never
    render(<AvatarStack testID="s" person={{ initials: 'AN', shape: 'square' } as never} organisation={sneaky} />)
    expect(style('s-organisation')).toMatchObject({ borderRadius: 10 })
    expect(style('s-person')).toMatchObject({ borderRadius: 9999 })
  })
})
