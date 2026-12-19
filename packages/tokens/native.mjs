/**
 * The React Native platform (ADR-0256).
 *
 * React Native has no cascade, no `var()`, no `rem` and no `color-mix()`, and it
 * IGNORES WITHOUT ERROR a style it cannot read. So nothing reaches the output in
 * a form it would have to interpret: every value is resolved here, from the same
 * sources as the CSS, and every conversion refuses what it does not understand
 * by throwing — a build that fails is the only alternative to a style that
 * silently does nothing on a phone.
 *
 * Pure, like the linter (ADR-0018): `buildNativeTokens(read)` takes a reader
 * (`path relative to tokens/src` → parsed JSON) and returns plain data;
 * `renderNative(tokens)` turns that data into the `.js` and `.d.ts` text. No
 * filesystem here, so the tests can run it against the real sources or a
 * tampered copy.
 */

/** 1rem in React Native points. RN has no root font size: the web's default is the contract. */
export const REM = 16

// ── Conversions ────────────────────────────────────────────────────────────

/**
 * A key as React Native code spells it: `on-brand-solid` → `onBrandSolid`. A key
 * starting with a digit is left as it is (`spacing['2xl']`) — it cannot be an
 * identifier either way, and the ramp's own name is the one people know.
 */
export function camelKey(key) {
  if (/^\d/.test(key)) return key
  return key.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())
}

/** `rem` → points ×16, `px` → points, `ms` → milliseconds, a bare number stays. Anything else throws. */
export function toNumber(value) {
  const s = String(value).trim()
  const m = s.match(/^(-?(?:\d+\.?\d*|\.\d+))(rem|px|ms)?$/)
  if (!m) throw new Error(`native: cannot convert « ${s} » to a number (rem, px, ms or a bare number)`)
  const n = Number(m[1])
  const out = m[2] === 'rem' ? n * REM : n
  if (!Number.isFinite(out)) throw new Error(`native: « ${s} » is not finite`)
  return round(out, 4)
}

