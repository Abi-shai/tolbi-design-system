import { StyleSheet } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { Avatar, Badge, Button, Icon, ProgressBar, ThemeProvider, colors, control, display, typography } from '..'

/** A rendered host node, as `toJSON()` returns it. */
interface ReactTestRendererJSON {
  type: string
  props: Record<string, unknown>
  children: (ReactTestRendererJSON | string)[] | null
}

const flat = (style: unknown) => StyleSheet.flatten(style as never) as Record<string, unknown>
const light = colors.light
const dark = colors.dark

/** Every node of a rendered tree, depth first. */
function* nodes(n: ReactTestRendererJSON | ReactTestRendererJSON[] | string | null): Generator<ReactTestRendererJSON> {
  if (!n || typeof n === 'string') return
  if (Array.isArray(n)) {
    for (const c of n) yield* nodes(c)
    return
  }
  yield n
  for (const c of n.children ?? []) yield* nodes(c as ReactTestRendererJSON)
}
const svgs = (tree: ReturnType<typeof render>) => [...nodes(tree.toJSON() as ReactTestRendererJSON | null)].filter((n) => n.type === 'RNSVGSvgView')
/** The drawing of an icon (its shapes, its ink), without the box — what tells two glyphs apart. */
const drawing = (n: ReactTestRendererJSON) => JSON.stringify(n.children)
const glyph = (name: Parameters<typeof Icon>[0]['name'], size: number, color: string, weight?: 1.5 | 2 | 2.5) =>
  drawing(svgs(render(<Icon name={name} size={size} color={color} weight={weight} />))[0])

describe('Button', () => {
  const box = () => flat(screen.getByRole('button').props.style)

  it('is md and primary by default: 48 high, curved 14, the brand fill and its ink', () => {
    render(<Button label="Nouvelle visite" />)
    expect(box()).toMatchObject({ height: 48, borderRadius: 14, backgroundColor: light.bg.brandSolid, borderWidth: 0 })
    const label = flat(screen.getByText('Nouvelle visite').props.style)
    expect(label).toMatchObject({ ...typography.labelLgStrong, color: light.text.onBrandSolid })
  })

  it('takes Figma\'s ladder: lg 56 / 16 / label-xl-strong, sm 36 / 10 touched as 48', () => {
    const { rerender } = render(<Button label="A" size="lg" />)
    expect(box()).toMatchObject({ height: control.height.lg, borderRadius: control.radius.lg })
    expect(flat(screen.getByText('A').props.style).fontSize).toBe(typography.labelXlStrong.fontSize)
    rerender(<Button label="A" size="sm" />)
    expect(box()).toMatchObject({ height: 36, borderRadius: 10 })
    expect(screen.getByRole('button').props.hitSlop).toEqual({ top: 6, bottom: 6 })
  })

  it('paints each style from the Figma component', () => {
    const { rerender } = render(<Button label="A" variant="secondary" />)
    expect(box()).toMatchObject({ backgroundColor: light.bg.default, borderColor: light.border.default, borderWidth: 1 })
    rerender(<Button label="A" variant="danger-secondary" />)
    expect(box()).toMatchObject({ backgroundColor: light.bg.errorSubtle, borderColor: light.border.errorSolid })
    rerender(<Button label="A" variant="danger" />)
    expect(box()).toMatchObject({ backgroundColor: light.bg.errorSolid, borderWidth: 0 })
    expect(flat(screen.getByText('A').props.style).color).toBe(light.text.onErrorSolid)
  })

  it('darkens under the finger', () => {
    render(<Button label="A" variant="secondary" />)
    // Pressable's own state is not reachable from a test event; its style function is the contract.
    let pressable = screen.getByRole('button').parent
    while (pressable && typeof pressable.props.style !== 'function') pressable = pressable.parent
    const style = pressable?.props.style as (s: { pressed: boolean }) => unknown
    expect(flat(style({ pressed: true })).backgroundColor).toBe(light.bg.neutral)
    expect(flat(style({ pressed: false })).backgroundColor).toBe(light.bg.default)
  })

  it('presses, and a disabled one does not — it greys and says so', () => {
    const onPress = jest.fn()
    const { rerender } = render(<Button label="A" onPress={onPress} />)
    fireEvent.press(screen.getByRole('button'))
    expect(onPress).toHaveBeenCalledTimes(1)
    rerender(<Button label="A" onPress={onPress} disabled />)
    fireEvent.press(screen.getByRole('button'))
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button').props.accessibilityState).toMatchObject({ disabled: true })
    expect(box().backgroundColor).toBe(light.bg.disabled)
    expect(flat(screen.getByText('A').props.style).color).toBe(light.text.disabled)
  })

  it('loading keeps its name and its width, says « Un instant… » to the eye only, and is busy', () => {
    const onPress = jest.fn()
    render(<Button label="Envoyer" onPress={onPress} loading />)
    const button = screen.getByRole('button')
    expect(button.props.accessibilityLabel).toBe('Envoyer')
    expect(button.props.accessibilityState).toMatchObject({ busy: true, disabled: true })
    fireEvent.press(button)
    expect(onPress).not.toHaveBeenCalled()
    expect(box().backgroundColor).toBe(light.bg.brandSubtle)
    // The label is still laid out (the width holds) but unseen; the busy words are seen, not read.
    let body = screen.getByText('Envoyer', { includeHiddenElements: true }).parent
    while (body && flat(body.props.style)?.opacity === undefined) body = body.parent
    expect(flat(body?.props.style).opacity).toBe(0)
    expect(screen.queryByText('Un instant…')).toBeNull()
    expect(screen.getByText('Un instant…', { includeHiddenElements: true })).toBeTruthy()
  })

  it('Figma\'s strokes: 2px for the glyph and the chevron at every size, 2.5px for the busy sign', () => {
    let tree = render(<Button label="A" icon="plus" size="sm" />)
    expect(drawing(svgs(tree)[0])).toBe(glyph('plus', 16, light.text.onBrandSolid, 2))
    tree = render(<Button label="A" variant="text" size="sm" />)
    expect(drawing(svgs(tree)[0])).toBe(glyph('chevron-right', 14, light.text.brand, 2))
    tree = render(<Button label="A" loading />)
    const sign = svgs(tree).find((n) => drawing(n) === glyph('loader-circle', 18, light.text.onBrandSubtle, 2.5))
    expect(sign).toBeTruthy()
  })

  it('`text` goes somewhere: its chevron after the words, and no leading glyph', () => {
    const tree = render(<Button label="Voir tout" variant="text" icon="plus" />)
    const marks = svgs(tree)
    expect(marks).toHaveLength(1)
    expect(drawing(marks[0])).toBe(glyph('chevron-right', 18, light.text.brand))
  })

  it('carries a leading glyph in its ink', () => {
    const tree = render(<Button label="Nouvelle visite" icon="plus" size="lg" />)
    expect(drawing(svgs(tree)[0])).toBe(glyph('plus', 22, light.text.onBrandSolid))
  })
})

