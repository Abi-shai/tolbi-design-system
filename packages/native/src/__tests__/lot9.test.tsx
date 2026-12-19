import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { ActivityRow, Icon, IconBadge, ModuleIcon, ModuleTile, ResumeCard, ThemeProvider, iconBadgeLabel, moduleNames, typography, type IconName } from '..'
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
const all = () => [...nodes(screen.toJSON() as Node | null)]
const svgs = () => all().filter((n) => n.type === 'RNSVGSvgView')
/** The reference glyph — call it BEFORE rendering the component: `screen` is the last render. */
const glyph = (name: IconName, size: number, weight: 1.5 | 2 | 2.5, color: string) =>
  drawing([...nodes(render(<Icon name={name} size={size} weight={weight} color={color} />).toJSON() as Node)].find((n) => n.type === 'RNSVGSvgView')!)

/** The Figma mobile file's variables, Clair / Sombre (read 19 Dec.) — what the four components bind. */
const FIGMA = {
  light: {
    'bg/default': '#ffffff', 'bg/brand-solid': '#056033', 'bg/warning-solid': '#b54708', 'bg/error-solid': '#d92d20', 'bg/error-subtle': '#fef3f2',
    'text/on-solid': '#ffffff', 'text/strong': '#101828', 'text/default': '#344054', 'text/subtle': '#475467', 'text/subtlest': '#667085',
  },
  dark: {
    'bg/default': '#18201c', 'bg/brand-solid': '#066938', 'bg/warning-solid': '#b54708', 'bg/error-solid': '#d92d20', 'bg/error-subtle': '#372520',
    'text/on-solid': '#ffffff', 'text/strong': '#d9e2de', 'text/default': '#c0cec7', 'text/subtle': '#a0b1a8', 'text/subtlest': '#7f948a',
  },
} as const
const MODES = ['light', 'dark'] as const

describe('ModuleIcon', () => {
  it('draws every module in both forms, on its viewBox, at the size asked', () => {
    for (const module of moduleNames) {
      for (const variant of ['illustration', 'logo'] as const) {
        render(<ModuleIcon testID="m" module={module} variant={variant} size={44} />)
        expect(style('m')).toMatchObject({ width: 44, height: 44 })
        expect(svgs()).toHaveLength(1)
        expect(svgs()[0].props).toMatchObject({ width: 44, height: 44 })
      }
    }
  })

  it('named by the module by default; an alias reads the new name; `null` is decoration', () => {
    render(<ModuleIcon testID="m" module="Yield" />)
    expect(screen.getByTestId('m').props).toMatchObject({ accessible: true, accessibilityRole: 'image', accessibilityLabel: 'Yield' })
    render(<ModuleIcon testID="m" module="Financement" />)
    expect(screen.getByTestId('m').props.accessibilityLabel).toBe('Finance')
    render(<ModuleIcon testID="m" module="Yield" label={null} />)
    expect(screen.getByTestId('m', { includeHiddenElements: true }).props).toMatchObject({ accessible: false, importantForAccessibility: 'no-hide-descendants' })
  })

  it('two copies on one screen never share a mask id (ADR-0249)', () => {
    render(
      <>
        <ModuleIcon module="Yield" variant="illustration" />
        <ModuleIcon module="Yield" variant="illustration" />
      </>,
    )
    const ids = all().filter((n) => n.type === 'RNSVGMask').map((n) => n.props.name)
    expect(ids).toHaveLength(2)
    expect(new Set(ids).size).toBe(2)
    const refs = all().filter((n) => n.type === 'RNSVGGroup' && n.props.mask).map((n) => n.props.mask)
    expect(refs.sort()).toEqual([...ids].sort())
  })
})

