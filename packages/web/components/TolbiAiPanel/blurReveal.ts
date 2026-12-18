import { readDuration } from '../../composables/cssTime'

/**
 * Words resolve out of a blur, in reading order — the live caption's arrival
 * (ADR-0252) laid over text that is already whole (ADR-0255). Internal: the
 * thread paces it (`delay`, `step`) so what arrives together is one cascade.
 *
 * Every text node under `box` is swapped for a run of spans, one per word,
 * each animated from blurred and transparent to sharp; once the last one has
 * landed the original text nodes are put back, the very same objects, so the
 * framework that owns them never sees a change. The words are in the DOM from
 * the first frame: only their sight is staged.
 *
 * Returns a promise that settles when the text is back as it was.
 */
export function blurReveal(box: HTMLElement, options: { spread?: number, delay?: number, step?: number } = {}): Promise<void> {
  if (typeof box.animate !== 'function') return Promise.resolve()
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve()

  const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
  const texts: Text[] = []
  while (walker.nextNode()) {
    const t = walker.currentNode as Text
    if (t.data.trim()) texts.push(t)
  }
  const swaps: Array<[Text, HTMLSpanElement]> = []
  const spans: HTMLSpanElement[] = []
  for (const t of texts) {
    const run = document.createElement('span')
    for (const part of t.data.split(/(\s+)/)) {
      if (!part) continue
      if (/^\s+$/.test(part)) { run.append(part); continue }
      const w = document.createElement('span')
      w.textContent = part
      run.append(w)
      spans.push(w)
    }
    t.replaceWith(run)
    swaps.push([t, run])
  }
  if (!spans.length) return Promise.resolve()

  const root = document.documentElement
  const duration = readDuration(root, '--ds-motion-duration-considered')
  const easing = getComputedStyle(root).getPropertyValue('--ds-motion-easing-out').trim() || 'ease-out'
  /* The whole text resolves within a bounded spread, whatever its length: an
     answer that arrives whole is not made to wait at reading speed. */
  const spread = Math.min(options.spread ?? 900, spans.length * 32)
  const step = options.step ?? (spans.length > 1 ? spread / (spans.length - 1) : 0)
  const delay = options.delay ?? 0
  const runs = spans.map((w, i) => w.animate(
    [
      { opacity: 0, filter: 'blur(0.3em)' },
      { opacity: 1, filter: 'blur(0)' },
    ],
    { duration, delay: delay + i * step, easing, fill: 'backwards' },
  ))
  return Promise.all(runs.map((a) => a.finished.catch(() => undefined))).then(() => {
    for (const [t, run] of swaps) run.replaceWith(t)
  })
}
