/**
 * Carries the tokens into the native kit (ADR-0264 §1: each kit ships its own copy;
 * `@abi-shai/tolbi-tokens` is never published).
 *
 *   node scripts/copy-tokens.mjs                 dist → src/tokens/ (before typecheck, tests, bob)
 *   node scripts/copy-tokens.mjs --declarations  src/tokens/*.d.ts → lib/typescript/…/tokens/
 *
 * The files are copied, not regenerated: `native.js` is what `npm run tokens` wrote from
 * `packages/tokens/src`, and the web kit ships the same bytes as `./tokens/native`. It re-exports
 * the platform-neutral pieces (chart palettes, easing functions) from `./index.js`, so that file
 * comes too. `tsc` never copies a hand-written `.d.ts` into its output, which is why the second
 * mode exists: without it every consumer would lose the token types.
 */
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, '../tokens/dist')
const SRC = join(ROOT, 'src/tokens')
const FILES = ['native.js', 'native.d.ts', 'index.js', 'index.d.ts']

if (process.argv.includes('--declarations')) {
  for (const flavour of ['module', 'commonjs']) {
    const out = join(ROOT, `lib/typescript/${flavour}/src/tokens`)
    mkdirSync(out, { recursive: true })
    for (const f of FILES.filter((f) => f.endsWith('.d.ts'))) copyFileSync(join(SRC, f), join(out, f))
  }
} else {
  const missing = FILES.filter((f) => !existsSync(join(DIST, f)))
  if (missing.length) throw new Error(`copy-tokens: ${missing.join(', ')} missing from packages/tokens/dist — run \`npm run tokens\` at the root first`)
  mkdirSync(SRC, { recursive: true })
  for (const f of FILES) copyFileSync(join(DIST, f), join(SRC, f))
}
