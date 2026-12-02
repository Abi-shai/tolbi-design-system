/**
 * ADR-0256: the React Native platform. ADR-0019 held it back until a native app
 * existed; the field app (Expo, React Native) is that consumer.
 *
 * React Native has no cascade, no `var()`, no `rem` and no `color-mix()`, so
 * everything here is RESOLVED to what a `StyleSheet` accepts: numbers for every
 * dimension and duration, `#rrggbb` or `rgba()` for every colour, and the CSS
 * `box-shadow` grammar React Native's `boxShadow` reads (New Architecture).
 *
 * Pure: `buildNativeTokens(read)` takes a JSON reader and returns plain data,
 * `renderNative(tokens)` turns it into the module text. The build writes it;
 * the tests call it directly (ADR-0018's shape, applied to a platform).
 */

/** The root font size every `rem` in the sources is authored against. */
export const REM = 16

const SOURCES = {
  primitives: 'tokens/src/color/primitives.json',
  light: 'tokens/src/color/semantic.json',
  dark: 'tokens/src/color/semantic.dark.json',
  chart: 'tokens/src/color/chart.json',
  typePrimitives: 'tokens/src/typography/primitives.json',
  typeWeb: 'tokens/src/typography/semantic.web.json',
  typeMobile: 'tokens/src/typography/semantic.mobile.json',
  space: 'tokens/src/spacing/primitives.json',
  spacing: 'tokens/src/spacing/semantic.json',
  control: 'tokens/src/spacing/control.json',
  radiusPrimitives: 'tokens/src/radius/primitives.json',
  radius: 'tokens/src/radius/semantic.json',
  border: 'tokens/src/border/semantic.json',
  layer: 'tokens/src/layer/semantic.json',
  motion: 'tokens/src/motion/semantic.json',
  shadows: 'tokens/src/effect/shadows.json',
  shadowsDark: 'tokens/src/effect/shadows.dark.json',
  elevation: 'tokens/src/effect/elevation.json',
}

/**
 * Font files by weight, named the way `@expo-google-fonts/*` exports them, so a
 * consumer registers them under the same keys: `useFonts({ Poppins_600SemiBold })`.
 * On Android a custom font's weight IS its file — `fontWeight` beside a custom
 * `fontFamily` falls back to a synthesised or system face — so a role carries
 * the file and no `fontWeight` (ADR-0256).
 */
export const FONT_FILES = {
  poppins: { 400: 'Poppins_400Regular', 500: 'Poppins_500Medium', 600: 'Poppins_600SemiBold' },
  mono: { 400: 'JetBrainsMono_400Regular', 500: 'JetBrainsMono_500Medium', 600: 'JetBrainsMono_600SemiBold' },
}

// ── Resolution ─────────────────────────────────────────────────────────────

/** Flatten a DTCG tree into `{ 'a.b.c': $value }`. */
export function flatten(tree, prefix = [], out = {}) {
  for (const [key, node] of Object.entries(tree)) {
    if (key.startsWith('$') || !node || typeof node !== 'object') continue
    const path = [...prefix, key]
    if ('$value' in node) out[path.join('.')] = node.$value
    else flatten(node, path, out)
  }
  return out
}

/** Resolve every `{a.b}` reference, including references embedded in a string. */
export function resolveAll(flat) {
  const resolve = (value, seen) => {
    if (typeof value !== 'string') return value
    const whole = /^\{([^}]+)\}$/.exec(value)
    if (whole) return lookup(whole[1], seen)
    return value.replace(/\{([^}]+)\}/g, (_, ref) => String(lookup(ref, seen)))
  }
  const lookup = (ref, seen) => {
    if (seen.has(ref)) throw new Error(`Circular token reference: ${[...seen, ref].join(' → ')}`)
    if (!(ref in flat)) throw new Error(`Unresolved token reference: {${ref}}`)
    return resolve(flat[ref], new Set([...seen, ref]))
  }
  return Object.fromEntries(Object.keys(flat).map((k) => [k, resolve(flat[k], new Set([k]))]))
}

// ── Value conversion ───────────────────────────────────────────────────────

/** `1.5rem` → 24, `2px` → 2, `9999px` → 9999, `300ms` → 300, `0.96` → 0.96. */
export function toNumber(value) {
  const m = /^(-?[\d.]+)(rem|px|ms)?$/.exec(String(value).trim())
  if (!m) throw new Error(`Not a native number: ${value}`)
  const n = Number(m[1]) * (m[2] === 'rem' ? REM : 1)
  return Math.round(n * 1000) / 1000
}

function hexToRgb(hex) {
  const h = hex.replace('#', '')
  if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`Not a 6-digit hex colour: ${hex}`)
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}

/**
 * `color-mix(in srgb, #0c111d 60%, transparent)` → `rgba(12, 17, 29, 0.6)`.
 * Mixing with `transparent` in sRGB is exactly an alpha — the only form of
 * color-mix() the sources use, and the only one this accepts.
 */
