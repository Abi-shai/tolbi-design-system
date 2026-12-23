/**
 * Generates src/ModuleIcon/registry.tsx for react-native-svg from the web kit's module artwork.
 *
 *   npm run module-art   (at the root: the web generator first, then this one)
 *
 * WHY from the web's output and not the raw Figma exports: the web generator already does the
 * work that decides what the drawing *is* — it extracts the `Module=` group from the export's
 * canvas, derives Inset from Redd+ by subtraction (ADR-0162), centres each illustration on its ink
 * (ADR-0216), namespaces Figma's ids and binds them per instance (ADR-0249). Reading its committed
 * `.vue` files keeps one drawing for both kits; doing that again here would be a second source of
 * truth that could drift.
 *
 * Each template is converted element by element. Anything the converter does not know throws,
 * rather than being dropped: a mask missing from a drawing paints it wrong, and nothing else says so.
 * Ids stay bound to the instance: `draw(uid)` writes them, `ModuleIcon` passes its `useId()`.
 * Every colour goes through `ink`, the second argument: identity for the drawing as drawn, a grey of
 * the same luminosity for the monochrome one (an empty screen's sign, 23 Dec.). A colour the ink cannot
 * read is refused here rather than painted wrong on the phone.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..')
const WEB = join(ROOT, '../web/components/ModuleIcon')

const TAGS = { g: 'G', path: 'Path', rect: 'Rect', mask: 'Mask', clipPath: 'ClipPath', defs: 'Defs' }
const ATTRS = new Set(['d', 'fill', 'fill-opacity', 'fill-rule', 'clip-rule', 'stroke', 'stroke-width', 'stroke-linecap',
  'stroke-linejoin', 'x', 'y', 'width', 'height', 'transform', 'maskUnits', 'opacity'])
/** Bound to the instance in the web's output (`:attr="`…${uid}`"`). */
const BOUND = new Set(['id', 'mask', 'clip-path'])
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase())

/** One `.vue` drawing → `{ viewBox, jsx }`. Throws on anything it cannot carry. */
export function convert(vue, label) {
  const tpl = vue.slice(vue.indexOf('<template>') + 10, vue.lastIndexOf('</template>'))
  const viewBox = tpl.match(/<svg[^>]*\sviewBox="([^"]+)"/)?.[1]
  if (!viewBox) throw new Error(`${label}: no viewBox`)
  const body = tpl.slice(tpl.indexOf('>', tpl.indexOf('<svg')) + 1, tpl.lastIndexOf('</svg>'))
  const out = []
  const open = []
  let at = 0
  for (const m of body.matchAll(/<(\/?)([a-zA-Z]+)((?:\s+:?[a-zA-Z:-]+="[^"]*")*)\s*(\/?)>/g)) {
    if (body.slice(at, m.index).trim()) throw new Error(`${label}: text « ${body.slice(at, m.index).trim().slice(0, 40)} » between elements`)
    at = m.index + m[0].length
    const [, closing, tag, attrs, selfClosing] = m
    const Tag = TAGS[tag]
    if (!Tag) throw new Error(`${label}: <${tag}> has no react-native-svg counterpart here`)
    if (closing) {
      if (open.pop() !== tag) throw new Error(`${label}: </${tag}> closes nothing`)
      out.push(`</${Tag}>`)
      continue
    }
    const props = []
    for (const [, bound, k, v] of attrs.matchAll(/(:?)([a-zA-Z:-]+)="([^"]*)"/g)) {
      if (bound) {
        if (!BOUND.has(k) || !/^`[^`]*\$\{uid\}[^`]*`$/.test(v)) throw new Error(`${label}: bound attribute :${k}="${v}" is not carried`)
        props.push(`${camel(k)}={${v}}`)
      } else if (k === 'style') {
        if (v.replace(/\s/g, '') !== 'mask-type:alpha') throw new Error(`${label}: style="${v}" is not carried`)
        props.push('maskType="alpha"')
      } else if (k === 'id' || k === 'mask' || k === 'clip-path') {
        throw new Error(`${label}: ${k}="${v}" is static — drawn twice, it would collide (ADR-0249)`)
      } else {
        if (!ATTRS.has(k)) throw new Error(`${label}: attribute ${k}="${v}" is not carried`)
        if ((k === 'fill' || k === 'stroke') && v !== 'none') {
          if (!/^#[0-9a-fA-F]{6}$/.test(v) && v !== 'white' && v !== 'black') throw new Error(`${label}: ${k}="${v}" is a colour the ink cannot read`)
          props.push(`${camel(k)}={ink('${v}')}`)
        } else props.push(`${camel(k)}="${v}"`)
      }
    }
    const head = `<${Tag}${props.length ? ' ' + props.join(' ') : ''}`
    if (selfClosing) out.push(`${head} />`)
    else {
      open.push(tag)
      out.push(`${head}>`)
    }
  }
  if (body.slice(at).trim()) throw new Error(`${label}: cannot read « ${body.slice(at).trim().slice(0, 40)} »`)
  if (open.length) throw new Error(`${label}: <${open.at(-1)}> is never closed`)
  return { viewBox, jsx: out.join('') }
}

/** The web registry's names, slugs and aliases — the one list both kits read. */
export function readNames(registry) {
  const block = (name) => registry.match(new RegExp(`export const ${name} = \\{([\\s\\S]*?)\\n\\} as const`))?.[1] ?? ''
  const entries = (name) => [...block(name).matchAll(/'([^']+)': (\w+),/g)].map(([, key, ident]) => ({ key, ident }))
  const slugOf = Object.fromEntries([...registry.matchAll(/import (\w+) from '\.\/art\/\w+\/([\w-]+)\.vue'/g)].map(([, ident, slug]) => [ident, slug]))
  const names = registry.match(/export const moduleNames = \[([^\]]*)\]/)[1].match(/'[^']+'/g).map((s) => s.slice(1, -1))
  const aliases = [...block('moduleAliases').matchAll(/'([^']+)': '([^']+)',/g)].map(([, a, n]) => [a, n])
  const map = (name) => Object.fromEntries(entries(name).filter((e) => !aliases.some(([a]) => a === e.key)).map((e) => [e.key, slugOf[e.ident]]))
  return { names, aliases, illustration: map('illustrations'), logo: map('logos') }
}

