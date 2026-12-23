/**
 * The React Native platform (ADR-0256).
 *
 *   npm test
 *
 * React Native ignores a style it cannot read WITHOUT AN ERROR, so a `rem`, a
 * `var()` or a `color-mix()` that reached the app would not fail anywhere — it
 * would just not be there on the phone. These tests are the only place such a
 * value can fail loudly: the output carries no CSS syntax, every conversion
 * converts what it should AND refuses what it should not (both ways, ADR-0018),
 * and the shape the app depends on (mobile scale, two modes, roles only) holds.
 */
import { test } from 'node:test'
import { readFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import {
  buildNativeTokens, renderNative, camelKey, toNumber, toHex, toColor, toShadow, toBezier, toSpring,
  toLetterSpacing, toPadding, createResolver, mergeTrees, REEXPORTS, NATIVE_ROLES,
} from '../native.mjs'

const SRC = new URL('../src/', import.meta.url)
const read = (p) => JSON.parse(readFileSync(new URL(p, SRC), 'utf8'))
const tokens = buildNativeTokens(read)
const { js, dts } = renderNative(tokens)

/** Every leaf of a value, with its path. */
function* leavesOf(value, path = []) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const [k, v] of Object.entries(value)) yield* leavesOf(v, [...path, k])
  } else if (Array.isArray(value)) {
    for (const [i, v] of value.entries()) yield* leavesOf(v, [...path, String(i)])
  } else {
    yield [path.join('.'), value]
  }
}

const HEX = /^#[0-9a-f]{6}$/
const RGBA = /^rgba\(\d{1,3}, \d{1,3}, \d{1,3}, (0|1|0?\.\d+)\)$/

/* ── the output ─────────────────────────────────────────────────────────── */

