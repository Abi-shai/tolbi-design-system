import { Children, type ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'

export interface ModuleGridProps {
  /** `ModuleTile`s, in reading order. */
  children: ReactNode
  /** How many tiles a row holds — 3 on the home page. */
  columns?: number
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** `ListGroup`'s seam, in both directions: 3 — under the spacing ramp on purpose, a seam, not a rhythm. */
const SEAM = 3

/**
 * Only the modules the user may open are given to it: a module without access is **not shown**, there
 * is no locked tile (the owner's rule, 20 Dec.).
 *
 * The home page's grid of modules — `ListGroup`'s rule in two directions (asked for by the app, 20 Dec.:
 * `ModuleTile` promised it and the kit did not export it). Each tile keeps its own white and its
 * corners of 6; the grid leaves 3 between them, so the grey ground shows as a seam, and rounds **the
 * outer corners of its contour** at `radius.block` (20).
 *
 * Every row has `columns` cells, so a tile is a column wide whatever the row holds. An incomplete last
 * row leaves its cells empty — the grey ground — and the contour follows the tiles: the last tile's
 * corner rounds at the bottom, and so does the corner above the first empty cell.
 */
export function ModuleGrid({ children, columns = 3, testID, style }: ModuleGridProps) {
  const { radius } = useTheme()
  const tiles = Children.toArray(children)
  const n = Math.max(1, Math.floor(columns))
  const rows = Math.ceil(tiles.length / n)
  const lastRowCount = tiles.length - (rows - 1) * n
  const outer = radius.block
  const inner = radius.inner

  const corners = (i: number): ViewStyle => {
    const row = Math.floor(i / n)
    const col = i % n
    const lastRow = row === rows - 1
    const rowEnd = lastRow ? lastRowCount - 1 : n - 1
    // A tile is at the contour's bottom when nothing sits under it.
    const bottom = lastRow || (row === rows - 2 && col >= lastRowCount)
    return {
      borderTopLeftRadius: row === 0 && col === 0 ? outer : inner,
      borderTopRightRadius: row === 0 && col === Math.min(n, tiles.length) - 1 ? outer : inner,
      borderBottomLeftRadius: lastRow && col === 0 ? outer : inner,
      borderBottomRightRadius: bottom && (col === rowEnd || (!lastRow && col === n - 1)) ? outer : inner,
    }
  }

  return (
    <View testID={testID} style={[{ gap: SEAM }, style]}>
      {Array.from({ length: rows }, (_, r) => (
        <View key={r} style={{ flexDirection: 'row', gap: SEAM }}>
          {Array.from({ length: n }, (_, c) => {
            const i = r * n + c
            const tile = tiles[i]
            return (
              <View
                key={c}
                testID={testID ? `${testID}-cell-${i}` : undefined}
                // The cell clips its tile to the contour's corners; an empty cell is the ground.
                style={[{ flex: 1, flexBasis: 0, overflow: 'hidden' }, tile !== undefined ? corners(i) : null]}
              >
                {tile ?? null}
              </View>
            )
          })}
        </View>
      ))}
    </View>
  )
}