export function render(read) {
  const { names, aliases, illustration, logo } = readNames(read('registry.ts'))
  const used = new Set()
  const block = (variant, map) =>
    names
      .filter((n) => map[n])
      .map((n) => {
        const { viewBox, jsx } = convert(read(`art/${variant}/${map[n]}.vue`), `${variant}/${map[n]}`)
        for (const m of jsx.matchAll(/<([A-Z][a-zA-Z]*)/g)) used.add(m[1])
        return `  '${n}': { viewBox: '${viewBox}', draw: (uid: string, ink: Ink) => <>${jsx}</> },`
      })
      .join('\n')
  const ill = block('illustration', illustration)
  const log = block('logo', logo)
  return `/**
 * GENERATED by scripts/generate-module-art.mjs — do not edit by hand.
 * Run \`npm run module-art\` at the root: the web's artwork first, then this registry from it.
 *
 * Source: packages/web/components/ModuleIcon/art — the brand file's module artwork, extracted,
 * centred and bound per instance by the web generator (ADR-0005, ADR-0216, ADR-0249).
 */
import type { ReactElement } from 'react'
import { ${[...used].sort().join(', ')} } from 'react-native-svg'

/** What a colour of the drawing becomes: \`#rrggbb\`, \`white\` or \`black\` in, any colour out. */
export type Ink = (colour: string) => string

/** The drawing as drawn. */
export const asDrawn: Ink = (colour) => colour

/**
 * The drawing in black and white: each colour the grey of its own luminosity — Figma's blend
 * luminosity (0.3 R + 0.59 G + 0.11 B), as its \`Luminosity\` layer draws an empty screen's sign. It
 * lives with the drawings because it only ever reads their colours, never a theme's.
 */
export const luminosity: Ink = (colour) => {
  const hex = colour === 'white' ? '#ffffff' : colour === 'black' ? '#000000' : colour
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const l = Math.round(0.3 * r + 0.59 * g + 0.11 * b)
  return \`rgb(\${l}, \${l}, \${l})\`
}

type Drawing = { viewBox: string; draw: (uid: string, ink: Ink) => ReactElement }

/** The raw artwork, as drawn. The primitive. */
export const illustrations = {
${ill}
} satisfies Record<string, Drawing>

/** The artwork on its rounded tile. */
export const logos = {
${log}
} satisfies Record<string, Drawing>

export const moduleNames = [${names.map((n) => `'${n}'`).join(', ')}] as const

/**
 * Old keys kept for one version, each pointing at its new name — the same drawing.
 * @deprecated Use the name each one points at.
 */
export const moduleAliases = {
${aliases.map(([a, n]) => `  '${a}': '${n}',`).join('\n')}
} as const

export type ModuleName = (typeof moduleNames)[number] | keyof typeof moduleAliases
export type ModuleVariant = 'illustration' | 'logo'
`
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const read = (p) => readFileSync(join(WEB, p), 'utf8')
  writeFileSync(join(ROOT, 'src/ModuleIcon/registry.tsx'), render(read))
  const count = (v) => readdirSync(join(WEB, 'art', v)).length
  console.log(`illustration: ${count('illustration')}   logo: ${count('logo')} → src/ModuleIcon/registry.tsx`)
}
