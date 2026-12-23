import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { convert, readNames, render } from './generate-module-art.mjs'

const WEB = join(import.meta.dirname, '../../web/components/ModuleIcon')
const read = (p) => readFileSync(join(WEB, p), 'utf8')
const vue = (body, viewBox = '0 0 48 48') => `<template>\n  <svg viewBox="${viewBox}" fill="none" xmlns="x">\n${body}\n  </svg>\n</template>\n`

test('a drawing converts element by element; ids stay bound to the instance', () => {
  const { viewBox, jsx } = convert(
    vue('<mask :id="`m-${uid}`" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="8"><path d="M0 0" fill="#D9D9D9"/></mask><g :mask="`url(#m-${uid})`"><path d="M1 1" stroke-width="2" fill-opacity="0.3"/></g>', '0.15 1.57 48 48'),
    'T',
  )
  assert.equal(viewBox, '0.15 1.57 48 48')
  assert.equal(jsx, '<Mask id={`m-${uid}`} maskType="alpha" maskUnits="userSpaceOnUse" x="8"><Path d="M0 0" fill={ink(\'#D9D9D9\')} /></Mask><G mask={`url(#m-${uid})`}><Path d="M1 1" strokeWidth="2" fillOpacity="0.3" /></G>')
})

test('anything it cannot carry throws, rather than drawing a wrong module', () => {
  assert.throws(() => convert(vue('<text>A</text>'), 'T'), /no react-native-svg counterpart/)
  assert.throws(() => convert(vue('<path filter="x" d="M0 0"/>'), 'T'), /not carried/)
  assert.throws(() => convert(vue('<mask id="m"></mask>'), 'T'), /static/)
  assert.throws(() => convert(vue('<g :mask="url(#m)"></g>'), 'T'), /bound attribute/)
  assert.throws(() => convert(vue('<mask style="mask-type:luminance"></mask>'), 'T'), /style/)
  assert.throws(() => convert(vue('<g><path d="M0 0"/>'), 'T'), /never closed/)
  assert.throws(() => convert(vue('<path d="M0 0" fill="url(#g)"/>'), 'T'), /ink cannot read/)
  assert.throws(() => convert(vue('<path d="M0 0" stroke="#FFF"/>'), 'T'), /ink cannot read/)
})

test('every colour goes through the ink; none stays static', () => {
  const { jsx } = convert(vue('<path d="M0 0" fill="white" stroke="#066938"/><path d="M1 1" fill="none"/>'), 'T')
  assert.equal(jsx, '<Path d="M0 0" fill={ink(\'white\')} stroke={ink(\'#066938\')} /><Path d="M1 1" fill="none" />')
})

test('the names, the slugs and the aliases are read from the web registry', () => {
  const { names, aliases, illustration, logo } = readNames(read('registry.ts'))
  assert.ok(names.includes('Yield') && names.includes('Inset') && !names.includes('Financement'))
  assert.deepEqual(aliases, [['Financement', 'Finance']])
  assert.equal(illustration['Redd+'], 'redd-plus')
  assert.equal(logo.Finance, 'finance')
})

test("the committed registry is this generator's output for the web's artwork", () => {
  assert.equal(readFileSync(join(import.meta.dirname, '../src/ModuleIcon/registry.tsx'), 'utf8'), render(read))
})
