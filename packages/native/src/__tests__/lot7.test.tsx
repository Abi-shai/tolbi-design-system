import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { ActionFooter, Banner, Icon, ProgressStep, ThemeProvider, typography, type IconName } from '..'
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

/** The Figma mobile file's variables, Clair / Sombre (read 19 Dec.) — what the three sets bind. */
const FIGMA = {
  light: {
    'bg/default': '#ffffff', 'bg/warning-subtle': '#fffaeb', 'bg/brand-subtle': '#e6f0eb', 'bg/success-subtle': '#ecfdf3', 'bg/error-subtle': '#fef3f2',
    'bg/brand-solid': '#056033', 'text/on-warning-subtle': '#b54708', 'text/on-brand-subtle': '#044b28', 'text/on-success-subtle': '#067647',
    'text/on-error-subtle': '#b42318', 'text/on-brand-solid': '#ffffff', 'text/strong': '#101828', 'text/subtle': '#475467', 'text/brand': '#056033',
    'border/default': '#d0d5dd', 'mobile/ground': '#eaecf0',
  },
  dark: {
    'bg/default': '#18201c', 'bg/warning-subtle': '#2c2a1a', 'bg/brand-subtle': '#142e22', 'bg/success-subtle': '#182e23', 'bg/error-subtle': '#372520',
    'bg/brand-solid': '#066938', 'text/on-warning-subtle': '#f79009', 'text/on-brand-subtle': '#8cbaa3', 'text/on-success-subtle': '#17b26a',
    'text/on-error-subtle': '#f97066', 'text/on-brand-solid': '#ffffff', 'text/strong': '#d9e2de', 'text/subtle': '#a0b1a8', 'text/brand': '#8cbaa3',
    'border/default': '#46584f', 'mobile/ground': '#080c0a',
  },
} as const
const MODES = ['light', 'dark'] as const
type Key = keyof (typeof FIGMA)['light']

