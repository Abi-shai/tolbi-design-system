import outer from '../Logo/logo-icon-outer.svg?raw'
import inner from '../Logo/logo-icon-inner.svg?raw'
import wordmark from '../Logo/logo-wordmark.svg?raw'

/**
 * The Tolbi lockup as one image, for the running foot (ADR-0254). A margin box
 * prints text, counters and `url()` images, never a component — so the
 * lockup `Logo` draws from three files is composed here into one SVG, at the
 * lockup's own proportions (`Logo`'s ratios at 32: the inner mark at
 * 7.26 / 7.22, the wordmark at 38.45 / 2), followed by the foot's hairline
 * separator. The fills are the files' own fallbacks: a CSS variable does not
 * reach inside an image.
 */
const body = (svg: string) => svg.replace(/^[\s\S]*?<g id="Group">/, '').replace(/<\/g>\s*<\/svg>\s*$/, '')

/* In the lockup's 32-unit box: the lockup, 12 of air, a 1-unit rule, 12 of air. */
const LOCKUP = 103.66
const GAP = 12
const WIDTH = LOCKUP + GAP + 1 + GAP

/** `height` in px: the image's printed height, the rule a little shorter than the lockup. */
export function reportMark(height = 20, rule = '#D0D5DD'): string {
  const width = (WIDTH * height) / 32
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width.toFixed(2)}" height="${height}" viewBox="0 0 ${WIDTH} 32">` +
    `<g>${body(outer)}</g><g transform="translate(7.26 7.22)">${body(inner)}</g>` +
    `<g transform="translate(38.45 2)">${body(wordmark)}</g>` +
    `<rect x="${LOCKUP + GAP}" y="4.8" width="1" height="22.4" fill="${rule}"/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/**
 * An invisible strut the lockup's height: written before the folio, it gives
 * the folio's line the same box as the lockup's, so « 04 / 09 » stands on the
 * same baseline as « édité le … » across the page (ADR-0254).
 */
export function reportStrut(height = 20): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1" height="${height}" viewBox="0 0 1 ${height}"/>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
