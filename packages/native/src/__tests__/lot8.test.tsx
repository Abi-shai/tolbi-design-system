import type { ReactElement } from 'react'
import { Dimensions, StyleSheet, Text as RNText } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { BottomSheet, BottomSheetHeader, Icon, PickerSheet, ThemeProvider, TopAppBar, typography, type IconName } from '..'
import type { ColorMode } from '../tokens/native.js'

interface Node {
  type: string
  props: Record<string, unknown>
  children: (Node | string)[] | null
}
const flat = (style: unknown) => StyleSheet.flatten(style as never) as Record<string, unknown>
function* nodes(n: Node | Node[] | string | null): Generator<Node> {
  if (!n || typeof n === 'string') return
  if (Array.isArray(n)) {
    for (const c of n) yield* nodes(c)
    return
  }
  yield n
  for (const c of n.children ?? []) yield* nodes(c as Node)
}
const inMode = (mode: ColorMode, el: ReactElement) => render(<ThemeProvider mode={mode}>{el}</ThemeProvider>)
const style = (id: string) => flat(screen.getByTestId(id, { includeHiddenElements: true }).props.style)
const drawing = (n: Node) => JSON.stringify(n.children)
const svgs = () => [...nodes(screen.toJSON() as Node | null)].filter((n) => n.type === 'RNSVGSvgView')
/** The reference glyph — call it BEFORE rendering the component: `screen` is the last render. */
const glyph = (name: IconName, size: number, weight: 1.5 | 2 | 2.5, color: string) =>
  drawing([...nodes(render(<Icon name={name} size={size} weight={weight} color={color} />).toJSON() as Node)].find((n) => n.type === 'RNSVGSvgView')!)

/**
 * The Figma mobile file's values, Clair / Sombre (read 19 Dec.): « En-tête » 12:307, « Feuille du bas »
 * 188:1146, « En-tête de feuille » 186:1317. The header's 14 % white and the veil are raw in Figma
 * (white at 14 %, `#101828` at 40 %); the kit names them.
 */
const FIGMA = {
  light: {
    header: '#056033', headerOffline: '#344054', headerControl: 'rgba(255, 255, 255, 0.14)', onHeader: '#ffffff', onHeaderSubtle: '#d0d5dd',
    scrim: 'rgba(16, 24, 40, 0.4)', ground: '#eaecf0', strong: '#101828', subtlest: '#667085', selected: '#e6f0eb',
  },
  dark: {
    header: '#142e22', headerOffline: '#36453d', headerControl: 'rgba(255, 255, 255, 0.14)', onHeader: '#ffffff', onHeaderSubtle: '#a0b1a8',
    scrim: 'rgba(16, 24, 40, 0.4)', ground: '#080c0a', strong: '#d9e2de', subtlest: '#7f948a', selected: '#142e22',
  },
} as const
const MODES = ['light', 'dark'] as const
const ORG = { name: 'Coopérative de Kaffrine', initial: 'C' }