export function toNativeColor(value, cssVars = {}) {
  const v = String(value).trim()
  if (/^#[0-9a-fA-F]{6}$/.test(v)) return v.toLowerCase()
  if (v === 'transparent') return 'rgba(0, 0, 0, 0)'
  const mix = /^color-mix\(in srgb,\s*(#[0-9a-fA-F]{6}|var\((--ds-[a-z0-9-]+)\))\s+([\d.]+)%,\s*transparent\)$/.exec(v)
  if (mix) {
    const base = mix[2] ? cssVars[mix[2]] : mix[1]
    if (!base) throw new Error(`Unknown colour variable in: ${v}`)
    const [r, g, b] = hexToRgb(base)
    return `rgba(${r}, ${g}, ${b}, ${Math.round(Number(mix[3]) * 10) / 1000})`
  }
  throw new Error(`No native form for colour: ${v}`)
}

/**
 * A CSS `box-shadow` list → the same grammar with every colour resolved, which
 * React Native's `boxShadow` style accepts as-is (0.76+, New Architecture).
 */
export function toNativeShadow(value, cssVars) {
  return String(value).replace(
    /color-mix\(in srgb,[^)]*\)[^)]*\)|color-mix\(in srgb,[^)]*\)/g,
    (mix) => toNativeColor(mix, cssVars),
  )
}

const camel = (key) => key.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())

/** Every token under `root.` as `{ camelKey: convert(value) }`. */
function group(resolved, root, convert) {
  const out = {}
  for (const [path, value] of Object.entries(resolved)) {
    if (!path.startsWith(`${root}.`)) continue
    out[camel(path.slice(root.length + 1).replace(/\./g, '-'))] = convert(value)
  }
  return out
}

// ── The platform ───────────────────────────────────────────────────────────

