/*
  INTERNAL — the two cues of the live conversation (ADR-0255): one that says
  « you are live », one that closes. Synthesised, not files: a few oscillators,
  a filter and an envelope weigh nothing and cannot drift from the motion they
  mark.

  Safari only lets an AudioContext sound if it was opened (or resumed) inside a
  user's gesture. The cue that matters is played LATER — when the phase reaches
  `listening` — so the context is opened at the gesture that asked for the
  conversation (`TolbiAiComposer`'s entry, or any press on the screen) and
  reused. One context for the whole package.

  EXPLORATION (2 Dec.), fourth round: from the « bloom » direction (an airy
  shimmer opening into a soft chord, in the manner of Gemini Live) the owner
  kept G3, the ample one; five variants of it now — the reference, shorter,
  warmer, with a glass veil, a breath. Listened to in the story « Sons du
  direct ». The one chosen stays, the others go.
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

export type LiveCueTrack = 'wide' | 'wideShort' | 'wideWarm' | 'wideGlass' | 'wideBreath'
export const LIVE_CUE_TRACKS: { value: LiveCueTrack, label: string }[] = [
  { value: 'wide', label: 'G3 · Éclosion ample (repère)' },
  { value: 'wideShort', label: 'G3a · Plus courte' },
  { value: 'wideWarm', label: 'G3b · Plus chaude, plus grave' },
  { value: 'wideGlass', label: 'G3c · Avec un voile de verre' },
  { value: 'wideBreath', label: 'G3d · Respiration' },
]
/** The track the screen plays until one is chosen. */
export const LIVE_CUE_DEFAULT: LiveCueTrack = 'wideWarm'

type Kind = 'in' | 'out'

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
  0.6 s) mixed low. The assistants' cues all sit in a little space; a dry sine
  reads as a test tone.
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

/* The air every bloom starts from: band-passed noise sweeping up (in) or down (out). */
function air(c: BaseAudioContext, out: AudioNode, t: number, kind: Kind, o: { from: number, to: number, q: number, peak: number, rise: number, fall: number, len: number }) {
  const n = c.createBufferSource()
  const nb = c.createBuffer(1, Math.ceil(c.sampleRate * (o.len + 0.2)), c.sampleRate)
  const nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
  n.buffer = nb
  const nf = c.createBiquadFilter(); nf.type = 'bandpass'; nf.Q.value = o.q
  const [f0, f1] = kind === 'in' ? [o.from, o.to] : [o.to, o.from]
  nf.frequency.setValueAtTime(f0, t); nf.frequency.exponentialRampToValueAtTime(f1, t + o.len)
  const ng = c.createGain(); envelope(ng, t, o.peak, kind === 'in' ? o.rise : 0.02, 0.04, kind === 'in' ? o.fall : o.rise + o.fall)
  n.connect(nf).connect(ng).connect(out); n.start(t); n.stop(t + o.len + 0.2)
}

/** A chord's voice: a sine, optionally detuned against a twin, optionally glassy (an FM partial). */
function voice(c: BaseAudioContext, out: AudioNode, s: number, hz: number, peak: number, attack: number, hold: number, release: number, opts: { detune?: number, glass?: boolean } = {}) {
  const g = c.createGain(); envelope(g, s, peak, attack, hold, release)
  g.connect(out)
  const end = s + attack + hold + release + 0.1
  const twins = opts.detune ? [-opts.detune, opts.detune] : [0]
  for (const cents of twins) {
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = hz; o.detune.value = cents
    if (opts.glass) {
      const m = c.createOscillator(); m.type = 'sine'; m.frequency.value = hz * 3.01
      const idx = c.createGain(); idx.gain.setValueAtTime(hz * 0.9, s); idx.gain.exponentialRampToValueAtTime(hz * 0.01, s + attack + hold + release * 0.5)
      m.connect(idx).connect(o.frequency); m.start(s); m.stop(end)
    }
    const tg = c.createGain(); tg.gain.value = 1 / twins.length
    o.connect(tg).connect(g); o.start(s); o.stop(end)
  }
}

interface WideShape {
  /** Seconds from the start of the air to the chord's first voice (in). */
  open: number
  /** The breath before the chord. Absent: the chord alone (G3b, the owner: no « pshh »). */
  air?: { from: number, to: number, q: number, peak: number, rise: number, fall: number, len: number, lowpass?: boolean }
  chord: number[]
  chordPeak: number
  spread: number
  attack: number
  release: number
  sinkFrom: number
  sinkTo: number
  glass?: number[]
}

/* The ample bloom, as a shape: a breath that takes its time and opens into a
   chord in the middle register; out, a long exhale while a low tone sinks a
   fourth under the fading chord. Each variant only moves its numbers. */
function wideBloom(c: BaseAudioContext, out: AudioNode, t: number, kind: Kind, w: WideShape) {
  if (w.air?.lowpass) breathAir(c, out, t, kind, w.air)
  else if (w.air) air(c, out, t, kind, w.air)
  w.chord.forEach((hz, i) => {
    const s = kind === 'in' ? t + w.open + i * w.spread : t + i * 0.02
    voice(c, out, s, hz, kind === 'in' ? w.chordPeak : w.chordPeak * 0.55, kind === 'in' ? w.attack : 0.02, w.attack * 0.75, kind === 'in' ? w.release : w.release * 0.95, { detune: 4 })
  })
  for (const [i, hz] of (w.glass ?? []).entries()) {
    const s = kind === 'in' ? t + w.open + 0.06 + i * 0.05 : t + 0.01 + i * 0.04
    voice(c, out, s, hz, w.chordPeak * 0.55, 0.01, 0.03, w.release * 0.8, { glass: true, detune: 5 })
  }
  if (kind === 'out') {
    const o = c.createOscillator(); o.type = 'sine'
    o.frequency.setValueAtTime(w.sinkFrom, t); o.frequency.exponentialRampToValueAtTime(w.sinkTo, t + w.release * 1.1)
    const g = c.createGain(); envelope(g, t, w.chordPeak * 0.95, 0.02, w.release * 0.2, w.release)
    o.connect(g).connect(out); o.start(t); o.stop(t + w.release * 1.4)
  }
}

