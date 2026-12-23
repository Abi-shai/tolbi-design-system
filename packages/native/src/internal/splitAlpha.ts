/**
 * A resolved colour split into its opaque colour and its alpha — for a gradient stop. react-native-svg
 * keeps a stop's RGB and replaces its alpha with `stopOpacity`, so a translucent token (the map's
 * 72 % glass) must reach a stop as its opaque colour, its alpha moved into `stopOpacity`.
 */
export function splitAlpha(colour: string): { colour: string; alpha: number } {
  const m = colour.match(/^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/)
  if (!m) return { colour, alpha: 1 }
  const hex = [m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, '0')).join('')
  return { colour: `#${hex}`, alpha: m[4] === undefined ? 1 : Number(m[4]) }
}
