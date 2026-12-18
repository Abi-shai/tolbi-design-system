import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { convert, readManifest, render } from './generate-flags.mjs'

const require = createRequire(import.meta.url)
const SRC = join(dirname(require.resolve('country-flag-icons/package.json')), '3x2')
const MANIFEST = join(import.meta.dirname, '../../tokens/flags.manifest.txt')

test('a drawing converts element by element, nesting and attributes kept', () => {
  const { viewBox, jsx } = convert('<svg xmlns="x" viewBox="0 0 3 2"><path fill="#FFF" d="M0 0h3v2H0z"/><g fill="none" stroke-width="2"><circle cx="1" cy="1" r=".5"/></g></svg>', 'T')
  assert.equal(viewBox, '0 0 3 2')
  assert.equal(jsx, '<Path fill="#FFF" d="M0 0h3v2H0z" /><G fill="none" strokeWidth="2"><Circle cx="1" cy="1" r=".5" /></G>')
})

test('a class names a style no drawing ships: it is dropped, nothing else is', () => {
  assert.equal(convert('<svg viewBox="0 0 1 1"><path class="st1" d="M0 0"/></svg>', 'T').jsx, '<Path d="M0 0" />')
})

test('anything it cannot carry throws, rather than drawing a wrong flag', () => {
  assert.throws(() => convert('<svg viewBox="0 0 1 1"><text>A</text></svg>', 'T'), /no react-native-svg counterpart/)
  assert.throws(() => convert('<svg viewBox="0 0 1 1"><path transform="x" d="M0 0"/></svg>', 'T'), /not carried/)
  assert.throws(() => convert('<svg viewBox="0 0 1 1"><path id="a" d="M0 0"/></svg>', 'T'), /carries an id/)
  assert.throws(() => convert('<svg viewBox="0 0 1 1"><g><path d="M0 0"/></svg>', 'T'), /never closed/)
  assert.throws(() => convert('<svg><path d="M0 0"/></svg>', 'T'), /no viewBox/)
})

test('the manifest is ISO alpha-2, without repeats', () => {
  assert.throws(() => readManifest('SN\nSN\n'), /repeats SN/)
  assert.throws(() => readManifest('SEN\n'), /Not ISO/)
  assert.deepEqual(readManifest('# c\nSN\n\nCI\n'), ['CI', 'SN'])
})

test('the committed registry is this generator\'s output for the shared manifest', () => {
  const codes = readManifest(readFileSync(MANIFEST, 'utf8'))
  const expected = render(codes, (c) => readFileSync(join(SRC, `${c}.svg`), 'utf8'))
  assert.equal(readFileSync(join(import.meta.dirname, '../src/Flag/registry.tsx'), 'utf8'), expected)
})
