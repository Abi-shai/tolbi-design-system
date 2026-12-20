/**
 * Generates src/ProfileIllustration/registry.tsx for react-native-svg from the raw Figma exports in
 * scripts/profile-art-raw/ (« Illustration de profil » 131:107).
 *
 *   npm run profile-art
 *
 * The exports are Figma's SVG as written, so the converter does two things a hand copy would get
 * wrong. It **inlines `<use>`**: react-native-svg's `Use` does not reach into a `Mask`'s content
 * reliably, and Figma writes its inside strokes as a path in `<defs>` used twice — once as a fill,
 * once as the mask that keeps the stroke inside. And it **binds every id to the instance**
 * (ADR-0249): two thumbnails on one screen would otherwise share `clip0_…`, and in the catalogue's
 * single HTML document one would paint with the other's clip.
 *
 * A mask's `fill` is moved onto its children: in SVG they inherit it, in react-native-svg a `Mask`
 * takes no paint, and a mask whose content paints black hides everything.
 *
 * Anything the converter does not know throws rather than being dropped.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..')

/** The variants, in Figma's order, and the file each one was exported to. */
export const PROFILES = [
  ['Agent terrain', 'agent-terrain'],
  ['Producteur', 'producteur'],
  ['Membre', 'membre'],
  ['Plateforme web', 'plateforme-web'],
]

const TAGS = { g: 'G', path: 'Path', rect: 'Rect', mask: 'Mask', clipPath: 'ClipPath', defs: 'Defs' }
const ATTRS = new Set(['d', 'fill', 'fill-opacity', 'fill-rule', 'clip-rule', 'stroke', 'stroke-width', 'stroke-linecap',
  'stroke-linejoin', 'stroke-opacity', 'x', 'y', 'width', 'height', 'rx', 'transform', 'opacity', 'maskUnits'])
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase())

/** A tiny XML reader — enough for Figma's SVG export, and strict about the rest. */
function parse(svg, label) {
  const root = { tag: '#root', attrs: {}, children: [] }
  const stack = [root]
  let at = 0
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)((?:\s+[a-zA-Z:-]+="[^"]*")*)\s*(\/?)>/g)) {
    if (svg.slice(at, m.index).trim()) throw new Error(`${label}: text « ${svg.slice(at, m.index).trim().slice(0, 40)} » between elements`)
    at = m.index + m[0].length
    const [, closing, tag, raw, selfClosing] = m
    if (closing) {
      const top = stack.pop()
      if (top.tag !== tag) throw new Error(top.tag === '#root' ? `${label}: </${tag}> closes nothing` : `${label}: <${top.tag}> is never closed`)
      continue
    }
    const attrs = Object.fromEntries([...raw.matchAll(/([a-zA-Z:-]+)="([^"]*)"/g)].map(([, k, v]) => [k, v]))
    const node = { tag, attrs, children: [] }
    stack.at(-1).children.push(node)
    if (!selfClosing) stack.push(node)
  }
  if (svg.slice(at).trim()) throw new Error(`${label}: cannot read « ${svg.slice(at).trim().slice(0, 40)} »`)
  if (stack.length !== 1) throw new Error(`${label}: <${stack.at(-1).tag}> is never closed`)
  const svgNode = root.children.find((n) => n.tag === 'svg')
  if (!svgNode) throw new Error(`${label}: no <svg>`)
  return svgNode
}

