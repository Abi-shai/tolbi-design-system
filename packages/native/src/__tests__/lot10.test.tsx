import type { ReactElement } from 'react'
import { StyleSheet } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { Icon, ProfileIllustration, ProfileThumbnail, ThemeProvider, TopAppBar, profileNames, type IconName } from '..'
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

/**
 * The Figma mobile file's variables, Clair / Sombre (read 19 Dec.) — what « Haut d'onboarding » binds;
 * its glyphs are now « Bouton à icône » (655:4327), whose standard ink is text/strong.
 */
const FIGMA = {
  light: { 'text/strong': '#101828', 'text/disabled': '#667085', 'bg/neutral': '#f2f4f7', 'bg/brand-solid': '#056033' },
  dark: { 'text/strong': '#d9e2de', 'text/disabled': '#5c7066', 'bg/neutral': '#36453d', 'bg/brand-solid': '#066938' },
} as const
const MODES = ['light', 'dark'] as const

describe('ProfileIllustration', () => {
  it("draws Figma's four variants on the 512 grid, at the size asked", () => {
    expect(profileNames).toEqual(['Agent terrain', 'Producteur', 'Membre', 'Plateforme web'])
    for (const profile of profileNames) {
      render(<ProfileIllustration testID="p" profile={profile} size={52} />)
      expect(style('p')).toMatchObject({ width: 52, height: 52 })
      expect(svgs()).toHaveLength(1)
      expect(svgs()[0].props).toMatchObject({ width: 52, height: 52, vbWidth: 512, vbHeight: 512 })
    }
    render(<ProfileIllustration testID="p" profile="Membre" />)
    expect(style('p')).toMatchObject({ width: 124, height: 124 })
  })

  it('named by its profile by default; `null` is decoration', () => {
    render(<ProfileIllustration testID="p" profile="Producteur" />)
    expect(screen.getByTestId('p').props).toMatchObject({ accessible: true, accessibilityRole: 'image', accessibilityLabel: 'Producteur' })
    render(<ProfileIllustration testID="p" profile="Producteur" label={null} />)
    expect(screen.getByTestId('p', { includeHiddenElements: true }).props).toMatchObject({ accessible: false, importantForAccessibility: 'no-hide-descendants' })
  })

  it("keeps the producer's inside stroke: its mask is drawn white, and two copies never share an id", () => {
    render(
      <>
        <ProfileIllustration profile="Producteur" />
        <ProfileIllustration profile="Producteur" />
      </>,
    )
    const masks = all().filter((n) => n.type === 'RNSVGMask')
    expect(masks).toHaveLength(2)
    expect(new Set(masks.map((m) => m.props.name)).size).toBe(2)
    for (const m of masks) {
      const content = [...nodes(m.children as Node[])].filter((n) => n.type === 'RNSVGPath')
      expect(content).toHaveLength(1)
      expect(content[0].props.fill).toMatchObject({ payload: 0xffffffff })
    }
    const masked = all().filter((n) => n.type === 'RNSVGPath' && n.props.mask)
    expect(masked.map((n) => n.props.mask).sort()).toEqual(masks.map((m) => m.props.name).sort())
    const clips = all().filter((n) => n.type === 'RNSVGClipPath').map((n) => n.props.name)
    expect(new Set(clips).size).toBe(2)
  })
})

describe('ProfileThumbnail', () => {
  it('cuts the 124 drawing to an 88 frame at −18 / −18, corners 12', () => {
    render(<ProfileThumbnail testID="t" profile="Agent terrain" />)
    expect(style('t')).toMatchObject({ width: 88, height: 88, borderRadius: 12, overflow: 'hidden' })
    expect(style('t-illustration')).toMatchObject({ width: 124, height: 124, position: 'absolute', left: -18, top: -18 })
  })

  it('round is the pill; the name passes to the drawing', () => {
    render(<ProfileThumbnail testID="t" profile="Membre" shape="round" />)
    expect(style('t').borderRadius).toBe(9999)
    expect(screen.getByTestId('t-illustration').props.accessibilityLabel).toBe('Membre')
    render(<ProfileThumbnail testID="t" profile="Membre" label={null} />)
    expect(screen.getByTestId('t-illustration', { includeHiddenElements: true }).props.accessible).toBe(false)
  })
})