/** A breath rather than a hiss: low-passed noise opening (inhale) or closing (exhale). */
function breathAir(c: BaseAudioContext, out: AudioNode, t: number, kind: Kind, o: NonNullable<WideShape['air']>) {
  const n = c.createBufferSource()
  const nb = c.createBuffer(1, Math.ceil(c.sampleRate * (o.len + 0.2)), c.sampleRate)
  const nd = nb.getChannelData(0)
  // pink-ish: a running average softens the hiss into breath
  let last = 0
  for (let i = 0; i < nd.length; i++) { last = 0.82 * last + 0.18 * (Math.random() * 2 - 1); nd[i] = last * 3 }
  n.buffer = nb
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = o.q
  const [f0, f1] = kind === 'in' ? [o.from, o.to] : [o.to, o.from]
  lp.frequency.setValueAtTime(f0, t); lp.frequency.exponentialRampToValueAtTime(f1, t + o.len)
  const g = c.createGain(); envelope(g, t, o.peak, kind === 'in' ? o.rise : 0.04, 0.04, kind === 'in' ? o.fall : o.rise + o.fall)
  n.connect(lp).connect(g).connect(out); n.start(t); n.stop(t + o.len + 0.2)
}

const WIDE: WideShape = {
  open: 0.24,
  air: { from: 600, to: 3200, q: 1.6, peak: 0.07, rise: 0.34, fall: 0.3, len: 0.6 },
  chord: [261.63, 392, 523.25, 587.33, 783.99], // C4 G4 C5 D5 G5 — add9
  chordPeak: 0.065, spread: 0.035, attack: 0.16, release: 0.42, sinkFrom: 261.63, sinkTo: 196,
}

const SHAPES: Record<LiveCueTrack, WideShape> = {
  /* G3 — the reference. */
  wide: WIDE,
  /* G3a — the same breath, tightened to about 0.6 s: a sound heard every
     conversation should not ask for its whole second. */
  wideShort: {
    ...WIDE,
    open: 0.14,
    air: { ...WIDE.air!, rise: 0.2, fall: 0.18, len: 0.38 },
    spread: 0.025, attack: 0.1, release: 0.3,
  },
  /* G3b — an octave down and darker: the air low-passed lower, the chord in the
     low-middle register, the sinking tone a fifth deeper. */
  wideWarm: {
    ...WIDE,
    /* No breath at all: the owner heard it as a « pshh » and wanted it pure. The
       chord itself swells instead, starting at once with a slower attack. */
    air: undefined,
    open: 0.02,
    attack: 0.22,
    chord: [130.81, 196, 261.63, 293.66, 392], // C3 G3 C4 D4 G4
    chordPeak: 0.075, sinkFrom: 130.81, sinkTo: 98,
  },
  /* G3c — G3 with a thin glass veil on top (G2's struck partials) — a clear
     edge so the chord does not stay all middle. */
  wideGlass: { ...WIDE, glass: [1046.5, 1567.98] },
  /* G3d — a breath, not a hiss: low-passed, softened noise that opens like an
     inhale (in) and closes like an exhale (out); the chord drops its third
     (C G D — a sus2, neither happy nor sad, an instrument rather than a mood). */
  wideBreath: {
    ...WIDE,
    air: { from: 350, to: 2600, q: 0.7, peak: 0.09, rise: 0.36, fall: 0.3, len: 0.62, lowpass: true },
    chord: [261.63, 392, 587.33, 783.99],
    chordPeak: 0.07,
  },
}

const TRACKS: Record<LiveCueTrack, (c: BaseAudioContext, out: AudioNode, t: number, kind: Kind) => void> =
  Object.fromEntries(Object.entries(SHAPES).map(([k, w]) => [k, (c: BaseAudioContext, out: AudioNode, t: number, kind: Kind) => wideBloom(c, out, t, kind, w)])) as Record<LiveCueTrack, (c: BaseAudioContext, out: AudioNode, t: number, kind: Kind) => void>

/** Plays a cue. A context opened in this very gesture may still be resuming: it waits for it. */
export function playLiveCue(kind: Kind, track: LiveCueTrack = LIVE_CUE_DEFAULT) {
  const c = ctx
  if (!c) return
  const go = () => {
    const out = c.createGain()
    out.gain.value = 1.4
    out.connect(c.destination)
    TRACKS[track](c, room(c, out), c.currentTime + 0.01, kind)
  }
  if (c.state === 'running') go()
  else void c.resume().then(go).catch(() => {})
}

/** Draws a cue into any context — an `OfflineAudioContext` to measure or export it. */
export function renderLiveCue(c: BaseAudioContext, out: AudioNode, kind: Kind, track: LiveCueTrack) {
  TRACKS[track](c, room(c, out), 0.01, kind)
}