/** One raw export → `{ viewBox, jsx }`. Throws on anything it cannot carry. */
export function convert(svg, label) {
  const root = parse(svg, label)
  const viewBox = root.attrs.viewBox
  if (!viewBox) throw new Error(`${label}: no viewBox`)

  const byId = new Map()
  const walk = (n) => {
    if (n.attrs.id) byId.set(n.attrs.id, n)
    n.children.forEach(walk)
  }
  walk(root)

  // Inline every <use>: the referenced element, its attributes under the use's own.
  const inline = (n) => {
    n.children = n.children.map((c) => {
      if (c.tag !== 'use') return c
      const ref = c.attrs['xlink:href'] ?? c.attrs.href
      const target = ref?.startsWith('#') ? byId.get(ref.slice(1)) : undefined
      if (!target) throw new Error(`${label}: <use> points at ${ref ?? 'nothing'}`)
      const { 'xlink:href': _x, href: _h, ...own } = c.attrs
      const { id: _id, ...theirs } = target.attrs
      return { tag: target.tag, attrs: { ...theirs, ...own }, children: target.children }
    })
    n.children.forEach(inline)
  }
  inline(root)

  // Drop what was only there to be used: a <defs> element no url(#…) points at.
  const referenced = new Set()
  const collect = (n) => {
    for (const v of Object.values(n.attrs)) for (const [, id] of v.matchAll(/url\(#([^)]+)\)/g)) referenced.add(id)
    n.children.forEach(collect)
  }
  collect(root)
  for (const defs of root.children.filter((n) => n.tag === 'defs')) {
    defs.children = defs.children.filter((c) => c.attrs.id && referenced.has(c.attrs.id))
  }

  // Ids become the instance's: one local name per id, in reading order.
  const local = new Map()
  const name = (id) => {
    if (!local.has(id)) local.set(id, `p${local.size}`)
    return local.get(id) + '-${uid}'
  }

  const emit = (n) => {
    const Tag = TAGS[n.tag]
    if (!Tag) throw new Error(`${label}: <${n.tag}> has no react-native-svg counterpart here`)
    const props = []
    let children = n.children
    for (const [k, v] of Object.entries(n.attrs)) {
      if (k === 'id') {
        if (!referenced.has(v)) throw new Error(`${label}: id="${v}" is never used`)
        props.push('id={`' + name(v) + '`}')
      } else if (k === 'mask' || k === 'clip-path') {
        const id = v.match(/^url\(#([^)]+)\)$/)?.[1]
        if (!id || !byId.has(id)) throw new Error(`${label}: ${k}="${v}" points at nothing`)
        props.push(`${camel(k)}={` + '`url(#' + name(id) + ')`}')
      } else if (n.tag === 'mask' && k === 'style') {
        // Figma writes `mask-type:luminance`, which is the default; any other mask type is not carried.
        if (v.replace(/\s/g, '') !== 'mask-type:luminance') throw new Error(`${label}: mask style="${v}" is not carried`)
      } else if (n.tag === 'mask' && k === 'fill') {
        children = children.map((c) => (c.attrs.fill ? c : { ...c, attrs: { ...c.attrs, fill: v } }))
      } else {
        if (!ATTRS.has(k)) throw new Error(`${label}: attribute ${k}="${v}" is not carried`)
        props.push(`${camel(k)}="${v}"`)
      }
    }
    const head = `<${Tag}${props.length ? ' ' + props.join(' ') : ''}`
    return children.length ? `${head}>${children.map(emit).join('')}</${Tag}>` : `${head} />`
  }

  return { viewBox, jsx: root.children.map(emit).join('') }
}

export function render(read) {
  const used = new Set()
  const entries = PROFILES.map(([profile, file]) => {
    const { viewBox, jsx } = convert(read(`${file}.svg`), file)
    for (const m of jsx.matchAll(/<([A-Z][a-zA-Z]*)/g)) used.add(m[1])
    return `  '${profile}': { viewBox: '${viewBox}', draw: (uid: string) => <>${jsx}</> },`
  })
  return `/**
 * GENERATED by scripts/generate-profile-art.mjs — do not edit by hand.
 * Run \`npm run profile-art\` after replacing an export in scripts/profile-art-raw/.
 *
 * Source: the mobile Figma file's « Illustration de profil » (131:107), one export per variant.
 * Ids are bound per instance (ADR-0249).
 */
import type { ReactElement } from 'react'
import { ${[...used].sort().join(', ')} } from 'react-native-svg'

type Drawing = { viewBox: string; draw: (uid: string) => ReactElement }

export const profileIllustrations = {
${entries.join('\n')}
} satisfies Record<string, Drawing>

export const profileNames = [${PROFILES.map(([p]) => `'${p}'`).join(', ')}] as const

export type ProfileName = (typeof profileNames)[number]
`
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const read = (f) => readFileSync(join(HERE, 'profile-art-raw', f), 'utf8')
  writeFileSync(join(ROOT, 'src/ProfileIllustration/registry.tsx'), render(read))
  console.log(`${PROFILES.length} profiles → src/ProfileIllustration/registry.tsx`)
}