describe('Badge', () => {
  const pill = () => flat(screen.getByTestId('b').props.style)

  it('a status is a tint, its exact ink and its glyph — the tone picks all three', () => {
    const tree = render(<Badge testID="b" label="Validé" tone="success" />)
    expect(pill()).toMatchObject({ backgroundColor: light.bg.successSubtle, borderRadius: 9999 })
    expect(flat(screen.getByText('Validé').props.style)).toMatchObject({ ...typography.labelMdStrong, color: light.text.onSuccessSubtle })
    expect(drawing(svgs(tree)[0])).toBe(glyph('circle-check', 14, light.text.onSuccessSubtle, 1.5))
  })

  it('warning and error carry their own glyphs; neutral and brand none', () => {
    let tree = render(<Badge label="À revoir" tone="warning" />)
    expect(drawing(svgs(tree)[0])).toBe(glyph('triangle-alert', 14, light.text.onWarningSubtle, 1.5))
    tree = render(<Badge label="Échec" tone="error" />)
    expect(drawing(svgs(tree)[0])).toBe(glyph('circle-x', 14, light.text.onErrorSubtle, 1.5))
    expect(svgs(render(<Badge label="Brouillon" />))).toHaveLength(0)
    expect(svgs(render(<Badge label="Nouveau" tone="brand" />))).toHaveLength(0)
  })

  it('md is the head of a record: label-lg-strong and a 16 glyph', () => {
    const tree = render(<Badge label="Validé" tone="success" size="md" />)
    expect(flat(screen.getByText('Validé').props.style).fontSize).toBe(typography.labelLgStrong.fontSize)
    expect(drawing(svgs(tree)[0])).toBe(glyph('circle-check', 16, light.text.onSuccessSubtle, 1.5))
  })

  it('a category is a dot of its hue and the word in plain ink — no pill, and it wins over tone', () => {
    render(<Badge testID="b" label="Arachide" color="blue-light" tone="error" />)
    expect(pill().backgroundColor).toBeUndefined()
    const dot = screen.getByTestId('b').children[0] as unknown as { props: { style: unknown } }
    expect(flat(dot.props.style).backgroundColor).toBe(display.blueLight[500])
    expect(flat(screen.getByText('Arachide').props.style)).toMatchObject({ ...typography.labelMd, color: light.text.default })
  })

  it('follows the mode', () => {
    render(<ThemeProvider mode="dark"><Badge testID="b" label="Validé" tone="success" /></ThemeProvider>)
    expect(pill().backgroundColor).toBe(dark.bg.successSubtle)
  })
})

