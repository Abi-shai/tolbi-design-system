import { render, screen } from '@testing-library/react-native'
import { EmptyState, ModuleIcon, ThemeProvider } from '..'

/**
 * An empty module screen's sign (owner, 23 Dec., Figma 1049:6039): the module's drawing in black and
 * white, 44, above « Vous n’avez pas encore fait de collecte ».
 */
interface Node {
  type: string
  props: Record<string, unknown>
  children: (Node | string)[] | null
}
const walk = (n: Node | string | null): Node[] => (!n || typeof n === 'string' ? [] : [n, ...(n.children ?? []).flatMap((c) => walk(c as Node))])
/** react-native-svg hands its colours on as ARGB integers. */
const hex = (c: unknown) => {
  const p = (c as { payload: number } | undefined)?.payload
  return p === undefined ? undefined : '#' + (p & 0xffffff).toString(16).padStart(6, '0')
}
const strokes = (root: Node | null) => walk(root).filter((n) => n.type === 'RNSVGPath').map((n) => hex(n.props.stroke))

describe('ModuleIcon monochrome', () => {
  it('as drawn by default: Collect’s yellow lines and green checks', () => {
    const t = render(<ModuleIcon module="Survey" variant="illustration" />).toJSON() as Node
    expect(strokes(t)).toEqual(['#fac720', '#fac720', '#fac720', '#066938', '#066938', '#066938'])
  })

  it('in black and white, each colour the grey of its luminosity — Figma’s blend (0.3 R + 0.59 G + 0.11 B)', () => {
    const t = render(<ModuleIcon module="Survey" variant="illustration" monochrome />).toJSON() as Node
    // #FAC720 → 196, #066938 → 70.
    expect(strokes(t)).toEqual(['#c4c4c4', '#c4c4c4', '#c4c4c4', '#464646', '#464646', '#464646'])
  })

  it('every colour of every drawing goes through the ink: monochrome, no hue is left', () => {
    for (const module of ['Carbone', 'Inset', 'Source', 'Call', 'Scan', 'Data', 'ID', 'Redd+', 'Forest', 'Survey', 'Yield', 'Trace', 'Finance'] as const)
      for (const variant of ['illustration', 'logo'] as const) {
        const t = render(<ModuleIcon module={module} variant={variant} monochrome />).toJSON() as Node
        const colours = walk(t).flatMap((n) => [n.props.stroke, n.props.fill]).map(hex).filter((c): c is string => !!c)
        for (const c of colours) expect([module, variant, c.slice(1, 3) === c.slice(3, 5) && c.slice(3, 5) === c.slice(5, 7)]).toEqual([module, variant, true])
      }
  })
})

describe('EmptyState screen, module', () => {
  it('the module’s drawing in black and white at 44 instead of the tile, decoration', () => {
    render(
      <ThemeProvider mode="light">
        <EmptyState testID="e" module="Survey" title="Vous n’avez pas encore fait de collecte" description="Les collectes que vous faites apparaîtront ici." />
      </ThemeProvider>,
    )
    expect(screen.queryByTestId('e-tile', { includeHiddenElements: true })).toBeNull()
    const sign = screen.getByTestId('e-module', { includeHiddenElements: true })
    expect(sign.props).toMatchObject({ accessible: false, importantForAccessibility: 'no-hide-descendants' })
    expect(sign.props.style).toEqual(expect.arrayContaining([{ width: 44, height: 44 }]))
    expect(strokes(sign as unknown as Node)).toContain('#464646')
  })

  it('only for `empty`: the other kinds keep the tile that says why', () => {
    render(<EmptyState testID="e" kind="offline" module="Survey" title="Cette page a besoin du réseau" />)
    expect(screen.queryByTestId('e-module', { includeHiddenElements: true })).toBeNull()
    expect(screen.getByTestId('e-tile', { includeHiddenElements: true })).toBeTruthy()
  })
})