/** @param {(path: string) => object} read — returns the parsed JSON at a source path. */
export function buildNativeTokens(read) {
  const src = Object.fromEntries(Object.entries(SOURCES).map(([k, p]) => [k, flatten(read(p))]))

  const primitives = resolveAll(src.primitives)
  // `var(--ds-color-gray-light-900)` inside a shadow string is a primitive by its CSS name.
  const cssVars = Object.fromEntries(
    Object.entries(primitives).map(([path, v]) => [`--ds-${path.replace(/\./g, '-')}`, v]),
  )

  const colorMode = (semantic) => {
    const r = resolveAll({ ...src.primitives, ...semantic })
    return Object.fromEntries(['text', 'bg', 'border'].map((root) => [
      root, group(r, root, (v) => toNativeColor(v, cssVars)),
    ]))
  }

  // ADR-0029: a token with no dark value inherits the light one. Here that
  // would be a missing key, and `dark-mode-parity` already makes it impossible.
  const colors = { light: colorMode(src.light), dark: colorMode(src.dark) }

  const dims = (sources, root) => group(resolveAll(Object.assign({}, ...sources)), root, toNumber)

  // ADR-0013: radius is consumed through its roles; a raw step is drift.
  const radiusAll = resolveAll({ ...src.radiusPrimitives, ...src.radius })
  const roles = Object.keys(src.radius).filter((p) => /^\{/.test(src.radius[p]))
  const radius = Object.fromEntries(
    roles.map((p) => [camel(p.slice('radius.'.length)), toNumber(radiusAll[p])]),
  )

  // ADR-0013: a control padding is a pair, `vertical horizontal`.
  const controlAll = resolveAll({ ...src.space, ...src.control })
  const controlPadding = group(controlAll, 'control-padding', (v) => {
    const [vertical, horizontal] = String(v).trim().split(/\s+/).map(toNumber)
    return { paddingVertical: vertical, paddingHorizontal: horizontal ?? vertical }
  })

  // The mobile scale owns size and line-height; weight and letter-spacing are
  // not redefined by it, so they come from the web roles, exactly as the CSS
  // cascade gives them under [data-typography="mobile"].
  const type = resolveAll({ ...src.typePrimitives, ...src.typeWeb, ...src.typeMobile })
  const roleNames = Object.keys(src.typeWeb)
    .filter((p) => p.startsWith('font-size.'))
    .map((p) => p.slice('font-size.'.length))
  const typography = {}
  for (const role of roleNames) {
    const axes = ['font-size', 'line-height', 'letter-spacing', 'font-weight'].map((a) => type[`${a}.${role}`])
    if (axes.some((v) => v === undefined)) throw new Error(`Typography role "${role}" is missing an axis`)
    const [size, lineHeight, letterSpacing, weight] = axes
    const family = role === 'code-md' ? 'mono' : 'poppins'
    const fontFamily = FONT_FILES[family][Number(weight)]
    if (!fontFamily) throw new Error(`No ${family} font file for weight ${weight} (role "${role}")`)
    const fontSize = toNumber(size)
    const em = /^(-?[\d.]+)em$/.exec(String(letterSpacing).trim())
    if (!em) throw new Error(`Letter-spacing must be in em: ${letterSpacing}`)
    typography[camel(role)] = {
      fontFamily,
      fontSize,
      lineHeight: toNumber(lineHeight),
      // React Native's letterSpacing is in points, not em.
      letterSpacing: Math.round(Number(em[1]) * fontSize * 100) / 100,
    }
  }

  const motionAll = resolveAll(src.motion)
  const motion = {
    duration: group(motionAll, 'motion.duration', toNumber),
    // A tuple, for `Easing.bezier(...motion.easing.default)` (Reanimated or Animated).
    easing: group(motionAll, 'motion.easing', (v) => String(v).match(/-?[\d.]+/g).map(Number)),
    scale: group(motionAll, 'motion.scale', toNumber),
  }

  const elevationMode = (shadows) => {
    const r = resolveAll({ ...shadows, ...src.elevation })
    return group(r, 'elevation', (v) => toNativeShadow(v, cssVars))
  }
  const elevation = { light: elevationMode(src.shadows), dark: elevationMode(src.shadowsDark) }

  const layer = resolveAll(src.layer)

  return {
    colors,
    spacing: dims([src.space, src.spacing], 'spacing'),
    radius,
    borderWidth: dims([src.border], 'border-width'),
    controlPadding,
    // `backdrop.*` is a CSS filter (map glass) and has no StyleSheet form.
    zIndex: group(layer, 'z', toNumber),
    typography,
    motion,
    elevation,
  }
}

// ── Output ─────────────────────────────────────────────────────────────────

const HEADER = `/**
 * Tolbi design tokens for React Native — generated by \`npm run tokens\`, do not edit.
 * Resolved values: numbers in dp/pt, colours as hex or rgba (ADR-0256).
 */
`

const DOCS = {
  colors: 'Semantic colours by mode. Pick the mode in the app, not from the OS (ADR-0029).',
  spacing: 'Layout spacing, in dp.',
  radius: 'Radius roles (ADR-0013) — a raw step is drift.',
  borderWidth: 'Border widths (ADR-0020).',
  controlPadding: 'Control padding pairs (ADR-0013), spread into a control\'s style.',
  zIndex: 'Stacking between components (ADR-0020).',
  typography: 'Typography roles on the mobile scale (ADR-0003), as ready TextStyles. Load `fontFiles` first.',
  motion: 'Durations in ms, easings as cubic-bezier control points, scales as factors (ADR-0002, ADR-0015).',
  elevation: 'Elevation by mode, as a `boxShadow` value (React Native 0.76+, New Architecture).',
}

const CHART_REEXPORTS = [
  'chartCategorical', 'chartCategoricalCeiling', 'chartSequential', 'chartThreshold',
  'chartStatus', 'mapLand', 'mapPending', 'easing', 'cubicBezier',
]

export function renderNative(tokens) {
  const consts = Object.entries(tokens)
    .map(([name, value]) => `/** ${DOCS[name]} */\nexport const ${name} = ${JSON.stringify(value, null, 2)}\n`)
    .join('\n')

  const js = `${HEADER}
${consts}
/** The font files the roles reference, by family and weight (\`@expo-google-fonts\` keys). */
export const fontFiles = ${JSON.stringify(FONT_FILES, null, 2)}

/** One mode's colours and elevation together — what a theme provider holds. */
export const themes = {
  light: { colors: colors.light, elevation: elevation.light },
  dark: { colors: colors.dark, elevation: elevation.dark },
}

// The chart palettes and the easing functions are platform-neutral (ADR-0016, ADR-0032).
export { ${CHART_REEXPORTS.join(', ')} } from './index.js'
`

  const shape = (value, indent = '') => {
    if (typeof value === 'number') return 'number'
    if (typeof value === 'string') return 'string'
    if (Array.isArray(value)) return `readonly [${value.map(() => 'number').join(', ')}]`
    const inner = Object.entries(value)
      .map(([k, v]) => `${indent}  readonly ${/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${shape(v, `${indent}  `)}`)
      .join('\n')
    return `{\n${inner}\n${indent}}`
  }

  const dts = `${HEADER}
${Object.entries(tokens).map(([name, value]) => `/** ${DOCS[name]} */\nexport declare const ${name}: ${shape(value)}\n`).join('\n')}
export type ColorMode = keyof typeof colors
export type NativeColors = (typeof colors)['light']
export type NativeElevation = (typeof elevation)['light']
export type TypographyRole = keyof typeof typography

/** The font files the roles reference, by family and weight (\`@expo-google-fonts\` keys). */
export declare const fontFiles: ${shape(FONT_FILES)}

/** One mode's colours and elevation together — what a theme provider holds. */
export declare const themes: Record<ColorMode, { readonly colors: NativeColors; readonly elevation: NativeElevation }>

export { ${CHART_REEXPORTS.join(', ')} } from './index.js'
`
  return { js, dts }
}