test('no CSS syntax survives in the output', () => {
  const css = /rem\b|var\(|color-mix|[{}]|\d+ms\b/
  for (const [path, v] of leavesOf(tokens)) {
    if (typeof v === 'string') assert.doesNotMatch(v, css, `${path} kept CSS syntax: ${v}`)
  }
  // …nor in the rendered file, outside its comments and object braces.
  const values = [...js.matchAll(/"([^"]*)"/g)].map((m) => m[1])
  for (const v of values) assert.doesNotMatch(v, css, `the rendered .js carries « ${v} »`)
})

test('every dimension is a finite number', () => {
  for (const group of ['spacing', 'radius', 'borderWidth', 'zIndex', 'controlPadding', 'typography', 'motion']) {
    for (const [path, v] of leavesOf(tokens[group])) {
      if (path.endsWith('fontFamily')) continue
      assert.equal(typeof v, 'number', `${group}.${path} is ${JSON.stringify(v)}`)
      assert.ok(Number.isFinite(v), `${group}.${path} is not finite`)
    }
  }
})

test('every colour is a hex or an rgba()', () => {
  for (const [path, v] of leavesOf(tokens.colors)) {
    assert.ok(HEX.test(v) || RGBA.test(v), `colors.${path} is « ${v} »`)
  }
  // a shadow's colours too
  for (const [path, v] of leavesOf(tokens.elevation)) {
    for (const c of v.match(/#[0-9a-fA-F]+|rgba\([^)]*\)/g) ?? []) {
      assert.ok(HEX.test(c) || RGBA.test(c), `elevation.${path} carries « ${c} »`)
    }
  }
})

test('light and dark carry the same keys, and really differ', () => {
  for (const kind of ['colors', 'elevation']) {
    const light = [...leavesOf(tokens[kind].light)]
    const dark = [...leavesOf(tokens[kind].dark)]
    assert.deepEqual(light.map(([p]) => p), dark.map(([p]) => p), `${kind}: the two modes have different keys`)
    const darkByPath = new Map(dark)
    const differ = light.filter(([p, v]) => darkByPath.get(p) !== v).length
    // white on a solid fill is the same in both modes, and should be — but most is not
    assert.ok(differ > light.length / 2, `${kind}: only ${differ} of ${light.length} values differ between modes`)
  }
  assert.equal(tokens.colors.light.bg.default, '#ffffff')
  assert.notEqual(tokens.colors.dark.bg.default, tokens.colors.light.bg.default)
  assert.notEqual(tokens.elevation.dark.overlay, tokens.elevation.light.overlay)
})

test("the map's download frame and its glass carry Figma's values, and no fade colour (ADR-0267)", () => {
  const { light, dark } = tokens.colors
  // map/frame-veil: the glass at 56 %; map/frame: accent/400 in both modes; map/frame-casing: ink
  assert.equal(light.bg.mapFrameVeil, 'rgba(255, 255, 255, 0.56)')
  assert.equal(dark.bg.mapFrameVeil, 'rgba(24, 32, 28, 0.56)')
  assert.equal(light.border.mapFrame, read('color/primitives.json').color.accent['400'].$value.toLowerCase())
  assert.equal(dark.border.mapFrame, light.border.mapFrame)
  assert.equal(light.border.mapFrameCasing, 'rgba(12, 17, 29, 0.5)')
  assert.equal(dark.border.mapFrameCasing, 'rgba(0, 0, 0, 0.6)')
  // Figma's bg/map-control-fade is the glass at 0 % — not a token, for the ground-fade's reason
  assert.ok(!('mapControlFade' in light.bg) && !('mapControlFade' in dark.bg))
  // Figma's map/band-done is brand/200 · brand/600, the value the kit already calls mapGaugeBrand
  const brand = read('color/primitives.json').color.brand
  assert.equal(light.bg.mapGaugeBrand, brand['200'].$value.toLowerCase())
  assert.equal(dark.bg.mapGaugeBrand, brand['600'].$value.toLowerCase())
})

test('the mobile ground is native only, and carries no fade colour', () => {
  // Figma's mobile/ground: gray-light/200 in Clair, gray-forest/950 in Sombre (ADR-0264, batch 2)
  assert.equal(tokens.colors.light.bg.ground, '#eaecf0')
  assert.equal(tokens.colors.dark.bg.ground, read('color/primitives.json').color['gray-forest']['950'].$value.toLowerCase())
  // Figma's mobile/ground-fade is the ground at 0 % — not a token here: react-native-svg keeps a
  // stop's stopOpacity and drops its colour's alpha, so that rgba would paint a solid band.
  assert.ok(!('groundFade' in tokens.colors.light.bg) && !('groundFade' in tokens.colors.dark.bg))
  // the web never reads it: build.js lists its sources, and these are not among them
  assert.doesNotMatch(readFileSync(new URL('../build.js', import.meta.url), 'utf8'), /semantic\.native/)
  // a native colour adds, it never overrides a shared one
  assert.throws(() => buildNativeTokens((p) => p === 'color/semantic.native.json'
    ? { bg: { default: { $value: '{color.gray-light.200}' } } } : read(p)), /redefines bg\.default/)
})

test("the map's native elevation adds to the shared one, the same in both modes, never redefining", () => {
  for (const mode of ['light', 'dark']) {
    assert.equal(tokens.elevation[mode].mapMarker, '0px 2px 6px 0px rgba(16, 24, 40, 0.22)')
    assert.equal(tokens.elevation[mode].mapPosition, '0px 4px 12px 0px rgba(16, 24, 40, 0.35)')
    // ADR-0266: the object's plate, its ground dot, the far dot — two layers each where Figma draws two.
    assert.equal(tokens.elevation[mode].mapPin, '0px 1px 3px 0px rgba(16, 24, 40, 0.16), 0px 4px 12px 0px rgba(16, 24, 40, 0.2)')
    assert.equal(tokens.elevation[mode].mapPinGround, '0px 1px 3px 0px rgba(16, 24, 40, 0.2), 0px 2px 6px 0px rgba(16, 24, 40, 0.14)')
    assert.equal(tokens.elevation[mode].mapDot, '0px 1px 3px 0px rgba(16, 24, 40, 0.25)')
  }
  assert.doesNotMatch(readFileSync(new URL('../build.js', import.meta.url), 'utf8'), /elevation\.native/)
  assert.throws(() => buildNativeTokens((p) => p === 'effect/elevation.native.json'
    ? { elevation: { overlay: { $value: '{shadow.xs}' } } } : read(p)), /redefines elevation\.overlay/)
})

test('themes are the colours and elevation of each mode', () => {
  assert.match(js, /light: \{ colors: colors\.light, elevation: elevation\.light \}/)
  assert.match(js, /dark: \{ colors: colors\.dark, elevation: elevation\.dark \}/)
})

test('typography is the mobile scale, as file-named TextStyles', () => {
  const t = tokens.typography
  assert.deepEqual(Object.keys(t), NATIVE_ROLES.map((r) => r.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())),
    'the kit carries the roles the mobile Figma draws, in NATIVE_ROLES order, and nothing else')
  assert.equal(Object.keys(t).length, 17)
  assert.deepEqual(t.labelSmStrong, { fontFamily: 'Poppins_600SemiBold', fontSize: 12, lineHeight: 18, letterSpacing: 0 },
    'label-sm-strong is the words on the map marks, 12/18 semibold — as Figma draws them')
  for (const gone of ['bodyLgEmphasis', 'labelXl', 'label2xl', 'label2xlStrong', 'metricXl', 'displayMd', 'displayLg', 'codeMd'])
    assert.ok(!(gone in t), `${gone} is drawn nowhere in the mobile Figma`)
  assert.deepEqual(t.metric2xl, { fontFamily: 'Poppins_600SemiBold', fontSize: 40, lineHeight: 44, letterSpacing: 0 },
    'metric-2xl is the mobile-only figure, 40/44 semibold, untracked — as Figma draws it')
  assert.equal(t.bodyMd.fontSize, 15, 'body-md is 15 on mobile, 16 on web — this is the web scale')
  assert.equal(t.headingXl.fontSize, 22)
  assert.equal(t.headingXl.lineHeight, 28)
  assert.equal(t.headingXl.letterSpacing, -0.11, 'tight (-0.005em) × 22')
  assert.equal(t.bodyMd.letterSpacing, 0)
  for (const [role, style] of Object.entries(t)) {
    assert.deepEqual(Object.keys(style).sort(), ['fontFamily', 'fontSize', 'letterSpacing', 'lineHeight'], role)
    assert.ok(!('fontWeight' in style), `${role} carries a fontWeight — on Android the file is the weight`)
  }
  assert.equal(t.headingXl.fontFamily, 'Poppins_600SemiBold')
  assert.equal(t.bodyMd.fontFamily, 'Poppins_400Regular')
  assert.equal(t.labelMd.fontFamily, 'Poppins_500Medium')
  assert.deepEqual(tokens.fontFiles, { poppins: { 400: 'Poppins_400Regular', 500: 'Poppins_500Medium', 600: 'Poppins_600SemiBold' } },
    'no monospace file: no mobile role sets one')
})

test('radius is roles only, and the scales are in points', () => {
  assert.equal(tokens.radius.control, 8)
  assert.equal(tokens.radius.surfaceSm, 10)
  assert.ok(!('md' in tokens.radius), 'radius.md is a primitive step (ADR-0013)')
  assert.ok(!('xl' in tokens.radius), 'radius.xl is a primitive step (ADR-0013)')
  assert.equal(tokens.spacing.md, 8)
  assert.equal(tokens.spacing['2xl'], 20)
  assert.deepEqual(tokens.controlPadding.md, { paddingVertical: 8, paddingHorizontal: 14 })
  assert.deepEqual(tokens.controlPadding.lgCompact, { paddingVertical: 6, paddingHorizontal: 16 })
  assert.deepEqual(tokens.borderWidth, { default: 1, strong: 2 })
  assert.deepEqual(tokens.zIndex, { raised: 1, popover: 100, overlay: 200 })
  assert.equal(tokens.motion.duration.enter, 200)
  assert.deepEqual(tokens.motion.easing.inOut, [0.4, 0, 0.2, 1])
  assert.equal(tokens.motion.scale.enter, 0.96)
})

test('what travels takes a spring, in Animated.spring\'s terms — native only (ADR-0265)', () => {
  // M3's standard spatial springs: damping = 2ζ√k.
  assert.deepEqual(tokens.motion.spring.fast, { stiffness: 1400, damping: 67.35, mass: 1 })
  assert.deepEqual(tokens.motion.spring.default, { stiffness: 700, damping: 47.62, mass: 1 })
  // Neither bounces: the ratio a spring is written in survives the conversion.
  for (const s of Object.values(tokens.motion.spring)) assert.ok(s.damping / (2 * Math.sqrt(s.stiffness * s.mass)) < 1 && s.damping / (2 * Math.sqrt(s.stiffness)) >= 0.9 - 1e-3)
  const css = existsSync('dist/index.css') ? readFileSync('dist/index.css', 'utf8') : ''
  assert.doesNotMatch(css, /spring/)
})

test('a spring converts what it should and refuses what it should not', () => {
  assert.deepEqual(toSpring({ dampingRatio: 1, stiffness: 100 }), { stiffness: 100, damping: 20, mass: 1 })
  assert.throws(() => toSpring({ dampingRatio: 0, stiffness: 100 }), /dampingRatio/)
  assert.throws(() => toSpring({ dampingRatio: 0.9, stiffness: -1 }), /stiffness/)
  assert.throws(() => toSpring({ dampingRatio: 0.9, stiffness: 700, mass: 2 }), /mass/)
  assert.throws(() => toSpring({ damping: 47, stiffness: 700 }), /damping/)
})

test('the mobile block curves at 20 — native only (ADR-0264)', () => {
  assert.equal(tokens.radius.block, 20)
  const css = existsSync('dist/index.css') ? readFileSync('dist/index.css', 'utf8') : ''
  assert.doesNotMatch(css, /--ds-radius-block/)
})

test('the mobile control scale is its own: Figma mobile\'s heights and curves (ADR-0264)', () => {
  assert.deepEqual(tokens.control.height, { sm: 36, md: 48, lg: 56 })
  assert.deepEqual(tokens.control.radius, { sm: 10, md: 14, lg: 16 })
  // Native only: the web sizes a control by its padding and never reads these.
  const css = existsSync('dist/index.css') ? readFileSync('dist/index.css', 'utf8') : ''
  assert.doesNotMatch(css, /--ds-control-(height|radius)/)
})

test('display is the categorical hues only — primitives for a categorical value, never a role', () => {
  assert.deepEqual(Object.keys(tokens.display), ['blue', 'blueLight', 'blueGray', 'indigo', 'orange', 'pink', 'purple'])
  assert.equal(tokens.display.pink[500], '#f63d68')
  assert.equal(tokens.display.pink.darkSubtle, '#382427')
  for (const [path, v] of leavesOf(tokens.display)) assert.match(v, HEX, `display.${path}`)
  // The roles' primitives stay out: a brand or gray step here would be a second way to paint a role.
  for (const ramp of ['brand', 'grayLight', 'grayForest', 'error', 'warning', 'success', 'accent']) {
    assert.ok(!(ramp in tokens.display), `display.${ramp} is a role's ramp`)
  }
})

test('what is deliberately excluded stays out', () => {
  for (const name of ['primitives', 'widths', 'containers', 'backdrop', 'focusRing', 'focusRings']) {
    assert.doesNotMatch(js, new RegExp(`export const ${name}\\b`), `${name} is exported`)
  }
  assert.ok(!('backdrop' in tokens) && !('widths' in tokens))
})

test('the .js and the .d.ts declare the same exports', () => {
  const exportsOf = (src) => new Set([
    ...[...src.matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]),
    ...[...src.matchAll(/^export \{([^}]*)\} from/gm)].flatMap((m) => m[1].split(',').map((s) => s.trim())),
  ])
  assert.deepEqual([...exportsOf(dts)].sort(), [...exportsOf(js)].sort())
  for (const type of ['ColorMode', 'NativeColors', 'NativeElevation', 'TypographyRole']) {
    assert.match(dts, new RegExp(`export (?:type|interface) ${type}\\b`), `${type} is not declared`)
  }
  for (const name of REEXPORTS) assert.ok(exportsOf(js).has(name), `${name} is not re-exported`)
})