describe('Avatar', () => {
  const tile = () => flat(screen.getByTestId('a', { includeHiddenElements: true }).props.style)

  it('is grey, round and 40 without a hue, with its hairline', () => {
    render(<Avatar testID="a" initials="AN" />)
    expect(tile()).toMatchObject({ width: 40, height: 40, borderRadius: 9999, backgroundColor: light.bg.neutral, borderColor: light.border.default, borderWidth: 1 })
  })

  it('never wears the brand green: a hue is categorical, 50 / 200 / 700, and its tint rule in dark', () => {
    render(<Avatar testID="a" initials="AN" hue="pink" />)
    expect(tile()).toMatchObject({ backgroundColor: display.pink[50], borderColor: display.pink[200] })
    expect(flat(screen.getByText('AN', { includeHiddenElements: true }).props.style).color).toBe(display.pink[700])
    screen.unmount()
    render(<ThemeProvider mode="dark"><Avatar testID="a" initials="AN" hue="pink" /></ThemeProvider>)
    expect(tile()).toMatchObject({ backgroundColor: display.pink.darkSubtle, borderColor: display.pink.darkBorder })
    for (const c of Object.values(tile())) expect(c).not.toBe(light.bg.brandSubtle)
  })

  it('yellow is the accent pair', () => {
    render(<Avatar testID="a" initials="AN" hue="yellow" />)
    expect(tile()).toMatchObject({ backgroundColor: light.bg.accent, borderColor: light.border.onAccentSubtle })
  })

  it('an organisation is a square curved at a quarter of its side, with one bigger letter', () => {
    render(<Avatar testID="a" initials="T" hue="blue" shape="square" size={48} />)
    expect(tile().borderRadius).toBe(12)
    expect(flat(screen.getByText('T', { includeHiddenElements: true }).props.style).fontSize).toBe(20)
  })

  it('on a tinted or dark ground it takes a 2 ring of the page\'s white', () => {
    render(<Avatar testID="a" initials="AN" ring />)
    expect(tile()).toMatchObject({ borderWidth: 2, borderColor: light.bg.default })
  })

  it('is an image when named, decoration otherwise', () => {
    const { rerender } = render(<Avatar initials="AN" label="Awa Ndiaye" />)
    expect(screen.getByRole('image', { name: 'Awa Ndiaye' })).toBeTruthy()
    rerender(<Avatar initials="AN" />)
    expect(screen.queryByRole('image')).toBeNull()
  })

  it('an action shaped like an avatar shows its glyph instead of letters', () => {
    const tree = render(<Avatar icon="plus" size={56} />)
    expect(drawing(svgs(tree)[0])).toBe(glyph('plus', 24, light.text.default))
  })
})

describe('ProgressBar', () => {
  const bar = () => screen.getByRole('progressbar')

  it('is a 6 high track, the brand fill at its value, clamped and read', () => {
    render(<ProgressBar value={140} accessibilityLabel="Crédit consommé" />)
    expect(bar().props.accessibilityValue).toEqual({ min: 0, max: 100, now: 100 })
    expect(bar().props.accessibilityLabel).toBe('Crédit consommé')
    const track = (screen.toJSON() as ReactTestRendererJSON).children?.[0] as ReactTestRendererJSON
    const fill = track.children?.[1] as ReactTestRendererJSON
    expect(flat(fill.props.style)).toMatchObject({ width: '100%', height: 6, backgroundColor: light.bg.brandSolid })
  })

  it('cut into steps, a step is done once the value reaches its share', () => {
    render(<ProgressBar value={60} steps={5} />)
    const pieces = (bar().children as unknown as { props: { style: unknown } }[]).map((c) => flat(c.props.style))
    expect(pieces).toHaveLength(5)
    expect(pieces.map((p) => p.backgroundColor)).toEqual([
      light.bg.brandSolid, light.bg.brandSolid, light.bg.brandSolid, light.bg.neutral, light.bg.neutral,
    ])
    expect(flat(bar().props.style).gap).toBe(4)
  })

  it('on the inverse ground: its partner ink, and that ink at 30 % for what is left — in both modes', () => {
    render(<ProgressBar value={50} steps={2} surface="inverse" />)
    let pieces = (bar().children as unknown as { props: { style: unknown } }[]).map((c) => flat(c.props.style))
    expect(pieces[0]).toMatchObject({ backgroundColor: light.text.onInverse, opacity: 1 })
    expect(pieces[1]).toMatchObject({ backgroundColor: light.text.onInverse, opacity: 0.3 })
    screen.unmount()
    // The inverse ground turns light in dark mode (ADR-0029): white would vanish on it.
    render(<ThemeProvider mode="dark"><ProgressBar value={50} steps={2} surface="inverse" /></ThemeProvider>)
    pieces = (bar().children as unknown as { props: { style: unknown } }[]).map((c) => flat(c.props.style))
    expect(pieces[0].backgroundColor).toBe(dark.text.onInverse)
    expect(dark.text.onInverse).not.toBe(dark.text.onBrandSolid)
  })
})
