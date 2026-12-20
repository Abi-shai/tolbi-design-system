import { StyleSheet } from 'react-native'
import { render, screen } from '@testing-library/react-native'
import { ModuleGrid, ModuleTile, type ModuleName } from '..'

/** The home page, adoption (20 Dec.): the grid `ModuleTile` promised. */
const flat = (style: unknown) => (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>
const cell = (i: number) => flat(screen.getByTestId(`g-cell-${i}`).props.style)
const MODULES: ModuleName[] = ['Yield', 'Scan', 'Survey', 'Trace', 'ID', 'Data', 'Finance']
const grid = (count: number, columns?: number) => (
  <ModuleGrid testID="g" columns={columns}>
    {MODULES.slice(0, count).map((m) => <ModuleTile key={m} module={m} onPress={() => {}} />)}
  </ModuleGrid>
)
const corners = (s: Record<string, unknown>) => [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius]

describe('ModuleGrid — ListGroup\'s rule in two directions', () => {
  it('three columns, a seam of 3 both ways, every cell a column wide', () => {
    render(grid(6))
    expect(flat(screen.getByTestId('g').props.style)).toMatchObject({ gap: 3 })
    for (let i = 0; i < 6; i++) expect(cell(i)).toMatchObject({ flex: 1, flexBasis: 0, overflow: 'hidden' })
  })

  it('a full grid rounds its four outer corners at 20, every other corner keeps the tile\'s 6', () => {
    render(grid(6))
    expect(corners(cell(0))).toEqual([20, 6, 6, 6])
    expect(corners(cell(2))).toEqual([6, 20, 6, 6])
    expect(corners(cell(3))).toEqual([6, 6, 6, 20])
    expect(corners(cell(5))).toEqual([6, 6, 20, 6])
    expect(corners(cell(4))).toEqual([6, 6, 6, 6])
  })

  it('an incomplete last row: empty cells stay ground, the contour follows the tiles', () => {
    render(grid(7))
    // 7 in 3 columns: the last row holds one tile and two empty cells.
    expect(corners(cell(6))).toEqual([6, 6, 20, 20])
    expect(corners(cell(5))).toEqual([6, 6, 20, 6]) // above the first empty cell, at the right edge
    expect(corners(cell(4))).toEqual([6, 6, 6, 6])
    expect(cell(7).borderTopLeftRadius).toBeUndefined()
    expect(screen.getByTestId('g-cell-8').children).toHaveLength(0)
  })

  it('a single short row keeps its tiles a column wide, its own ends rounded', () => {
    render(grid(2))
    expect(corners(cell(0))).toEqual([20, 6, 6, 20])
    expect(corners(cell(1))).toEqual([6, 20, 20, 6])
    expect(cell(2)).toMatchObject({ flex: 1 })
  })

  it('takes another number of columns', () => {
    render(grid(4, 2))
    expect(corners(cell(1))).toEqual([6, 20, 6, 6])
    expect(corners(cell(3))).toEqual([6, 6, 20, 6])
  })
})