test('the built files are this module\'s output, and the re-exports exist', { skip: !existsSync('dist/native.js') && 'run npm run tokens first' }, () => {
  assert.equal(readFileSync('dist/native.js', 'utf8'), js)
  assert.equal(readFileSync('dist/native.d.ts', 'utf8'), dts)
  const index = readFileSync('dist/index.js', 'utf8')
  const indexDts = readFileSync('dist/index.d.ts', 'utf8')
  for (const name of REEXPORTS) {
    assert.match(index, new RegExp(`export (?:const|function) ${name}\\b`), `index.js has no ${name}`)
    assert.match(indexDts, new RegExp(`export (?:const|function) ${name}\\b`), `index.d.ts has no ${name}`)
  }
})

test('the package exports ./tokens/native', () => {
  const pkg = JSON.parse(readFileSync(new URL('../../web/package.json', import.meta.url), 'utf8'))
  assert.deepEqual(pkg.exports['./tokens/native'], {
    types: './dist/tokens/native.d.ts',
    import: './dist/tokens/native.js',
  })
})

/* ── each conversion, both ways ─────────────────────────────────────────── */

test('camelKey', () => {
  assert.equal(camelKey('on-brand-solid'), 'onBrandSolid')
  assert.equal(camelKey('surface-sm'), 'surfaceSm')
  assert.equal(camelKey('label-2xl-strong'), 'label2xlStrong')
  assert.equal(camelKey('default'), 'default')
  assert.equal(camelKey('2xl'), '2xl', 'a key starting with a digit stays as it is')
})