describe('IconBadge', () => {
  it.each(MODES)('(%s) a 24 disc ringed 2 outside in its tile’s ground: 28, a pill', (mode) => {
    inMode(mode, <IconBadge testID="b" kind="count" count={2} />)
    expect(style('b')).toMatchObject({
      height: 28, minWidth: 28, borderRadius: 9999, borderWidth: 2, borderColor: FIGMA[mode]['bg/default'],
      backgroundColor: FIGMA[mode]['bg/brand-solid'], paddingHorizontal: 7,
    })
    expect(style('b-text')).toMatchObject({ ...typography.labelMdStrong, color: FIGMA[mode]['text/on-solid'] })
    expect(screen.getByTestId('b-text', { includeHiddenElements: true }).props.children).toBe('2')
  })

  it('past 99, « 99+ »; the word of a new module, 8 each side', () => {
    inMode('light', <IconBadge testID="b" kind="count" count={120} />)
    expect(screen.getByTestId('b-text', { includeHiddenElements: true }).props.children).toBe('99+')
    inMode('light', <IconBadge testID="b" kind="new" />)
    expect(screen.getByTestId('b-text', { includeHiddenElements: true }).props.children).toBe('Nouveau')
    expect(style('b')).toMatchObject({ paddingHorizontal: 8 })
  })

  it.each(MODES)('(%s) to fix: a pencil on the warning solid; failed: a triangle on the error solid, ringed in error-subtle', (mode) => {
    const pencil = glyph('pencil', 16, 1.5, FIGMA[mode]['text/on-solid'])
    const triangle = glyph('triangle-alert', 16, 1.5, FIGMA[mode]['text/on-solid'])
    inMode(mode, <IconBadge testID="b" kind="toFix" />)
    expect(style('b')).toMatchObject({ backgroundColor: FIGMA[mode]['bg/warning-solid'], borderColor: FIGMA[mode]['bg/default'], paddingHorizontal: 0 })
    expect(drawing(svgs()[0])).toBe(pencil)
    inMode(mode, <IconBadge testID="b" kind="failed" />)
    expect(style('b')).toMatchObject({ backgroundColor: FIGMA[mode]['bg/error-solid'], borderColor: FIGMA[mode]['bg/error-subtle'] })
    expect(drawing(svgs()[0])).toBe(triangle)
  })

  it('says nothing alone; its words are its tile’s', () => {
    inMode('light', <IconBadge testID="b" kind="count" count={2} />)
    expect(screen.getByTestId('b', { includeHiddenElements: true }).props.importantForAccessibility).toBe('no-hide-descendants')
    expect(iconBadgeLabel({ kind: 'count', count: 1 })).toBe('1 nouveau')
    expect(iconBadgeLabel({ kind: 'count', count: 2 })).toBe('2 nouveaux')
    expect(iconBadgeLabel({ kind: 'toFix' })).toBe('À corriger')
    expect(iconBadgeLabel({ kind: 'failed' })).toBe('Échec')
  })
})

