/**
 * A shadow scaled with the drawing it lifts: every length × k, the colours untouched. A map mark
 * that grows (a chosen pin, a larger group) grows its shadow with it, as Figma scales the effect.
 */
export const scaleShadow = (shadow: string, k: number) =>
  k === 1 ? shadow : shadow.replace(/(-?\d+(?:\.\d+)?)px/g, (_, n: string) => `${Number((Number(n) * k).toFixed(2))}px`)