test('toNumber converts rem, px, ms and bare numbers', () => {
  assert.equal(toNumber('1rem'), 16)
  assert.equal(toNumber('0.375rem'), 6)
  assert.equal(toNumber('0rem'), 0)
  assert.equal(toNumber('9999px'), 9999)
  assert.equal(toNumber('200ms'), 200)
  assert.equal(toNumber('100'), 100)
  assert.equal(toNumber('0.96'), 0.96)
})

test('toNumber refuses anything else', () => {
  for (const bad of ['1em', '1.5s', 'auto', '10%', '1rem 2rem', '', 'var(--ds-space-2)', '{space.2}']) {
    assert.throws(() => toNumber(bad), /native/, `« ${bad} » was accepted`)
  }
})

test('toHex lower-cases #RRGGBB and refuses other spellings', () => {
  assert.equal(toHex('#0C111D'), '#0c111d')
  for (const bad of ['#fff', '#0c111d80', 'white', 'transparent', 'rgb(0,0,0)']) {
    assert.throws(() => toHex(bad), /native/, `« ${bad} » was accepted`)
  }
})

test('toColor turns color-mix(in srgb, X N%, transparent) into rgba()', () => {
  assert.equal(toColor('#ABCDEF'), '#abcdef')
  assert.equal(toColor('color-mix(in srgb, #0C111D 60%, transparent)'), 'rgba(12, 17, 29, 0.6)')
  assert.equal(toColor('color-mix(in srgb, #FFFFFF 100%, transparent)'), 'rgba(255, 255, 255, 1)')
  const resolveVar = (v) => ({ 'var(--ds-color-gray-light-900)': '#101828' })[v]
  assert.equal(toColor('color-mix(in srgb, var(--ds-color-gray-light-900) 5%, transparent)', resolveVar), 'rgba(16, 24, 40, 0.05)')
})