describe('Banner', () => {
  const KINDS = [
    ['pending', 'bg/warning-subtle', 'text/on-warning-subtle', 'cloud-upload'],
    ['sending', 'bg/brand-subtle', 'text/on-brand-subtle', 'refresh-cw'],
    ['sent', 'bg/success-subtle', 'text/on-success-subtle', 'circle-check'],
    ['failed', 'bg/error-subtle', 'text/on-error-subtle', 'circle-alert'],
    ['action', 'bg/warning-subtle', 'text/on-warning-subtle', 'message-square-text'],
  ] as const

  for (const mode of MODES) {
    it.each(KINDS)(`${mode}: %s — 48 high, 16 / 4 inside, 10 between, the tint and its exact ink, its sign`, (kind, ground, ink, sign) => {
      const reference = glyph(sign, 20, 2, FIGMA[mode][ink as Key])
      inMode(mode, <Banner testID="b" kind={kind} message="3 réponses attendent le réseau" count="2/5" />)
      expect(style('b')).toMatchObject({
        flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, paddingLeft: 16, paddingRight: 4,
        backgroundColor: FIGMA[mode][ground as Key],
      })
      expect(style('b-message')).toMatchObject({ ...typography.labelMdStrong, color: FIGMA[mode][ink as Key], flex: 1 })
      expect(screen.getByTestId('b-message').props.numberOfLines).toBe(1)
      expect(drawing(svgs()[0])).toBe(reference)
    })
  }

  it.each(MODES)('pending and action: a chevron 18 at 2 in the ink, the whole band a button (%s)', (mode) => {
    const chevron = glyph('chevron-right', 18, 2, FIGMA[mode]['text/on-warning-subtle'])
    const onPress = jest.fn()
    inMode(mode, <Banner testID="b" kind="pending" message="3 réponses attendent le réseau" onPress={onPress} />)
    expect(drawing(svgs()[1])).toBe(chevron)
    expect(screen.getByTestId('b').props).toMatchObject({ accessibilityRole: 'button', accessibilityLabel: '3 réponses attendent le réseau' })
    fireEvent.press(screen.getByTestId('b'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('action takes the product’s sign', () => {
    const reference = glyph('cloud-upload', 20, 2, FIGMA.light['text/on-warning-subtle'])
    render(<Banner kind="action" icon="cloud-upload" message="2 visites à reprendre" />)
    expect(drawing(svgs()[0])).toBe(reference)
  })

  it.each(['sending', 'sent'] as const)('%s: the count at the end, in the ink; no chevron, no button; announced', (kind) => {
    render(<Banner testID="b" kind={kind} message="Envoi des réponses" count="2/5" />)
    expect(style('b-count')).toMatchObject({ ...typography.labelMdStrong })
    expect(screen.getByText('2/5')).toBeTruthy()
    expect(screen.queryByTestId('b-chevron')).toBeNull()
    expect(screen.queryByTestId('b-retry')).toBeNull()
    expect(screen.getByTestId('b').props.accessibilityLiveRegion).toBe('polite')
  })

  it('a count is only for sending and sent', () => {
    render(<Banner testID="b" kind="pending" message="3 réponses attendent le réseau" count="2/5" />)
    expect(screen.queryByTestId('b-count')).toBeNull()
  })

  it('failed: one button, « Réessayer », that says it was pressed and holds while retrying', () => {
    const onRetry = jest.fn()
    const { rerender } = render(<Banner testID="b" kind="failed" message="L’envoi a échoué" onRetry={onRetry} />)
    expect(screen.queryByTestId('b-chevron')).toBeNull()
    fireEvent.press(screen.getByTestId('b-retry'))
    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('b-retry').props.accessibilityLabel).toBe('Réessayer')
    rerender(<Banner testID="b" kind="failed" message="L’envoi a échoué" onRetry={onRetry} retrying />)
    expect(screen.getByTestId('b-retry').props.accessibilityState).toMatchObject({ busy: true })
  })

  it.each(MODES)('failed: the retry is the danger-secondary sm button, with refresh-cw (%s)', (mode) => {
    const refresh = glyph('refresh-cw', 16, 2, FIGMA[mode]['text/on-error-subtle'])
    inMode(mode, <Banner testID="b" kind="failed" message="L’envoi a échoué" retryLabel="Renvoyer" />)
    expect(style('b-retry')).toMatchObject({ height: 36, alignSelf: 'center', backgroundColor: FIGMA[mode]['bg/error-subtle'] })
    expect(svgs().map(drawing)).toContain(refresh)
    expect(screen.getByText('Renvoyer')).toBeTruthy()
  })
})

describe('ProgressStep', () => {
  const step = (state: 'done' | 'current' | 'upcoming', last = false) => (
    <ProgressStep testID="s" state={state} index={2} title="Caméra" description="Pour savoir si vos photos de terrain seront nettes." last={last} />
  )

  it.each(MODES)('current: a full green disc, a white figure, the title in text/brand (%s)', (mode) => {
    inMode(mode, step('current'))
    expect(style('s-marker')).toMatchObject({ width: 32, height: 32, backgroundColor: FIGMA[mode]['bg/brand-solid'] })
    expect(style('s-index')).toMatchObject({ ...typography.labelMdStrong, color: FIGMA[mode]['text/on-brand-solid'] })
    expect(style('s-title')).toMatchObject({ ...typography.labelLgStrong, color: FIGMA[mode]['text/brand'] })
    expect(style('s-description')).toMatchObject({ ...typography.bodyMd, color: FIGMA[mode]['text/subtle'] })
  })

  it.each(MODES)('done: a white disc and a green check 18 at 2.5, the title in text/strong (%s)', (mode) => {
    const check = glyph('check', 18, 2.5, FIGMA[mode]['text/brand'])
    inMode(mode, step('done'))
    expect(style('s-marker')).toMatchObject({ backgroundColor: FIGMA[mode]['bg/default'] })
    expect(style('s-marker').borderWidth).toBeUndefined()
    expect(screen.queryByTestId('s-index')).toBeNull()
    expect(svgs().map(drawing)).toEqual([check])
    expect(style('s-title')).toMatchObject({ color: FIGMA[mode]['text/strong'] })
  })

  it.each(MODES)('upcoming: a grey ring of 1.5, a grey figure, the title in text/subtle (%s)', (mode) => {
    inMode(mode, step('upcoming'))
    expect(style('s-marker')).toMatchObject({ borderWidth: 1.5, borderColor: FIGMA[mode]['border/default'] })
    expect(style('s-marker').backgroundColor).toBeUndefined()
    expect(style('s-index')).toMatchObject({ color: FIGMA[mode]['text/subtle'] })
    expect(style('s-title')).toMatchObject({ color: FIGMA[mode]['text/subtle'] })
  })

  it.each(MODES)('the wire: 2 in border/default, running to the next marker (%s)', (mode) => {
    inMode(mode, step('done'))
    expect(style('s-wire')).toMatchObject({ width: 2, flex: 1, backgroundColor: FIGMA[mode]['border/default'] })
    expect(style('s-text')).toMatchObject({ gap: 2, paddingTop: 4, paddingBottom: 28 })
    expect(style('s')).toMatchObject({ flexDirection: 'row', gap: 12 })
  })

  it('last: no wire, no space under the text', () => {
    render(step('current', true))
    expect(screen.queryByTestId('s-wire')).toBeNull()
    expect(style('s-text')).toMatchObject({ paddingBottom: 0 })
  })

  it('one element to a screen reader: place, title, state, then why', () => {
    render(step('current'))
    expect(screen.getByTestId('s').props).toMatchObject({
      accessible: true,
      accessibilityLabel: '2. Caméra, En cours. Pour savoir si vos photos de terrain seront nettes.',
    })
  })
})

describe('ActionFooter', () => {
  const go = { label: 'Continuer', onPress: () => {} }
  // The host view carries the resting style; the pressed one is Button's own test (lot 1).
  const box = style

  it.each(MODES)('the ground, opaque: 12 above, 14 at the sides, 26 under, 12 between (%s)', (mode) => {
    inMode(mode, <ActionFooter testID="f" action={go} />)
    expect(style('f')).toMatchObject({ paddingTop: 12, paddingHorizontal: 14, paddingBottom: 26, gap: 12, backgroundColor: FIGMA[mode]['mobile/ground'] })
    expect(style('f').borderTopWidth).toBeUndefined()
  })

  it.each(MODES)('one button: primary, lg, full width (%s)', (mode) => {
    inMode(mode, <ActionFooter testID="f" action={go} />)
    expect(box('f-action')).toMatchObject({ height: 56, alignSelf: 'stretch', backgroundColor: FIGMA[mode]['bg/brand-solid'] })
    expect(screen.queryByTestId('f-secondary')).toBeNull()
  })

  it.each(MODES)('two: the main one on top, the second choice neutral under it (%s)', (mode) => {
    inMode(mode, <ActionFooter testID="f" action={{ label: 'Retour à Survey', onPress: () => {} }} secondaryAction={{ label: 'Nouvelle visite', onPress: () => {} }} />)
    const labels = screen.getAllByRole('button').map((b) => b.props.accessibilityLabel)
    expect(labels).toEqual(['Retour à Survey', 'Nouvelle visite'])
    expect(box('f-secondary')).toMatchObject({ height: 56, alignSelf: 'stretch', backgroundColor: FIGMA[mode]['bg/default'], borderColor: FIGMA[mode]['border/default'] })
  })

  it('neutral when the action is secondary on its screen; danger when it destroys', () => {
    const { rerender } = render(<ActionFooter testID="f" action={go} emphasis="neutral" />)
    expect(box('f-action')).toMatchObject({ backgroundColor: FIGMA.light['bg/default'] })
    rerender(<ActionFooter testID="f" action={go} emphasis="danger" secondaryAction={{ label: 'Annuler', onPress: () => {} }} />)
    expect(box('f-action').backgroundColor).not.toBe(FIGMA.light['bg/brand-solid'])
    expect(box('f-action').backgroundColor).not.toBe(FIGMA.light['bg/default'])
    expect(box('f-secondary')).toMatchObject({ backgroundColor: FIGMA.light['bg/default'] })
  })

  it('the end fade stands above the footer, and leaves when nothing passes under', () => {
    render(<ActionFooter testID="f" action={go} />)
    expect(style('f-fade')).toMatchObject({ position: 'absolute', bottom: '100%', height: 64, opacity: 1 })
    render(<ActionFooter testID="f" action={go} fade={false} />)
    expect(style('f-fade')).toMatchObject({ opacity: 0 })
  })

  it('a press reaches the action', () => {
    const onPress = jest.fn()
    render(<ActionFooter testID="f" action={{ label: 'Continuer', onPress }} />)
    fireEvent.press(screen.getByTestId('f-action'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})