describe('TopAppBar flow (the sign-up\'s bar, once OnboardingTopBar)', () => {
  const seven = (done: number) => ({ steps: 7, done, label: 'Inscription' })
  const segments = () => screen.getByTestId('o-progress-bar').children as unknown as { props: { style: unknown } }[]

  it("Figma's row: no band, 52, 4 above, 8 at the sides, 48 round targets, the progress between them", () => {
    render(<TopAppBar variant="flow" testID="o" progress={seven(3)} onBack={() => {}} onClose={() => {}} />)
    expect(style('o').backgroundColor).toBeUndefined()
    expect(style('o-row')).toMatchObject({ flexDirection: 'row', alignItems: 'center', height: 52, paddingTop: 4, paddingHorizontal: 8 })
    for (const part of ['o-back', 'o-close']) expect(style(part)).toMatchObject({ width: 48, height: 48, borderRadius: 9999 })
    expect(style('o-progress')).toMatchObject({ flex: 1 })
  })

  it.each(MODES)('%s — the segmented ProgressBar, the glyphs in Figma’s colours; waiting greys and disables', (mode) => {
    const f = FIGMA[mode]
    const back = glyph('arrow-left', 24, 2.5, f['text/strong'])
    const quit = glyph('x', 24, 2.5, f['text/strong'])
    inMode(mode, <TopAppBar variant="flow" testID="o" progress={seven(2)} onBack={() => {}} onClose={() => {}} />)
    const fills = segments().map((c) => flat(c.props.style).backgroundColor)
    expect(fills).toEqual([...Array(2).fill(f['bg/brand-solid']), ...Array(5).fill(f['bg/neutral'])])
    expect(svgs().map(drawing)).toEqual(expect.arrayContaining([back, quit]))

    const backOff = glyph('arrow-left', 24, 2.5, f['text/disabled'])
    const onBack = jest.fn()
    const onClose = jest.fn()
    inMode(mode, <TopAppBar variant="flow" testID="o" progress={seven(2)} waiting onBack={onBack} onClose={onClose} />)
    expect(svgs().map(drawing)).toContain(backOff)
    for (const part of ['o-back', 'o-close']) {
      expect(screen.getByTestId(part).props.accessibilityState).toMatchObject({ disabled: true })
      fireEvent.press(screen.getByTestId(part))
    }
    expect(onBack).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
    expect(segments()).toHaveLength(7)
  })

  it('one segment per step, read as « 3 sur 7 »', () => {
    render(<TopAppBar variant="flow" testID="o" progress={seven(3)} onClose={() => {}} />)
    expect(segments()).toHaveLength(7)
    expect(screen.getByTestId('o-progress-bar').props).toMatchObject({
      accessibilityRole: 'progressbar',
      accessibilityLabel: 'Inscription',
      accessibilityValue: { min: 0, max: 7, now: 3, text: '3 sur 7' },
    })
  })

  it('no progress: its place kept, nothing read; the ✕ stays', () => {
    render(<TopAppBar variant="flow" testID="o" onBack={() => {}} onClose={() => {}} />)
    expect(style('o-progress')).toMatchObject({ flex: 1 })
    expect(screen.queryByTestId('o-progress-bar')).toBeNull()
    expect(screen.getByLabelText('Quitter')).toBeTruthy()
  })

  it('« Retour » and « Quitter » do what they say; a missing control keeps its place', () => {
    const onBack = jest.fn()
    const onClose = jest.fn()
    render(<TopAppBar variant="flow" testID="o" progress={seven(1)} onBack={onBack} onClose={onClose} />)
    fireEvent.press(screen.getByLabelText('Retour'))
    fireEvent.press(screen.getByLabelText('Quitter'))
    expect(onBack).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
    render(<TopAppBar variant="flow" testID="o" progress={seven(1)} onClose={onClose} />)
    expect(screen.queryByLabelText('Retour')).toBeNull()
    expect(style('o-back')).toMatchObject({ width: 48, height: 48 })
  })

  it('runs under the status bar like the other forms: the safe area’s top, or topInset', () => {
    render(<TopAppBar variant="flow" testID="o" topInset={20} onClose={() => {}} />)
    expect(style('o').paddingTop).toBe(20)
  })
})