/** `#RRGGBB` → `#rrggbb`. Shorthand, alpha hex and keywords throw: one spelling, the one the sources use. */
export function toHex(value) {
  const s = String(value).trim()
  if (!/^#[0-9a-fA-F]{6}$/.test(s)) throw new Error(`native: « ${s} » is not a #rrggbb colour`)
  return s.toLowerCase()
}

/**
 * A colour, resolved. A hex, or `color-mix(in srgb, X N%, transparent)` — the
 * one form of mix the sources use, which is the colour X at N% alpha — where X
 * is a hex or a `var(--ds-…)` that `resolveVar` turns into one. Every other mix
 * (another space, a second colour, no percentage) throws: it is a different
 * computation, and computing it wrong silently is what this module exists not to do.
 */
export function toColor(value, resolveVar = noVar) {
  const s = String(value).trim()
  if (s.startsWith('#')) return toHex(s)
  if (/^var\(/.test(s)) return toColor(resolveVar(s), resolveVar)
  const m = s.match(/^color-mix\(\s*in\s+srgb\s*,\s*(#[0-9a-fA-F]{6}|var\(--ds-[a-z0-9-]+\))\s+(\d+(?:\.\d+)?)%\s*,\s*transparent\s*\)$/)
  if (!m) throw new Error(`native: unsupported colour « ${s} » — only #rrggbb and color-mix(in srgb, X N%, transparent)`)
  const hex = toColor(m[1], resolveVar)
  const alpha = Number(m[2])
  if (alpha > 100) throw new Error(`native: « ${s} » has an alpha over 100%`)
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return `rgba(${r}, ${g}, ${b}, ${round(alpha / 100, 4)})`
}

/**
 * A CSS `box-shadow` list, kept as a list — React Native's `boxShadow` (0.76+,
 * New Architecture) reads that string as it is — with every colour resolved.
 * Anything CSS-only left after that throws.
 */
export function toShadow(value, resolveVar = noVar) {
  const s = String(value).trim()
  const out = s.replace(/color-mix\((?:[^()]|\([^()]*\))*\)/g, (mix) => toColor(mix, resolveVar))
  if (/var\(|color-mix|\{|rem\b/.test(out)) throw new Error(`native: shadow « ${s} » kept CSS syntax: « ${out} »`)
  for (const layer of out.split(/,(?![^(]*\))/)) {
    if (!/^\s*(inset\s+)?(-?\d+(?:\.\d+)?(?:px)?\s+){3,4}(#[0-9a-f]{6}|rgba\([^)]*\))\s*$/.test(layer)) {
      throw new Error(`native: shadow layer « ${layer.trim()} » is not « [inset] x y blur [spread] colour »`)
    }
  }
  return out
}

/** `cubic-bezier(a, b, c, d)` → `[a, b, c, d]`, for `Easing.bezier(...)`. Keywords (`ease`, `linear`) throw. */
export function toBezier(value) {
  const s = String(value).trim()
  const num = '(-?(?:\\d+\\.?\\d*|\\.\\d+))'
  const m = s.match(new RegExp(`^cubic-bezier\\(\\s*${num}\\s*,\\s*${num}\\s*,\\s*${num}\\s*,\\s*${num}\\s*\\)$`))
  if (!m) throw new Error(`native: « ${s} » is not a cubic-bezier(a, b, c, d)`)
  return m.slice(1, 5).map(Number)
}

/**
 * A spring as a designer writes it — `{ dampingRatio, stiffness }`, mass 1 — → what
 * `Animated.spring` takes: `{ stiffness, damping, mass }`, the damping coefficient being
 * `2ζ√k` (to two decimals). A ratio of 1 or more never bounces, under 1 it does; outside (0, 2]
 * or a stiffness that is not positive, it throws.
 */
export function toSpring(value, path = 'spring') {
  const { dampingRatio, stiffness, ...rest } = value ?? {}
  if (Object.keys(rest).length) throw new Error(`native: ${path} has ${Object.keys(rest).join(', ')} — a spring is { dampingRatio, stiffness }`)
  if (!(typeof dampingRatio === 'number' && dampingRatio > 0 && dampingRatio <= 2)) throw new Error(`native: ${path}.dampingRatio « ${dampingRatio} » is not in (0, 2]`)
  if (!(typeof stiffness === 'number' && stiffness > 0)) throw new Error(`native: ${path}.stiffness « ${stiffness} » is not a positive number`)
  return { stiffness, damping: Math.round(2 * dampingRatio * Math.sqrt(stiffness) * 100) / 100, mass: 1 }
}

/** Tracking in `em` → points at the role's size, to two decimals. Anything not in `em` throws. */
export function toLetterSpacing(value, fontSize) {
  const s = String(value).trim()
  const m = s.match(/^(-?(?:\d+\.?\d*|\.\d+))em$/)
  if (!m) throw new Error(`native: letter-spacing « ${s} » is not in em`)
  if (!Number.isFinite(fontSize)) throw new Error(`native: letter-spacing « ${s} » has no font size`)
  return round(Number(m[1]) * fontSize, 2)
}

/** A paired control padding `Y X` → `{ paddingVertical, paddingHorizontal }`. Not exactly two lengths throws. */
export function toPadding(value) {
  const parts = String(value).trim().split(/\s+/)
  if (parts.length !== 2) throw new Error(`native: control padding « ${value} » is not « vertical horizontal »`)
  return { paddingVertical: toNumber(parts[0]), paddingHorizontal: toNumber(parts[1]) }
}

function round(n, places) {
  const f = 10 ** places
  const r = Math.round(n * f) / f
  return Object.is(r, -0) ? 0 : r
}

function noVar(v) {
  throw new Error(`native: unresolved reference « ${v} »`)
}

// ── Resolution ─────────────────────────────────────────────────────────────

/** Deep-merge DTCG trees, later sources winning — the cascade, done once at build time. */
export function mergeTrees(...trees) {
  const out = {}
  for (const tree of trees) {
    for (const [k, v] of Object.entries(tree ?? {})) {
      if (v && typeof v === 'object' && !('$value' in v) && out[k] && typeof out[k] === 'object' && !('$value' in out[k])) {
        out[k] = mergeTrees(out[k], v)
      } else {
        out[k] = v
      }
    }
  }
  return out
}

/**
 * A resolver over one context (a set of merged sources). `{a.b.c}` resolves by
 * path, `var(--ds-a-b-c)` by the CSS name the same token is emitted under.
 * A reference that does not exist, or that comes back to itself, throws.
 */
export function createResolver(tree) {
  const byPath = new Map()
  const byCss = new Map()
  const walk = (node, path) => {
    if (node && typeof node === 'object' && '$value' in node) {
      const dotted = path.join('.')
      const css = `--ds-${path.join('-')}`
      if (byCss.has(css) && byCss.get(css) !== dotted) throw new Error(`native: ${dotted} and ${byCss.get(css)} share the name ${css}`)
      byPath.set(dotted, node.$value)
      byCss.set(css, dotted)
      return
    }
    if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) if (!k.startsWith('$')) walk(v, [...path, k])
    }
  }
  walk(tree, [])

  const resolve = (value, stack = []) => String(value)
    .replace(/\{([^{}]+)\}/g, (_, ref) => follow(ref, `{${ref}}`, stack))
    .replace(/var\((--ds-[a-z0-9-]+)\)/g, (_, name) => {
      const ref = byCss.get(name)
      if (!ref) throw new Error(`native: unresolved reference « var(${name}) »${where(stack)}`)
      return follow(ref, `var(${name})`, stack)
    })

  const follow = (ref, spelled, stack) => {
    if (stack.includes(ref)) throw new Error(`native: circular reference ${[...stack, ref].join(' → ')}`)
    if (!byPath.has(ref)) throw new Error(`native: unresolved reference « ${spelled} »${where(stack)}`)
    return resolve(byPath.get(ref), [...stack, ref])
  }

  return {
    /** The fully resolved value of a token path. */
    get: (dotted) => follow(dotted, dotted, []),
    /** Resolve every reference inside a value. */
    resolve: (value) => resolve(value, []),
    /** Resolve one `var(--ds-…)` — what the colour conversions call. */
    resolveVar: (v) => resolve(v, []),
  }
}

const where = (stack) => (stack.length ? ` (from ${stack.join(' → ')})` : '')

/** The leaf names directly under a group, in source order. */
const leaves = (group) => Object.keys(group ?? {}).filter((k) => !k.startsWith('$'))

/** Map a group's leaves through `fn`, camelCasing the keys. */
function mapGroup(group, fn) {
  const out = {}
  for (const k of leaves(group)) out[camelKey(k)] = fn(k)
  return out
}

// ── Fonts ──────────────────────────────────────────────────────────────────

/**
 * Family → weight → the file's name. On Android a custom font's weight IS its
 * file — `fontWeight` on a single-file family is ignored or faked — so a role
 * names its file and carries no `fontWeight`. The names are `@expo-google-fonts`'
 * export keys, which is also what `useFonts` registers them under.
 */
export const FONT_FILES = {
  poppins: { 400: 'Poppins_400Regular', 500: 'Poppins_500Medium', 600: 'Poppins_600SemiBold' },
}

/**
 * The roles the mobile kit carries — the ones the mobile Figma uses, and only those (ADR-0264,
 * typography). Counted on every page of the file on 18 Dec.: 15 of the 22 shared roles, plus
 * `metric-2xl`, which only the mobile draws. A role nobody draws is a choice offered to no one:
 * `body-lg-emphasis`, `label-xl`, `label-2xl(-strong)`, `metric-xl`, `display-md`, `display-lg`
 * (a document's role — a figure is a metric) and `code-md` stay on the web. A role is added here
 * when a mobile drawing uses it, not before.
 */
export const NATIVE_ROLES = [
  'heading-xl', 'heading-lg', 'heading-md', 'heading-sm',
  'body-lg', 'body-md', 'body-sm', 'body-md-emphasis', 'body-sm-emphasis',
  'label-xl-strong', 'label-lg', 'label-lg-strong', 'label-md', 'label-md-strong',
  'metric-2xl', 'metric-lg', 'label-sm-strong',
]

// ── Build ──────────────────────────────────────────────────────────────────

/**
 * Every native token, resolved. `read(path)` returns the parsed JSON of a file
 * under `tokens/src/`.
 */
export function buildNativeTokens(read) {
  const src = (p) => read(p)
  const primitives = src('color/primitives.json')

  // Colours: one context per mode. Dark is its own source over the same
  // primitives — kept apart, never merged over light (ADR-0029's reason for
  // keeping it out of the JS export, answered here by giving each mode its own object).
  // Each mode also carries the native-only colours (semantic.native*.json): what the mobile
  // draws and the web does not — the page ground. They may add a token, never redefine one.
  const colorsFor = (semanticFile, nativeFile) => {
    const shared = src(semanticFile)
    const own = src(nativeFile)
    for (const group of Object.keys(own)) {
      for (const k of Object.keys(own[group])) {
        if (shared[group]?.[k]) throw new Error(`native: ${nativeFile} redefines ${group}.${k} — a native colour adds, it never overrides`)
      }
    }
    const semantic = mergeTrees(shared, own)
    const r = createResolver(mergeTrees(primitives, semantic))
    const out = {}
    for (const group of ['text', 'bg', 'border']) {
      if (!semantic[group]) throw new Error(`native: ${semanticFile} has no « ${group} » group`)
      out[group] = mapGroup(semantic[group], (k) => toColor(r.get(`${group}.${k}`), r.resolveVar))
    }
    return out
  }

  // Elevation: the same elevation.json over each mode's shadows (ADR-0030).
  // Plus elevation.native.json: what the mobile's map draws and the web does not (a measured point,
  // the position's plate). Like a native colour, it adds and never redefines.
  const elevationFor = (shadowsFile) => {
    const shared = src('effect/elevation.json')
    const own = src('effect/elevation.native.json')
    for (const k of Object.keys(own.elevation)) {
      if (shared.elevation[k]) throw new Error(`native: effect/elevation.native.json redefines elevation.${k} — a native elevation adds, it never overrides`)
    }
    const elevation = mergeTrees(shared, own)
    const r = createResolver(mergeTrees(primitives, src(shadowsFile), elevation))
    return mapGroup(elevation.elevation, (k) => toShadow(r.get(`elevation.${k}`), r.resolveVar))
  }

  const colors = {
    light: colorsFor('color/semantic.json', 'color/semantic.native.json'),
    dark: colorsFor('color/semantic.dark.json', 'color/semantic.native.dark.json'),
  }
  const elevation = { light: elevationFor('effect/shadows.json'), dark: elevationFor('effect/shadows.dark.json') }

  // Typography: the MOBILE scale — size and line-height from semantic.mobile.json,
  // weight and tracking from semantic.web.json, exactly what the cascade does
  // under [data-typography="mobile"] (ADR-0003) — plus the native-only roles of
  // semantic.native.json, and only the roles in NATIVE_ROLES.
  const web = src('typography/semantic.web.json')
  const mobile = src('typography/semantic.mobile.json')
  const native = src('typography/semantic.native.json')
  const type = createResolver(mergeTrees(src('typography/primitives.json'), web, mobile, native))
  const known = new Set([...leaves(web['font-size']), ...leaves(native['font-size'])])
  const typography = {}
  for (const role of NATIVE_ROLES) {
    if (!known.has(role)) throw new Error(`native: role ${role} is defined in no typography source`)
    const fontSize = toNumber(type.get(`font-size.${role}`))
    const weight = String(toNumber(type.get(`font-weight.${role}`)))
    const fontFamily = FONT_FILES.poppins[weight]
    if (!fontFamily) throw new Error(`native: no poppins file for weight ${weight} (role ${role})`)
    typography[camelKey(role)] = {
      fontFamily,
      fontSize,
      lineHeight: toNumber(type.get(`line-height.${role}`)),
      letterSpacing: toLetterSpacing(type.get(`letter-spacing.${role}`), fontSize),
    }
  }

  // Dimensions. Radius is its ROLES only — every primitive step has one, so a
  // raw step is drift (ADR-0013); `radius.md` must not exist here.
  const space = src('spacing/primitives.json')
  const spaceR = createResolver(mergeTrees(space, src('spacing/semantic.json'), src('spacing/control.json')))
  const spacing = mapGroup(src('spacing/semantic.json').spacing, (k) => toNumber(spaceR.get(`spacing.${k}`)))
  const controlPadding = mapGroup(src('spacing/control.json')['control-padding'],
    (k) => toPadding(spaceR.get(`control-padding.${k}`)))

  const radiusRoles = src('radius/semantic.json')
  const radiusR = createResolver(mergeTrees(src('radius/primitives.json'), radiusRoles))
  const radius = mapGroup(radiusRoles.radius, (k) => toNumber(radiusR.get(`radius.${k}`)))
  // The mobile's own curves (semantic.native.json): what Figma mobile draws and the web does not.
  const radiusNative = src('radius/semantic.native.json')
  const radiusNativeR = createResolver(mergeTrees(src('radius/primitives.json'), radiusNative))
  Object.assign(radius, mapGroup(radiusNative.radius, (k) => toNumber(radiusNativeR.get(`radius.${k}`))))

  // The mobile control scale (ADR-0264): a height and a curve per size, native
  // only — the web sizes a control by its padding, and draws no 56px control.
  const controlSrc = src('control/mobile.json')
  const controlR = createResolver(controlSrc)
  const control = {
    height: mapGroup(controlSrc['control-height'], (k) => toNumber(controlR.get(`control-height.${k}`))),
    radius: mapGroup(controlSrc['control-radius'], (k) => toNumber(controlR.get(`control-radius.${k}`))),
  }

  // The categorical hues (ADR-0010): primitives, exported because a categorical
  // value aliases one directly — « this one is pink » is not a role. Never for
  // a role: that is what `colors` is for. Mode-independent; the component picks
  // the step per mode, as the web's component CSS does.
  const displayR = createResolver(primitives)
  const display = mapGroup(primitives.color.display, (hue) =>
    mapGroup(primitives.color.display[hue], (step) => toColor(displayR.get(`color.display.${hue}.${step}`))))

  const borderSrc = src('border/semantic.json')
  const borderR = createResolver(borderSrc)
  const borderWidth = mapGroup(borderSrc['border-width'], (k) => toNumber(borderR.get(`border-width.${k}`)))

  // Layer: the z scale only — `backdrop.*` is a CSS filter React Native has no equivalent for.
  const layerSrc = src('layer/semantic.json')
  const layerR = createResolver(layerSrc)
  const zIndex = mapGroup(layerSrc.z, (k) => toNumber(layerR.get(`z.${k}`)))

  const motionSrc = src('motion/semantic.json').motion
  const motionR = createResolver({ motion: motionSrc })
  const springSrc = src('motion/spring.native.json').motion.spring
  const motion = {
    duration: mapGroup(motionSrc.duration, (k) => toNumber(motionR.get(`motion.duration.${k}`))),
    easing: mapGroup(motionSrc.easing, (k) => toBezier(motionR.get(`motion.easing.${k}`))),
    scale: mapGroup(motionSrc.scale, (k) => toNumber(motionR.get(`motion.scale.${k}`))),
    // The phone's own (spring.native.json): what travels uses a spring, what changes uses a
    // duration (ADR-0265). Resolved to Animated.spring's own terms — stiffness, damping, mass.
    spring: mapGroup(springSrc, (k) => toSpring(springSrc[k].$value, `motion.spring.${k}`)),
  }

  return {
    colors,
    elevation,
    typography,
    fontFiles: FONT_FILES,
    spacing,
    radius,
    borderWidth,
    controlPadding,
    control,
    display,
    zIndex,
    motion,
  }
}

// ── Render ─────────────────────────────────────────────────────────────────

/** What `./index.js` already carries and is the same on every platform. */
export const REEXPORTS = [
  'chartCategorical', 'chartCategoricalCeiling', 'chartSequential', 'chartThreshold', 'chartStatus',
  'mapLand', 'mapPending', 'easing', 'cubicBezier',
]

const ident = (k) => (/^[A-Za-z_$][\w$]*$/.test(k) || /^(0|[1-9]\d*)$/.test(k) ? k : JSON.stringify(k))

/** A strict structural type for a value: exact keys, readonly all the way down. */
function typeOf(value, indent = '') {
  if (typeof value === 'number') return 'number'
  if (typeof value === 'string') return 'string'
  if (Array.isArray(value)) return `readonly [${value.map((v) => typeOf(v, indent)).join(', ')}]`
  const inner = indent + '  '
  const body = Object.entries(value).map(([k, v]) => `${inner}readonly ${ident(k)}: ${typeOf(v, inner)}`)
  return `{\n${body.join('\n')}\n${indent}}`
}

const json = (v) => JSON.stringify(v, null, 2)

/** The `.js` and `.d.ts` text for a token set from `buildNativeTokens`. */
export function renderNative(tokens) {
  const { colors, elevation, typography, fontFiles, spacing, radius, borderWidth, controlPadding, control, display, zIndex, motion } = tokens
  const roles = Object.keys(typography)
  const files = [...new Set(Object.values(fontFiles).flatMap((w) => Object.values(w)))]

  const header = `/**
 * Tolbi design tokens for React Native (ADR-0256). Generated by tokens/build.js
 * from tokens/src — do not edit. Every value is resolved: no var(), no rem, no
 * color-mix(); dimensions are points, durations milliseconds.
 */
`

  const js = `${header}
/** Semantic colours, one object per mode. The product chooses the mode, not the OS (ADR-0029). */
export const colors = ${json(colors)}

/** Elevation as React Native \`boxShadow\` strings (0.76+, New Architecture), one set per mode (ADR-0030). */
export const elevation = ${json(elevation)}

/** One theme per mode, for a ThemeProvider. */
export const themes = {
  light: { colors: colors.light, elevation: elevation.light },
  dark: { colors: colors.dark, elevation: elevation.dark },
}

/**
 * The typography roles on the MOBILE scale, as ready TextStyles. No fontWeight:
 * on Android a custom font's weight is its file, so the role names the file.
 */
export const typography = ${json(typography)}

/** Family → weight → file name, as @expo-google-fonts exports them (for useFonts). */
export const fontFiles = ${json(fontFiles)}

/** The spacing ramp, in points. */
export const spacing = ${json(spacing)}

/** Radius ROLES, in points. The primitive steps are not exported (ADR-0013). */
export const radius = ${json(radius)}

/** Border widths, in points (ADR-0020). */
export const borderWidth = ${json(borderWidth)}

/** Control padding, a height minus its line box (ADR-0013), as padding props. */
export const controlPadding = ${json(controlPadding)}

/** The mobile control scale (ADR-0264): a height and a curve per size, in points. Native only. */
export const control = ${json(control)}

/**
 * The categorical hues — primitives, for a categorical value only (« this one is
 * pink », ADR-0010): a Badge's dot, an Avatar's hue. Never for a role.
 */
export const display = ${json(display)}

/** The three layers (ADR-0020). Stacking inside one component stays literal. */
export const zIndex = ${json(zIndex)}

/** Durations in ms, easings as Easing.bezier(...) control points, scales as factors. */
export const motion = ${json(motion)}

export { ${REEXPORTS.join(', ')} } from './index.js'
`

  const dts = `${header}
/** A colour mode. The product decides it, never \`prefers-color-scheme\` (ADR-0029). */
export type ColorMode = 'light' | 'dark'

/** Semantic colours for one mode: \`text\`, \`bg\`, \`border\` (ADR-0009). */
export interface NativeColors ${typeOf(colors.light)}

/** Elevation for one mode, as React Native \`boxShadow\` strings. */
export interface NativeElevation ${typeOf(elevation.light)}

/** One mode's theme. */
export interface NativeTheme {
  readonly colors: NativeColors
  readonly elevation: NativeElevation
}

/** A typography role, camelCased. */
export type TypographyRole =
${roles.map((r) => `  | '${r}'`).join('\n')}

/** A font file, as registered by @expo-google-fonts' useFonts. */
export type FontFile = ${files.map((f) => `'${f}'`).join(' | ')}

/** A role as a ready React Native TextStyle — no fontWeight, the file carries it. */
export interface NativeTextStyle {
  readonly fontFamily: FontFile
  readonly fontSize: number
  readonly lineHeight: number
  readonly letterSpacing: number
}

export const colors: { readonly [M in ColorMode]: NativeColors }
export const elevation: { readonly [M in ColorMode]: NativeElevation }
export const themes: { readonly [M in ColorMode]: NativeTheme }
export const typography: { readonly [R in TypographyRole]: NativeTextStyle }
export const fontFiles: {
${Object.entries(fontFiles).map(([fam, w]) => `  readonly ${ident(fam)}: { ${Object.entries(w).map(([k, f]) => `readonly ${ident(k)}: '${f}'`).join('; ')} }`).join('\n')}
}
export const spacing: ${typeOf(spacing)}
export const radius: ${typeOf(radius)}
export const borderWidth: ${typeOf(borderWidth)}
export const controlPadding: ${typeOf(controlPadding)}
export const control: ${typeOf(control)}
export const display: ${typeOf(display)}
export const zIndex: ${typeOf(zIndex)}
export const motion: ${typeOf(motion)}

export { ${REEXPORTS.join(', ')} } from './index.js'
`

  return { js, dts }
}
