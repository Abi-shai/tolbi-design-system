/*
  INTERNAL — the two cues of the live conversation (ADR-0255): one that says
  « you are live », one that closes. Synthesised, not files: a few oscillators
  and an envelope weigh nothing and cannot drift from the motion they mark.

  The cue is a warm open chord (C3 G3 C4 D4 G4, an add9) that swells in over
  220ms and fades in a small room; closing, the chord falls away while a low
  tone sinks a fourth beneath it. No breath, no noise — the owner heard one as
  a « pshh » and wanted the chord pure.

  Safari only lets an AudioContext sound if it was opened (or resumed) inside a
  user's gesture. The cue that matters is played LATER — when the phase reaches
  `listening` — so the context is opened at the gesture that asked for the
  conversation (`TolbiAiComposer`'s entry, or any press on the screen) and
  reused. One context for the whole package.
*/

let ctx: AudioContext | null = null

function create(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!C) return null
  try { return new C() } catch { return null }
}

/** Opens (or resumes) the shared context. Call it inside a user's gesture. */
export function primeLiveSound() {
  ctx ??= create()
  if (ctx && ctx.state === 'suspended') void ctx.resume()
}

type Kind = 'in' | 'out'

/** The chord, low to high (Hz). */
const CHORD = [130.81, 196, 261.63, 293.66, 392]
/** Each voice's peak gain; the closing chord plays at a little over half. */
const PEAK = 0.075
/** Seconds between two voices entering, low to high. */
const SPREAD = 0.035
const ATTACK = 0.22
const RELEASE = 0.42
/** The closing tone's fall: C3 down to G2, a fourth. */
const SINK = [130.81, 98] as const

function envelope(g: GainNode, t: number, peak: number, attack: number, hold: number, release: number) {
  // Silent until its own start: a gain node is 1 by default, so a voice starting
  // before its envelope sounded at full level for that gap.
  g.gain.value = 0.0001
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + attack)
  g.gain.setValueAtTime(peak, t + attack + hold)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release)
}

/*
  A small room for every cue: a short synthesised impulse (decaying noise,
  0.6 s) mixed low. A dry sine reads as a test tone.
*/
const rooms = new WeakMap<BaseAudioContext, ConvolverNode>()
function room(c: BaseAudioContext, out: AudioNode): AudioNode {
  let conv = rooms.get(c)
  if (!conv) {
    conv = c.createConvolver()
    const len = Math.floor(c.sampleRate * 0.6)
    const b = c.createBuffer(2, len, c.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2)
    }
    conv.buffer = b
    rooms.set(c, conv)
  }
  const wet = c.createGain(); wet.gain.value = 0.22
  const bus = c.createGain()
  bus.connect(out)
  bus.connect(conv); conv.connect(wet).connect(out)
  return bus
}

/** A chord's voice: a sine against a twin detuned 4 cents, for warmth. */
function voice(c: BaseAudioContext, out: AudioNode, s: number, hz: number, peak: number, attack: number, hold: number, release: number) {
  const g = c.createGain(); envelope(g, s, peak, attack, hold, release)
  g.connect(out)
  const end = s + attack + hold + release + 0.1
  for (const cents of [-4, 4]) {
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = hz; o.detune.value = cents
    const half = c.createGain(); half.gain.value = 0.5
    o.connect(half).connect(g); o.start(s); o.stop(end)
  }
}

function cue(c: BaseAudioContext, out: AudioNode, t: number, kind: Kind) {
  CHORD.forEach((hz, i) => {
    if (kind === 'in') voice(c, out, t + i * SPREAD, hz, PEAK, ATTACK, ATTACK * 0.75, RELEASE)
    else voice(c, out, t + i * 0.02, hz, PEAK * 0.55, 0.02, ATTACK * 0.75, RELEASE * 0.95)
  })
  if (kind === 'out') {
    const o = c.createOscillator(); o.type = 'sine'
    o.frequency.setValueAtTime(SINK[0], t); o.frequency.exponentialRampToValueAtTime(SINK[1], t + RELEASE * 1.1)
    const g = c.createGain(); envelope(g, t, PEAK * 0.95, 0.02, RELEASE * 0.2, RELEASE)
    o.connect(g).connect(out); o.start(t); o.stop(t + RELEASE * 1.4)
  }
}

/** Plays a cue. A context opened in this very gesture may still be resuming: it waits for it. */
export function playLiveCue(kind: Kind) {
  const c = ctx
  if (!c) return
  const go = () => {
    const out = c.createGain()
    out.gain.value = 1.4
    out.connect(c.destination)
    cue(c, room(c, out), c.currentTime + 0.01, kind)
  }
  if (c.state === 'running') go()
  else void c.resume().then(go).catch(() => {})
}