describe('ModuleTile', () => {
  it.each(MODES)('(%s) 104 high, the drawing 44 over the name, 8 apart, 16 from the foot, corners 6', (mode) => {
    inMode(mode, <ModuleTile testID="t" module="Yield" onPress={() => {}} />)
    expect(style('t')).toMatchObject({
      height: 104, alignItems: 'center', justifyContent: 'flex-end', gap: 8, paddingBottom: 16, borderRadius: 6,
      backgroundColor: FIGMA[mode]['bg/default'],
    })
    expect(style('t-name')).toMatchObject({ ...typography.headingSm, color: FIGMA[mode]['text/strong'] })
    expect(svgs()[0].props).toMatchObject({ width: 44, height: 44 })
    expect(screen.queryByTestId('t-badge')).toBeNull()
  })

  it.each(MODES)('(%s) failed is the one signal that tints the tile', (mode) => {
    inMode(mode, <ModuleTile testID="t" module="Yield" signal={{ kind: 'failed' }} />)
    expect(style('t')).toMatchObject({ backgroundColor: FIGMA[mode]['bg/error-subtle'] })
    inMode(mode, <ModuleTile testID="t" module="Yield" signal={{ kind: 'toFix' }} />)
    expect(style('t')).toMatchObject({ backgroundColor: FIGMA[mode]['bg/default'] })
  })

  it('a disc hangs on the drawing’s corner (Figma 62, 8 for a drawing at 32, 16); a word centres on it', () => {
    inMode('light', <ModuleTile testID="t" module="Yield" signal={{ kind: 'count', count: 2 }} />)
    // The ring is outside the disc: the box starts 2 further out.
    expect(style('t-badge')).toMatchObject({ position: 'absolute', top: -10, left: 28 })
    inMode('light', <ModuleTile testID="t" module="Yield" signal={{ kind: 'new' }} />)
    expect(style('t-badge')).toMatchObject({ position: 'absolute', top: -10, left: -44, right: -44, alignItems: 'center' })
  })

  it('one element to a screen reader: the name, then the signal', () => {
    const onPress = jest.fn()
    inMode('light', <ModuleTile testID="t" module="Yield" signal={{ kind: 'count', count: 2 }} onPress={onPress} />)
    expect(screen.getByTestId('t').props).toMatchObject({ accessibilityRole: 'button', accessibilityLabel: 'Yield, 2 nouveaux' })
    fireEvent.press(screen.getByTestId('t'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})

describe('ActivityRow', () => {
  it.each(MODES)('(%s) the drawing 36, the title, the time on its baseline, the cause on one line, the chevron', (mode) => {
    const chevron = glyph('chevron-right', 20, 1.5, FIGMA[mode]['text/subtlest'])
    inMode(mode, <ActivityRow testID="r" module="Survey" title="Enquête semis" time="11:40" subject="Fatou" change="demande 2 corrections" onPress={() => {}} />)
    expect(style('r')).toMatchObject({
      minHeight: 70, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingLeft: 14, paddingRight: 8,
      borderRadius: 6, backgroundColor: FIGMA[mode]['bg/default'],
    })
    expect(style('r-module')).toMatchObject({ width: 36, height: 36 })
    expect(style('r-title')).toMatchObject({ ...typography.labelLgStrong, color: FIGMA[mode]['text/strong'], flex: 1 })
    expect(screen.getByTestId('r-title').props.numberOfLines).toBe(1)
    expect(style('r-time')).toMatchObject({ ...typography.bodySm, color: FIGMA[mode]['text/subtlest'] })
    expect(style('r-title-line')).toMatchObject({ alignItems: 'baseline', gap: 8 })
    expect(style('r-cause')).toMatchObject({ ...typography.bodySm, color: FIGMA[mode]['text/subtlest'] })
    expect(screen.getByTestId('r-cause').props.numberOfLines).toBe(1)
    expect(style('r-subject')).toMatchObject({ ...typography.bodySmEmphasis, color: FIGMA[mode]['text/default'] })
    expect(svgs().map(drawing)).toContain(chevron)
  })

  it('the whole row opens the object, and reads as one sentence', () => {
    const onPress = jest.fn()
    inMode('light', <ActivityRow testID="r" module="Yield" title="Parcelle Ndiaye" time="09:12" subject="1,8 t/ha" change="de rendement estimé" onPress={onPress} />)
    expect(screen.getByTestId('r').props).toMatchObject({ accessibilityRole: 'button', accessibilityLabel: 'Parcelle Ndiaye, 1,8 t/ha de rendement estimé, 09:12' })
    fireEvent.press(screen.getByTestId('r'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})

describe('ResumeCard', () => {
  it.each(MODES)('(%s) white, corners 20, 14 / 16 / 16 / 16 inside, 10 between', (mode) => {
    inMode(mode, <ResumeCard testID="c" module="Survey" title="Enquête arachide 2026" steps={8} done={3} onResume={() => {}} />)
    expect(style('c')).toMatchObject({ gap: 10, paddingTop: 14, paddingHorizontal: 16, paddingBottom: 16, borderRadius: 20, backgroundColor: FIGMA[mode]['bg/default'] })
    expect(style('c-title')).toMatchObject({ ...typography.labelXlStrong, color: FIGMA[mode]['text/strong'] })
    expect(style('c-where')).toMatchObject({ ...typography.bodySm, color: FIGMA[mode]['text/subtle'] })
    expect(style('c-module')).toMatchObject({ width: 36, height: 36 })
  })

  it('« En cours », « 3 sur 8 » from the steps, the bar, « Reprendre » secondary and full width', () => {
    const onResume = jest.fn()
    inMode('light', <ResumeCard testID="c" module="Survey" title="Enquête arachide 2026" steps={8} done={3} onResume={onResume} />)
    expect(screen.getByText('En cours')).toBeTruthy()
    expect(screen.getByTestId('c-where').props.children).toBe('3 sur 8')
    expect(screen.getByTestId('c-progress').props.accessibilityLabel).toBe('Enquête arachide 2026, 3 sur 8')
    expect(style('c-resume')).toMatchObject({ height: 48, alignSelf: 'stretch', backgroundColor: FIGMA.light['bg/default'] })
    fireEvent.press(screen.getByTestId('c-resume'))
    expect(onResume).toHaveBeenCalledTimes(1)
  })
})