test('toColor refuses every other colour form', () => {
  for (const bad of [
    'color-mix(in oklch, #0C111D 60%, transparent)',
    'color-mix(in srgb, #0C111D 60%, #FFFFFF)',
    'color-mix(in srgb, #0C111D, transparent)',
    'color-mix(in srgb, #0C111D 160%, transparent)',
    'color-mix(in srgb, red 60%, transparent)',
    'rgba(0, 0, 0, 0.5)',
    'transparent',
    'var(--ds-color-missing)',
    'color-mix(in srgb, var(--ds-color-missing) 5%, transparent)',
  ]) {
    assert.throws(() => toColor(bad), /native/, `« ${bad} » was accepted`)
  }
})

test('toShadow keeps the list and resolves its colours', () => {
  const resolveVar = () => '#101828'
  assert.equal(
    toShadow('0px 1px 3px 0px color-mix(in srgb, var(--ds-color-x) 10%, transparent), inset 0px 1px 0px 0px color-mix(in srgb, #FFFFFF 85%, transparent)', resolveVar),
    '0px 1px 3px 0px rgba(16, 24, 40, 0.1), inset 0px 1px 0px 0px rgba(255, 255, 255, 0.85)',
  )
})

test('toShadow refuses what React Native cannot read', () => {
  for (const bad of [
    '0px 1px 2px 0px var(--ds-color-x)',
    '0px 1px 2px 0px color-mix(in oklch, #000000 5%, transparent)',
    '0rem 1px 2px 0px #000000',
    '0px 1px 2px 0px red',
    '0px 1px 2px 0px {shadow.xs}',
  ]) {
    assert.throws(() => toShadow(bad), /native/, `« ${bad} » was accepted`)
  }
})

