/**
 * ADR-0256: the React Native platform resolves everything a StyleSheet cannot
 * — `rem`, `var()`, `color-mix()`, `ms` — and a value that slips through
 * unresolved is not an error in React Native, it is a silently dropped style.
 * So the output is checked for what it must never contain, the modes for
 * parity, and each conversion both ways.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  buildNativeTokens, renderNative, resolveAll, toNumber, toNativeColor, toNativeShadow,
} from '../tokens/native.mjs'

const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const tokens = buildNativeTokens(read)

function leaves(value, path = [], out = []) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const [k, v] of Object.entries(value)) leaves(v, [...path, k], out)
  } else out.push([path.join('.'), value])
  return out
}

test('no CSS-only syntax survives into the native output', () => {
  const bad = leaves(tokens).filter(([, v]) => typeof v === 'string' && /rem\b|var\(|color-mix|\{|ms\b/.test(v))
  assert.deepEqual(bad, [])
})

test('every dimension is a finite number', () => {
  for (const key of ['spacing', 'radius', 'borderWidth', 'zIndex']) {
    for (const [path, v] of leaves(tokens[key])) assert.ok(Number.isFinite(v), `${key}.${path} = ${v}`)
  }
  for (const [path, v] of leaves(tokens.controlPadding)) assert.ok(Number.isFinite(v), path)
})

test('every colour is a hex or an rgba, in both modes', () => {
  for (const [path, v] of leaves(tokens.colors)) {
    assert.match(v, /^(#[0-9a-f]{6}|rgba\(\d+, \d+, \d+, [\d.]+\))$/, path)
  }
})

test('the two modes carry the same colour and elevation keys (ADR-0029)', () => {
  const keys = (o) => leaves(o).map(([p]) => p).sort()
  assert.deepEqual(keys(tokens.colors.dark), keys(tokens.colors.light))
  assert.deepEqual(keys(tokens.elevation.dark), keys(tokens.elevation.light))
})

test('the modes actually differ — dark is not a copy of light', () => {
  assert.notEqual(tokens.colors.dark.bg.default, tokens.colors.light.bg.default)
  assert.notEqual(tokens.elevation.dark.surface, tokens.elevation.light.surface)
})

test('typography is the MOBILE scale, with weight and letter-spacing from the web roles', () => {
  const web = read('tokens/src/typography/semantic.web.json')
  assert.equal(Object.keys(tokens.typography).length, Object.keys(web['font-size']).length)
  // body-md is 16 on web and 15 on mobile — the mobile file must win.
  assert.equal(tokens.typography.bodyMd.fontSize, 15)
  assert.equal(tokens.typography.headingXl.fontFamily, 'Poppins_600SemiBold')
  assert.equal(tokens.typography.codeMd.fontFamily, 'JetBrainsMono_400Regular')
  for (const [role, style] of Object.entries(tokens.typography)) {
    assert.equal(style.fontWeight, undefined, `${role}: the font file carries the weight`)
    assert.ok(style.lineHeight >= style.fontSize, `${role}: line box shorter than the glyphs`)
  }
})

test('letter-spacing is converted from em to points', () => {
  // heading-xl is tight (-0.005em) at 22px → -0.11pt.
  assert.equal(tokens.typography.headingXl.letterSpacing, -0.11)
})

test('radius ships roles only, never raw steps (ADR-0013)', () => {
  assert.equal(tokens.radius.control, 8)
  assert.equal(tokens.radius.md, undefined)
})

test('toNumber converts rem, px, ms and plain numbers — and refuses the rest', () => {
  assert.equal(toNumber('1.5rem'), 24)
  assert.equal(toNumber('2px'), 2)
  assert.equal(toNumber('300ms'), 300)
  assert.equal(toNumber('0.96'), 0.96)
  assert.throws(() => toNumber('50%'))
  assert.throws(() => toNumber('auto'))
})

test('toNativeColor turns a transparent mix into an alpha — and refuses other mixes', () => {
  assert.equal(toNativeColor('#0C111D'), '#0c111d')
  assert.equal(toNativeColor('color-mix(in srgb, #0c111d 60%, transparent)'), 'rgba(12, 17, 29, 0.6)')
  assert.equal(
    toNativeColor('color-mix(in srgb, var(--ds-x) 5%, transparent)', { '--ds-x': '#ffffff' }),
    'rgba(255, 255, 255, 0.05)',
  )
  assert.throws(() => toNativeColor('color-mix(in srgb, #000000 50%, #ffffff)'))
  assert.throws(() => toNativeColor('color-mix(in srgb, var(--ds-missing) 5%, transparent)', {}))
})

test('toNativeShadow resolves every colour in a multi-layer shadow', () => {
  const css = '0px 1px 3px 0px color-mix(in srgb, var(--ds-c) 10%, transparent), 0px 1px 2px 0px color-mix(in srgb, var(--ds-c) 6%, transparent)'
  assert.equal(
    toNativeShadow(css, { '--ds-c': '#101828' }),
    '0px 1px 3px 0px rgba(16, 24, 40, 0.1), 0px 1px 2px 0px rgba(16, 24, 40, 0.06)',
  )
})

test('an unresolved or circular reference fails the build', () => {
  assert.throws(() => resolveAll({ a: '{b}' }), /Unresolved/)
  assert.throws(() => resolveAll({ a: '{b}', b: '{a}' }), /Circular/)
})

test('the rendered module and its declarations name the same exports', () => {
  const { js, dts } = renderNative(tokens)
  const names = (src, re) => [...src.matchAll(re)].map((m) => m[1]).sort()
  assert.deepEqual(
    names(dts, /export declare const (\w+)/g),
    names(js, /export const (\w+)/g),
  )
})