describe('TopAppBar', () => {
  it.each(MODES)('home online (%s): the green band, the organisation on a 14 %% white, the settings, the network line', (mode) => {
    const wifi = glyph('wifi', 20, 2.5, FIGMA[mode].onHeader)
    const onOrg = jest.fn()
    const onSettings = jest.fn()
    inMode(mode, <TopAppBar testID="t" variant="home" organisation={ORG} onOrganisationPress={onOrg} onSettingsPress={onSettings} topInset={44} />)
    expect(style('t')).toMatchObject({ backgroundColor: FIGMA[mode].header, paddingTop: 44 })
    expect(style('t-row')).toMatchObject({ flexDirection: 'row', gap: 12, paddingTop: 4, paddingBottom: 12, paddingHorizontal: 16 })
    expect(style('t-organisation')).toMatchObject({
      flex: 1, height: 56, borderRadius: 14, paddingLeft: 8, paddingRight: 12, gap: 12, backgroundColor: FIGMA[mode].headerControl,
    })
    expect(style('t-settings')).toMatchObject({ width: 56, height: 56, borderRadius: 14, backgroundColor: FIGMA[mode].headerControl })
    expect(style('t-name')).toMatchObject({ ...typography.labelXlStrong, color: FIGMA[mode].onHeader })
    expect(screen.getByTestId('t-organisation').props).toMatchObject({ accessibilityRole: 'button', accessibilityLabel: ORG.name })
    expect(screen.getByTestId('t-settings').props.accessibilityLabel).toBe('Paramètres')
    expect(screen.getByTestId('t-network-label').props.children).toBe('Connectée à internet')
    expect(style('t-network-label')).toMatchObject({ ...typography.labelLgStrong, color: FIGMA[mode].onHeader })
    expect(screen.queryByTestId('t-network-hint')).toBeNull()
    expect(style('t-network')).toMatchObject({ gap: 8, paddingHorizontal: 16, paddingBottom: 12 })
    expect(svgs().map(drawing)).toContain(wifi)
    fireEvent.press(screen.getByTestId('t-organisation'))
    fireEvent.press(screen.getByTestId('t-settings'))
    expect(onOrg).toHaveBeenCalledTimes(1)
    expect(onSettings).toHaveBeenCalledTimes(1)
  })

  it.each(MODES)('the organisation tile takes its white ring on the band (%s)', (mode) => {
    inMode(mode, <TopAppBar testID="t" variant="home" organisation={ORG} />)
    expect(style('t-avatar')).toMatchObject({ width: 40, height: 40, borderWidth: 2, borderColor: mode === 'light' ? '#ffffff' : '#18201c' })
  })

  it.each(MODES)('home offline (%s): the grey band, wifi-off in the subtle ink, the reassurance under the line', (mode) => {
    const off = glyph('wifi-off', 20, 2.5, FIGMA[mode].onHeaderSubtle)
    inMode(mode, <TopAppBar testID="t" variant="home" organisation={ORG} offline />)
    expect(style('t')).toMatchObject({ backgroundColor: FIGMA[mode].headerOffline })
    expect(screen.getByTestId('t-network-label').props.children).toBe('Pas connecté à internet')
    expect(screen.getByTestId('t-network-hint').props.children).toBe('Vous pouvez continuer à travailler')
    expect(style('t-network-hint')).toMatchObject({ ...typography.bodySm, color: FIGMA[mode].onHeaderSubtle })
    expect(style('t-network')).toMatchObject({ alignItems: 'flex-start', paddingBottom: 12 })
    expect(svgs().map(drawing)).toContain(off)
    expect(screen.getByTestId('t-network').props.accessibilityLiveRegion).toBe('polite')
  })

  it.each(MODES)('page (%s): back 44 round in a 48 target, the title in heading-xl, the description, the progress', (mode) => {
    const back = glyph('arrow-left', 24, 2.5, FIGMA[mode].onHeader)
    const onBack = jest.fn()
    inMode(
      mode,
      <TopAppBar testID="t" variant="page" title="Nouvelle visite" description="Question 3 sur 8" progress={{ steps: 8, done: 3, label: 'Question 3 sur 8' }} onBack={onBack} />,
    )
    expect(style('t-back')).toMatchObject({ width: 44, height: 44, borderRadius: 9999, backgroundColor: FIGMA[mode].headerControl })
    expect(screen.getByTestId('t-back').props).toMatchObject({ accessibilityRole: 'button', accessibilityLabel: 'Retour', hitSlop: 2 })
    expect(style('t-title')).toMatchObject({ ...typography.headingXl, color: FIGMA[mode].onHeader })
    expect(screen.getByTestId('t-title').props.accessibilityRole).toBe('header')
    expect(style('t-description')).toMatchObject({ ...typography.bodyMd, color: FIGMA[mode].onHeaderSubtle })
    expect(style('t-progress')).toMatchObject({ paddingHorizontal: 16, paddingBottom: 12 })
    expect(svgs().map(drawing)).toContain(back)
    fireEvent.press(screen.getByTestId('t-back'))
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('page offline: 16 under the network line, and no reassurance (Figma draws none)', () => {
    inMode('light', <TopAppBar testID="t" variant="page" title="Nouvelle visite" onBack={() => {}} offline />)
    expect(style('t-network')).toMatchObject({ paddingBottom: 16 })
    expect(screen.queryByTestId('t-network-hint')).toBeNull()
    expect(screen.queryByTestId('t-progress')).toBeNull()
  })

  it.each(MODES)('inner page online (%s): no network line — the wifi at the row’s end in a 44 box with no ground, then the ✕ on the back’s ground', (mode) => {
    const wifi = glyph('wifi', 24, 2.5, FIGMA[mode].onHeader)
    const x = glyph('x', 24, 2.5, FIGMA[mode].onHeader)
    const onClose = jest.fn()
    inMode(mode, <TopAppBar testID="t" variant="page" title="Coopérative de Thiès" onBack={() => {}} network="icon" onClose={onClose} topInset={44} />)
    expect(style('t')).toMatchObject({ backgroundColor: FIGMA[mode].header, paddingTop: 44 })
    expect(screen.queryByTestId('t-network-label')).toBeNull()
    expect(style('t-network')).toMatchObject({ width: 44, height: 44 })
    expect(style('t-network').backgroundColor).toBeUndefined()
    expect(screen.getByTestId('t-network').props).toMatchObject({
      accessible: true, accessibilityRole: 'image', accessibilityLabel: 'Connectée à internet', accessibilityLiveRegion: 'polite',
    })
    expect(style('t-close')).toMatchObject({ width: 44, height: 44, borderRadius: 9999, backgroundColor: FIGMA[mode].headerControl })
    expect(screen.getByTestId('t-close').props).toMatchObject({ accessibilityRole: 'button', accessibilityLabel: 'Fermer', hitSlop: 2 })
    const drawn = svgs().map(drawing)
    expect(drawn).toContain(wifi)
    expect(drawn).toContain(x)
    // The row's order: back, title, network, ✕.
    expect(JSON.stringify(screen.toJSON()).indexOf('t-network')).toBeLessThan(JSON.stringify(screen.toJSON()).indexOf('t-close'))
    fireEvent.press(screen.getByTestId('t-close'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it.each(MODES)('inner page offline (%s): the grey band, the wifi-off in the subtle ink, said « Pas connecté à internet »; no ✕ without onClose', (mode) => {
    const off = glyph('wifi-off', 24, 2.5, FIGMA[mode].onHeaderSubtle)
    inMode(mode, <TopAppBar testID="t" variant="page" title="Orchestration" onBack={() => {}} network="icon" offline />)
    expect(style('t')).toMatchObject({ backgroundColor: FIGMA[mode].headerOffline })
    expect(screen.getByTestId('t-network').props.accessibilityLabel).toBe('Pas connecté à internet')
    expect(svgs().map(drawing)).toContain(off)
    expect(screen.queryByTestId('t-close')).toBeNull()
    expect(screen.queryByTestId('t-network-label')).toBeNull()
  })
})

describe('BottomSheetHeader', () => {
  it.each(MODES)('level 1 (%s): the handle, a 56 line, the title in heading-md, the ✕ in a 48 target', (mode) => {
    const x = glyph('x', 24, 2.5, FIGMA[mode].strong)
    const onClose = jest.fn()
    inMode(mode, <BottomSheetHeader testID="h" title="Choisir un pays" onClose={onClose} />)
    expect(style('h-handle')).toMatchObject({ height: 20, alignItems: 'center', justifyContent: 'center' })
    expect(style('h-handle-bar')).toMatchObject({ width: 32, height: 4, borderRadius: 9999, backgroundColor: FIGMA[mode].subtlest, opacity: 0.4 })
    expect(style('h-line')).toMatchObject({ flexDirection: 'row', height: 56, gap: 4, paddingVertical: 4, paddingRight: 4, paddingLeft: 16 })
    // The title's column takes the room (it holds the sentence under it, 20 Dec.).
    expect(style('h-title')).toMatchObject({ ...typography.headingMd, color: FIGMA[mode].strong })
    expect(style('h-close')).toMatchObject({ width: 48, height: 48 })
    expect(screen.getByTestId('h-close').props.accessibilityLabel).toBe('Fermer')
    expect(svgs().map(drawing)).toContain(x)
    fireEvent.press(screen.getByTestId('h-close'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('the handle is a control for a screen reader: its action closes the sheet', () => {
    const onClose = jest.fn()
    inMode('light', <BottomSheetHeader testID="h" title="Choisir un pays" onClose={onClose} />)
    expect(screen.getByTestId('h-handle').props).toMatchObject({ accessibilityRole: 'adjustable', accessibilityLabel: 'Poignée de la feuille' })
    fireEvent(screen.getByTestId('h-handle'), 'accessibilityAction', { nativeEvent: { actionName: 'activate' } })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('level 2: the back arrow first, the line starts 4 in, the ✕ still closes', () => {
    const onBack = jest.fn()
    inMode('light', <BottomSheetHeader testID="h" title="Région" onClose={() => {}} onBack={onBack} action={{ label: 'Effacer', onPress: () => {}}} />)
    expect(style('h-line')).toMatchObject({ paddingLeft: 4 })
    expect(screen.getByTestId('h-back').props.accessibilityLabel).toBe('Retour')
    expect(screen.getByTestId('h-action')).toBeTruthy()
    fireEvent.press(screen.getByTestId('h-back'))
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('no handle on a sheet that must not be dragged', () => {
    inMode('light', <BottomSheetHeader testID="h" title="Choisir un pays" onClose={() => {}} handle={false} />)
    expect(screen.queryByTestId('h-handle')).toBeNull()
  })
})

describe('BottomSheet', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())
  const settle = () => act(() => jest.runAllTimers())

  it.each(MODES)('(%s) the grey sheet, top corners 24, over the gray 900 veil at 40 %%', (mode) => {
    inMode(mode, <BottomSheet testID="s" visible onClose={() => {}} title="Filtrer"><RNText>Contenu</RNText></BottomSheet>)
    expect(style('s')).toMatchObject({ backgroundColor: FIGMA[mode].ground, borderTopLeftRadius: 24, borderTopRightRadius: 24 })
    expect(style('s-scrim')).toMatchObject({ backgroundColor: FIGMA[mode].scrim, position: 'absolute' })
  })

  it('stops 52 from the top; `tall` takes that height at once', () => {
    const screenHeight = Dimensions.get('window').height
    inMode('light', <BottomSheet testID="s" visible onClose={() => {}} title="Pays" height="tall"><RNText>Contenu</RNText></BottomSheet>)
    expect(style('s')).toMatchObject({ maxHeight: screenHeight - 52, height: screenHeight - 52 })
  })

  it('content: 4 / 16 and 12 between; 26 at the foot without a footer, 8 with one', () => {
    inMode('light', <BottomSheet testID="s" visible onClose={() => {}} title="Filtrer"><RNText>Contenu</RNText></BottomSheet>)
    expect(flat(screen.getByTestId('s-content').props.contentContainerStyle)).toMatchObject({ gap: 12, paddingTop: 4, paddingHorizontal: 16, paddingBottom: 26 })
    expect(screen.queryByTestId('s-footer')).toBeNull()
    inMode(
      'light',
      <BottomSheet testID="s" visible onClose={() => {}} title="Supprimer" footer={{ action: { label: 'Supprimer', onPress: () => {} }, emphasis: 'danger' }}>
        <RNText>Contenu</RNText>
      </BottomSheet>,
    )
    expect(flat(screen.getByTestId('s-content').props.contentContainerStyle)).toMatchObject({ paddingBottom: 8 })
    expect(screen.getByTestId('s-footer')).toBeTruthy()
  })

  it("the system's back closes it (Modal's onRequestClose); the veil does not", () => {
    const onClose = jest.fn()
    inMode('light', <BottomSheet testID="s" visible onClose={onClose} title="Filtrer"><RNText>Contenu</RNText></BottomSheet>)
    screen.getByTestId('s-modal', { includeHiddenElements: true }).props.onRequestClose()
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('s-scrim', { includeHiddenElements: true }).props.onPress).toBeUndefined()
    expect(screen.getByTestId('s').props.accessibilityViewIsModal).toBe(true)
  })

  it('leaves, then unmounts; comes back when shown again', () => {
    const view = inMode('light', <BottomSheet testID="s" visible onClose={() => {}} title="Filtrer"><RNText>Contenu</RNText></BottomSheet>)
    fireEvent(screen.getByTestId('s'), 'layout', { nativeEvent: { layout: { height: 300 } } })
    settle()
    view.rerender(<ThemeProvider mode="light"><BottomSheet testID="s" visible={false} onClose={() => {}} title="Filtrer"><RNText>Contenu</RNText></BottomSheet></ThemeProvider>)
    expect(screen.getByTestId('s')).toBeTruthy()
    settle()
    expect(screen.queryByTestId('s')).toBeNull()
    view.rerender(<ThemeProvider mode="light"><BottomSheet testID="s" visible onClose={() => {}} title="Filtrer"><RNText>Contenu</RNText></BottomSheet></ThemeProvider>)
    expect(screen.getByTestId('s')).toBeTruthy()
  })

  it('the drag belongs to the header; off when not draggable', () => {
    inMode('light', <BottomSheet testID="s" visible onClose={() => {}} title="Filtrer"><RNText>Contenu</RNText></BottomSheet>)
    expect(screen.getByTestId('s-header').props.onMoveShouldSetResponder).toBeDefined()
    inMode('light', <BottomSheet testID="s" visible onClose={() => {}} title="Filtrer" draggable={false}><RNText>Contenu</RNText></BottomSheet>)
    expect(screen.getByTestId('s-header').props.onMoveShouldSetResponder).toBeUndefined()
    expect(screen.queryByTestId('s-header-handle')).toBeNull()
  })
})

describe('PickerSheet', () => {
  const SECTIONS = [
    { title: 'Pays fréquents', options: [{ value: 'sn', label: 'Sénégal', detail: '+221' }, { value: 'ci', label: "Côte d'Ivoire", detail: '+225' }] },
    {
      title: 'Tous les pays',
      options: [
        { value: 'bj', label: 'Bénin', detail: '+229' },
        { value: 'ci', label: "Côte d'Ivoire", detail: '+225' },
        { value: 'ml', label: 'Mali', detail: '+223' },
        { value: 'sn', label: 'Sénégal', detail: '+221' },
      ],
    },
  ]
  const titles = () => screen.getAllByText(/./).map((t) => t.props.children)
  const order = () => screen.getAllByTestId(/^p-option-[a-z]+$/).map((n) => n.props.testID)

  it('the current choice is checked and leads the first section; a value in two sections shows once', () => {
    inMode('light', <PickerSheet testID="p" visible onClose={() => {}} title="Choisir un pays" sections={SECTIONS} value="ml" onChange={() => {}} />)
    expect(order()).toEqual(['p-option-ml', 'p-option-sn', 'p-option-ci', 'p-option-bj'])
    expect(screen.getByTestId('p-option-ml').props.accessibilityState).toMatchObject({ checked: true })
    expect(titles()).toEqual(expect.arrayContaining(['Pays fréquents', 'Tous les pays']))
  })

  it.each(MODES)('the chosen row on bg-selected (%s)', (mode) => {
    inMode(mode, <PickerSheet testID="p" visible onClose={() => {}} title="Choisir un pays" sections={SECTIONS} value="sn" onChange={() => {}} />)
    expect(style('p-option-sn')).toMatchObject({ backgroundColor: FIGMA[mode].selected })
  })

  it('choosing applies, then closes', () => {
    const calls: string[] = []
    inMode(
      'light',
      <PickerSheet testID="p" visible title="Choisir un pays" sections={SECTIONS} value="sn" onChange={(v) => calls.push(`change:${v}`)} onClose={() => calls.push('close')} />,
    )
    fireEvent.press(screen.getByTestId('p-option-bj'))
    expect(calls).toEqual(['change:bj', 'close'])
  })

  it('the search ignores accents and capitals, reads the detail too, and says how many', () => {
    inMode('light', <PickerSheet testID="p" visible onClose={() => {}} title="Choisir un pays" sections={SECTIONS} onChange={() => {}} searchPlaceholder="Rechercher un pays" />)
    fireEvent.changeText(screen.getByTestId('p-search'), 'BENIN')
    expect(order()).toEqual(['p-option-bj'])
    expect(titles()).toContain('1 résultat')
    fireEvent.changeText(screen.getByTestId('p-search'), '+22')
    expect(titles()).toContain('4 résultats')
  })

  it('nothing found is the block’s empty state', () => {
    inMode('light', <PickerSheet testID="p" visible onClose={() => {}} title="Choisir un pays" sections={SECTIONS} onChange={() => {}} searchPlaceholder="Rechercher un pays" />)
    fireEvent.changeText(screen.getByTestId('p-search'), 'Zanzibar')
    expect(screen.getByTestId('p-empty')).toBeTruthy()
    expect(titles()).toContain('Aucun résultat')
    expect(screen.queryAllByTestId(/^p-option-/)).toHaveLength(0)
  })

  it('no placeholder, no search', () => {
    inMode('light', <PickerSheet testID="p" visible onClose={() => {}} title="Choisir un pays" sections={SECTIONS} onChange={() => {}} />)
    expect(screen.queryByTestId('p-search')).toBeNull()
  })
})
