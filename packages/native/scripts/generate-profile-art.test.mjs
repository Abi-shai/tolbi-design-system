import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { convert, render, PROFILES } from './generate-profile-art.mjs'

const RAW = join(import.meta.dirname, 'profile-art-raw')
const read = (f) => readFileSync(join(RAW, f), 'utf8')
const svg = (body) => `<svg width="512" height="512" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">\n${body}\n</svg>\n`

test("Figma's inside stroke: <use> inlined, the mask's fill on its content, ids bound to the instance", () => {
  const { viewBox, jsx } = convert(
    svg(`<g clip-path="url(#c)"><use xlink:href="#s0" fill="white"/><mask id="s1" fill="white"><use xlink:href="#s0"/></mask><path d="M1 1" stroke-width="6" stroke="#066938" mask="url(#s1)"/></g>
<defs><clipPath id="c"><rect width="512" height="512" fill="white"/></clipPath><path id="s0" d="M0 0Z"/></defs>`),
    'T',
  )
  assert.equal(viewBox, '0 0 512 512')
  assert.equal(
    jsx,
    '<G clipPath={`url(#p0-${uid})`}><Path d="M0 0Z" fill="white" /><Mask id={`p1-${uid}`}><Path d="M0 0Z" fill="white" /></Mask>' +
      '<Path d="M1 1" strokeWidth="6" stroke="#066938" mask={`url(#p1-${uid})`} /></G>' +
      '<Defs><ClipPath id={`p0-${uid}`}><Rect width="512" height="512" fill="white" /></ClipPath></Defs>',
  )
})

test('anything it cannot carry throws, rather than drawing a wrong profile', () => {
  assert.throws(() => convert(svg('<text x="0"/>'), 'T'), /no react-native-svg counterpart/)
  assert.throws(() => convert(svg('<path filter="x" d="M0 0"/>'), 'T'), /not carried/)
  assert.throws(() => convert(svg('<use xlink:href="#nope"/>'), 'T'), /points at/)
  assert.throws(() => convert(svg('<g mask="url(#nope)"></g>'), 'T'), /points at nothing/)
  assert.throws(() => convert(svg('<g><path d="M0 0"/>'), 'T'), /never closed/)
  assert.throws(() => convert('<svg width="1"></svg>', 'T'), /viewBox/)
})

test('the four variants are drawn, none with a static id', () => {
  const out = render(read)
  for (const [profile] of PROFILES) assert.ok(out.includes(`'${profile}': { viewBox: '0 0 512 512'`), profile)
  assert.doesNotMatch(out, /id="/)
  assert.doesNotMatch(out, /url\(#[a-z]+\d*_/)
})

test("the committed registry is this generator's output for the raw exports", () => {
  assert.equal(readFileSync(join(import.meta.dirname, '../src/ProfileIllustration/registry.tsx'), 'utf8'), render(read))
})
