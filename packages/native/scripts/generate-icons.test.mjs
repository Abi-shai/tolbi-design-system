import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { toJsx, readManifest, render } from './generate-icons.mjs'

const require = createRequire(import.meta.url)
const LUCIDE = join(dirname(require.resolve('lucide-static/package.json')), 'icons')
const MANIFEST = join(import.meta.dirname, '../../tokens/icons.manifest.txt')

test('a shape converts, attributes camelCased, digits kept', () => {
  assert.equal(toJsx('<line x1="12" x2="12" y1="8" y2="12" />', 't'), '<Line x1="12" x2="12" y1="8" y2="12" />')
  assert.equal(toJsx('<path stroke-width="1" d="M0 0" />', 't'), '<Path strokeWidth="1" d="M0 0" />')
})

test('currentColor becomes the icon\'s ink — React Native has no currentColor', () => {
  assert.equal(toJsx('<circle cx="1" cy="1" r=".5" fill="currentColor" />', 't'), '<Circle cx="1" cy="1" r=".5" fill={color} />')
})

test('an element it does not know throws, rather than being dropped', () => {
  assert.throws(() => toJsx('<text x="1">A</text>', 't'), /cannot read/)
  assert.throws(() => toJsx('<g transform="x" />', 't'), /no react-native-svg counterpart/)
})

test('a duplicate in the manifest throws', () => {
  assert.throws(() => readManifest('house\n# c\nhouse\n'), /duplicate/)
  assert.deepEqual(readManifest('b\n\n# c\na\n'), ['a', 'b'])
})

test('the committed registry is this generator\'s output for the shared manifest', () => {
  const names = readManifest(readFileSync(MANIFEST, 'utf8'))
  const expected = render(names, (n) => readFileSync(join(LUCIDE, `${n}.svg`), 'utf8'))
  assert.equal(readFileSync(join(import.meta.dirname, '../src/Icon/registry.tsx'), 'utf8'), expected)
})