test('toBezier turns cubic-bezier() into a tuple, and refuses keywords', () => {
  assert.deepEqual(toBezier('cubic-bezier(0.25, 0, 0, 1)'), [0.25, 0, 0, 1])
  assert.deepEqual(toBezier('cubic-bezier(0.4,0,0.2,1)'), [0.4, 0, 0.2, 1])
  for (const bad of ['ease-in-out', 'linear', 'cubic-bezier(0.25, 0, 1)', 'steps(4)']) {
    assert.throws(() => toBezier(bad), /native/, `« ${bad} » was accepted`)
  }
})

test('toLetterSpacing turns em into points at the role\'s size', () => {
  assert.equal(toLetterSpacing('-0.005em', 22), -0.11)
  assert.equal(toLetterSpacing('-0.01em', 28), -0.28)
  assert.equal(toLetterSpacing('0em', 15), 0)
  assert.ok(!Object.is(toLetterSpacing('-0em', 15), -0), 'no negative zero')
  for (const [bad, size] of [['-0.5px', 22], ['-0.5%', 22], ['normal', 22], ['-0.005em', undefined]]) {
    assert.throws(() => toLetterSpacing(bad, size), /native/, `« ${bad} » at ${size} was accepted`)
  }
})

test('toPadding pairs vertical and horizontal, and refuses anything else', () => {
  assert.deepEqual(toPadding('0.375rem 0.75rem'), { paddingVertical: 6, paddingHorizontal: 12 })
  for (const bad of ['0.5rem', '1px 2px 3px', '0.5rem auto']) {
    assert.throws(() => toPadding(bad), /native/, `« ${bad} » was accepted`)
  }
})

/* ── resolution ─────────────────────────────────────────────────────────── */

test('references resolve by path and by CSS name', () => {
  const r = createResolver({
    color: { gray: { 900: { $value: '#101828' } } },
    shadow: { xs: { $value: '0px 1px 2px 0px color-mix(in srgb, var(--ds-color-gray-900) 5%, transparent)' } },
    elevation: { control: { $value: '{shadow.xs}' } },
  })
  assert.equal(r.get('elevation.control'), '0px 1px 2px 0px color-mix(in srgb, #101828 5%, transparent)')
})

test('an unresolved reference fails the build', () => {
  const r = createResolver({ a: { $value: '{b.missing}' }, c: { $value: 'var(--ds-nothing)' } })
  assert.throws(() => r.get('a'), /unresolved/)
  assert.throws(() => r.get('c'), /unresolved/)
  assert.throws(() => r.get('nope'), /unresolved/)
})

test('a circular reference fails the build', () => {
  const r = createResolver({ a: { $value: '{b}' }, b: { $value: '{c}' }, c: { $value: '{a}' } })
  assert.throws(() => r.get('a'), /circular/)
  const self = createResolver({ a: { $value: 'color-mix(in srgb, var(--ds-a) 5%, transparent)' } })
  assert.throws(() => self.get('a'), /circular/)
})

test('a later source wins the merge (the mobile override)', () => {
  const merged = mergeTrees(
    { 'font-size': { a: { $value: '16' }, b: { $value: '14' } } },
    { 'font-size': { a: { $value: '15' } } },
  )
  assert.equal(merged['font-size'].a.$value, '15')
  assert.equal(merged['font-size'].b.$value, '14')
})

test('a source that breaks the contract fails the build, it is not skipped', () => {
  const tampered = (path, patch) => (p) => (p === path ? patch(read(p)) : read(p))
  // a colour form React Native cannot read
  assert.throws(() => buildNativeTokens(tampered('color/semantic.json', (s) => {
    s.bg.overlay.$value = 'color-mix(in oklch, {color.gray-light.950} 60%, transparent)'; return s
  })), /unsupported colour/)
  // a dark token pointing nowhere
  assert.throws(() => buildNativeTokens(tampered('color/semantic.dark.json', (s) => {
    s.bg.default.$value = '{color.gray-forest.9000}'; return s
  })), /unresolved/)
  // a weight with no file
  assert.throws(() => buildNativeTokens(tampered('typography/primitives.json', (s) => {
    s.typography['font-weight'].semibold.$value = '700'; return s
  })), /no poppins file for weight 700/)
})
