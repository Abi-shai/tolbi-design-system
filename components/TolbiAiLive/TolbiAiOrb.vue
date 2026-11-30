<script setup lang="ts">
/*
  INTERNAL — the live conversation's sign, drawn by a fragment shader. Not
  exported: one consumer, so it stays a piece of `TolbiAiLive` (ADR-0049's call,
  and the company of `SideNavList`, `MapZoomGauge`, `ChartLegendMark`).

  It departs from the charter (no gradient, no glow) the way ADR-0063, ADR-0068
  and ADR-0236 did, and like them it is an accepted exception, named as one.

  Raw WebGL, no library: one fragment shader on one quad — no scene, no camera,
  no geometry — and ADR-0006 says the package ships no rendering engine.

  What it is NOT free to invent is the grammar — that is measured, off the
  reference (Elia, « Voice Agent Orb », 30 fps, 325 frames):

    phase        body (mean)        halo
    ready        266 px             ~ none
    listening    285 px  (+7 %)     up to 1.26 x the body
    thinking     251 px  (-12 %)    none
    speaking     282 px             1.16 x

  So: the BODY says who has the floor, the HALO says the level, and « thinking »
  is the one phase that shrinks — the sign steps back while it works.

  The inks are read off the cascade, never imported: `no-token-js-import` allows
  only `easing` and `cubicBezier` from ./tokens/js (ADR-0019/0032), and reading
  the computed value is what keeps a theme switch working.
*/
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

export type OrbPhase = 'connecting' | 'ready' | 'listening' | 'thinking' | 'speaking'
export type OrbHalo = 'glow' | 'marks' | 'none'

const props = withDefaults(defineProps<{
  phase?: OrbPhase
  /** 0 to 1 — the microphone's level, or the voice's while it speaks. */
  level?: number
  /** The drawn box, in px. The body sits well inside it, so the halo has room. */
  size?: number
  halo?: OrbHalo
  muted?: boolean
}>(), { phase: 'ready', level: 0, size: 260, halo: 'glow', muted: false })

const host = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)

/* The measured grammar, as numbers. */
const BODY: Record<OrbPhase, number> = {
  /* Connecting: the sign is there but has nothing to say yet — smaller than at
     rest and barely moving. It is not thinking: thinking withdraws from
     something, this has not begun. */
  connecting: 0.9,
  ready: 1,
  listening: 1.07,
  thinking: 0.88,
  speaking: 1.06,
}
const SPEED: Record<OrbPhase, number> = {
  connecting: 0.12,
  ready: 0.25,
  listening: 0.55,
  thinking: 0.18,
  speaking: 1,
}

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
uniform vec2  uRes;
uniform float uTime;
uniform float uLevel;
uniform float uBody;
uniform float uSpeed;
uniform float uHalo;
uniform float uMarks;
uniform float uMuted;
uniform float uGroundDark;
uniform float uBulge;
/* Up to four rings in flight. Age in seconds, -1 for an empty slot. */
uniform float uRingAge[4];
uniform float uRingAmp[4];
uniform vec3  uDeep;
uniform vec3  uBase;
uniform vec3  uLight;
uniform vec3  uPale;
uniform vec3  uSpark;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
  return v;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  float r = length(p);
  float R = 0.30 * uBody * (1.0 + 0.04 * uLevel);
  float t = uTime * uSpeed;

  /* The silhouette is never a circle. Measured on the reference, it runs
     4-6 % peak-to-peak at rest and bosses to 8.7 %, then 19.4 %, on exactly the
     frames where a ring is born: the deformation and the emission are one event.
     So the body is a membrane — it swells, and sheds a wave. */
  float a1 = atan(p.y, p.x);
  float bump = fbm(vec2(cos(a1), sin(a1)) * 2.4 + vec2(uTime * 0.21, 3.7));
  float amp = 0.025 + 0.085 * uBulge;
  float Rd = R * (1.0 + (bump - 0.5) * 2.0 * amp);

  /* Domain-warped field, twice — the body is a thing in motion, not a gradient fill.
     The second, slower warp is what makes it swirl rather than boil. */
  vec2 q = p * 2.6;
  vec2 w1 = vec2(fbm(q + vec2(0.0, t * 0.22)), fbm(q + vec2(5.2, -t * 0.18)));
  vec2 w2 = vec2(fbm(q * 0.6 + 1.9 * w1 + vec2(1.7, t * 0.07)),
                 fbm(q * 0.6 + 1.9 * w1 + vec2(8.3, -t * 0.05)));
  float f = fbm(q + 2.4 * w2 + vec2(t * 0.09, 0.0));
  /* The field is flat without a contrast curve — measured on the first render. */
  f = clamp((f - 0.34) * 2.1 + 0.46, 0.0, 1.0);

  vec3 col = mix(uDeep, uBase, smoothstep(0.05, 0.45, f));
  col = mix(col, uLight, smoothstep(0.40, 0.76, f));
  /* The pale ink held 0.85 of the bright lobes, so anything mixed in after it
     landed on near-white and vanished — which is why the first render had no
     yellow at all. It keeps the highlights and leaves the spark room. */
  col = mix(col, uPale, smoothstep(0.74, 1.00, f) * 0.60);

  /* A body, not a disc: a lambert off an upper-left key, plus a rim. */
  float nr = r / max(Rd, 0.0001);
  float z = sqrt(max(0.0, 1.0 - nr * nr));
  vec3 n = normalize(vec3(p / max(Rd, 0.0001), z));
  float key = max(0.0, dot(n, normalize(vec3(-0.45, 0.6, 0.72))));
  col *= 0.48 + 0.72 * key;
  col += uPale * 0.30 * pow(key, 14.0);
  col += uLight * 0.14 * pow(1.0 - z, 3.0);

  /* The spark rides its OWN channel, laid after the shading — on the field's own
     bright lobes it was painting yellow onto near-white. It is a streak that
     crosses the body when the voice is loud, never a tint of the ground. */
  float s = fbm(q * 1.35 + 3.0 * w2 + vec2(-t * 0.14, 4.1));
  col = mix(col, uSpark, smoothstep(0.50, 0.76, s) * (0.04 + 0.62 * uLevel) * (0.35 + 0.65 * key));

  float edge = 2.2 / min(uRes.x, uRes.y);
  float body = 1.0 - smoothstep(Rd - edge, Rd + edge, r);

  /* The halo IS the level. Two forms: a continuous glow, or discrete marks.
     Measured on the reference it reaches 1.26 x the body; a green glow on white
     needs its own alpha to read at all, so it is not a free 10 %. */
  /* Measured on the reference, the halo is TWO things, and only one of them
     moves:

       - a soft cast that is always there — 10 % of the way off the ground at the
         body's edge, 1 % by 0.4 R — the « shadow behind »;
       - rings EMITTED on a loud syllable, each born at the body's edge and
         travelling out at 0.21 R per second, gone in 1.6 s. They die at 1.33 R,
         which is the 1.26 x « halo » the first pass measured: it was the wave at
         the end of its run, not a glow pulsing in place.
  */
  float outside = step(Rd, r);
  float veil = exp(-(r - Rd) * 19.0) * outside * (0.42 + 0.58 * uLevel);

  float wave = 0.0;
  for (int i = 0; i < 4; i++) {
    float age = uRingAge[i];
    if (age < 0.0) continue;
    float rad = R * (1.0 + 0.21 * age);
    float amp = uRingAmp[i] * max(0.0, 1.0 - age / 1.6);
    float dd = r - rad;
    wave += amp * exp(-dd * dd * 2600.0);
  }
  wave *= outside;

  if (uMarks > 0.5) {
    /* The same emission, told in discrete marks — the form the charter can hold. */
    float a0 = atan(p.y, p.x);
    float teeth = abs(fract(a0 / 6.2831853 * 40.0) - 0.5) * 2.0;
    wave *= smoothstep(0.30, 0.88, teeth);
    veil *= 0.45;
  }

  float ring = (veil * 0.26 + wave * 0.85) * uHalo;

  /* A translucent green went the wrong way against its ground: dark enough to
     read on near-black, far too light on white. The halo takes whichever brand
     step moves AWAY from the ground — the on-colour rule, applied to a glow. */
  vec3 haloInk = mix(uDeep, uLight, uGroundDark);

  /* The buffer is NOT premultiplied, so the colour must stay the colour and the
     coverage must stay in the alpha. Scaling both by the coverage washed the halo to
     grey on white — the green was being multiplied in twice. */
  float wb = body;
  float wh = ring * (uMarks > 0.5 ? 0.90 : 0.80);
  float a = clamp(wb + wh, 0.0, 1.0) * mix(1.0, 0.45, uMuted);
  vec3 rgb = (col * wb + haloInk * wh) / max(wb + wh, 0.0001);
  gl_FragColor = vec4(rgb, a);
}
`

let gl: WebGLRenderingContext | null = null
let prog: WebGLProgram | null = null
let raf = 0
let t0 = 0
const u: Record<string, WebGLUniformLocation | null> = {}
/** The level is eased so a spiky microphone does not make the sign jitter. */
let shownLevel = 0
let still = false
let sinceRead = 0
let prevLevel = 0
let lastFrame = 0
let sinceBirth = 9
let bulge = 0
/* Four slots, oldest overwritten — a wave in flight, as the reference emits them. */
const ringAge = new Float32Array([-1, -1, -1, -1])
const ringAmp = new Float32Array([0, 0, 0, 0])

function ink(name: string): [number, number, number] {
  const el = host.value
  if (!el) return [0, 0, 0]
  const raw = getComputedStyle(el).getPropertyValue(name).trim()
  const m = /^#([0-9a-f]{6})$/i.exec(raw)
  if (m) {
    const n = parseInt(m[1], 16)
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
  }
  const rgb = /rgba?\(([^)]+)\)/.exec(raw)
  if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean).map(Number)
    return [parts[0] / 255, parts[1] / 255, parts[2] / 255]
  }
  return [0, 0, 0]
}

function compile(src: string, type: number) {
  const s = gl!.createShader(type)!
  gl!.shaderSource(s, src)
  gl!.compileShader(s)
  if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) throw new Error(gl!.getShaderInfoLog(s) || 'shader')
  return s
}

function resize() {
  const c = canvas.value
  if (!c || !gl) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const px = Math.round(props.size * dpr)
  if (c.width !== px || c.height !== px) {
    c.width = px
    c.height = px
    gl.viewport(0, 0, px, px)
  }
}

function frame(now: number) {
  if (!gl || !prog) return
  if (!t0) t0 = now
  const t = still ? 2.4 : (now - t0) / 1000

  const dt = lastFrame ? Math.min(0.1, (now - lastFrame) / 1000) : 0.016
  lastFrame = now

  const target = props.muted ? 0 : Math.max(0, Math.min(1, props.level))
  shownLevel += (target - shownLevel) * (still ? 1 : 0.16)

  /* A ring is born on a syllable's ONSET, not on a loud frame — otherwise a long
     vowel emits a wall of rings instead of one. */
  sinceBirth += dt
  const onset = shownLevel > 0.34 && shownLevel - prevLevel > 0.045 && sinceBirth > 0.24
  if (onset && !still && props.halo !== 'none') {
    let slot = 0
    for (let i = 1; i < 4; i++) if (ringAge[i] > ringAge[slot]) slot = i
    ringAge[slot] = 0
    ringAmp[slot] = 0.55 + 0.45 * shownLevel
    bulge = 1
    sinceBirth = 0
  }
  /* The swell decays faster than the ring it shed. */
  bulge = Math.max(0, bulge - dt / 0.42)
  prevLevel = shownLevel
  for (let i = 0; i < 4; i++) {
    if (ringAge[i] < 0) continue
    ringAge[i] += still ? 0 : dt
    if (ringAge[i] > 1.6) { ringAge[i] = -1; ringAmp[i] = 0 }
  }
  gl.uniform1f(u.uBulge!, bulge)
  gl.uniform1fv(u.uRingAge!, ringAge)
  gl.uniform1fv(u.uRingAmp!, ringAmp)

  resize()
  gl.uniform2f(u.uRes!, canvas.value!.width, canvas.value!.height)
  gl.uniform1f(u.uTime!, t)
  gl.uniform1f(u.uLevel!, shownLevel)
  gl.uniform1f(u.uBody!, BODY[props.phase])
  gl.uniform1f(u.uSpeed!, SPEED[props.phase])
  gl.uniform1f(
    u.uHalo!,
    props.halo === 'none' || props.phase === 'connecting' ? 0 : props.phase === 'thinking' ? 0.2 : 1,
  )
  gl.uniform1f(u.uMarks!, props.halo === 'marks' ? 1 : 0)
  gl.uniform1f(u.uMuted!, props.muted ? 1 : 0)
  /* A theme switch changes the computed value, not the declaration, and nothing
     tells the canvas — so it looks again, cheaply. */
  if (++sinceRead > 15) { sinceRead = 0; readInks() }
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

  if (!still) raf = requestAnimationFrame(frame)
}

function readInks() {
  if (!gl || !prog) return
  gl.useProgram(prog)
  /* The sign's inks are categorical — « this one is Tolbi green » — not roles,
     so they bind to primitives, exactly as TolbiAiSpark's do (ADR-0010's
     categorical clause, ADR-0056). They are READ from the cascade rather than
     imported, so a theme switch still reaches them (ADR-0019). */
  /* token-lint-disable-next-line no-raw-primitive — artwork ink, categorical (ADR-0010, ADR-0056) */
  gl.uniform3fv(u.uDeep!, ink('--ds-color-brand-700'))
  /* token-lint-disable-next-line no-raw-primitive — artwork ink, categorical (ADR-0010, ADR-0056) */
  gl.uniform3fv(u.uBase!, ink('--ds-color-brand-500'))
  /* token-lint-disable-next-line no-raw-primitive — artwork ink, categorical (ADR-0010, ADR-0056) */
  gl.uniform3fv(u.uLight!, ink('--ds-color-brand-300'))
  /* token-lint-disable-next-line no-raw-primitive — artwork ink, categorical (ADR-0010, ADR-0056) */
  gl.uniform3fv(u.uPale!, ink('--ds-color-brand-100'))
  /* token-lint-disable-next-line no-raw-primitive — artwork ink, categorical (ADR-0010, ADR-0056) */
  gl.uniform3fv(u.uSpark!, ink('--ds-color-accent-400'))
  /* Which way the halo has to travel depends on what it sits on. */
  const [r, g, b] = ink('--ds-bg-default')
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
  gl.uniform1f(u.uGroundDark!, lum < 0.5 ? 1 : 0)
}

onMounted(() => {
  const c = canvas.value!
  gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true, preserveDrawingBuffer: true })
  if (!gl) return
  prog = gl.createProgram()!
  gl.attachShader(prog, compile(VERT, gl.VERTEX_SHADER))
  gl.attachShader(prog, compile(FRAG, gl.FRAGMENT_SHADER))
  gl.linkProgram(prog)
  gl.useProgram(prog)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'aPos')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  for (const n of ['uRes', 'uTime', 'uLevel', 'uBody', 'uSpeed', 'uHalo', 'uMarks', 'uMuted', 'uGroundDark', 'uBulge', 'uDeep', 'uBase', 'uLight', 'uPale', 'uSpark'])
    u[n] = gl.getUniformLocation(prog, n)
  u.uRingAge = gl.getUniformLocation(prog, 'uRingAge[0]')
  u.uRingAmp = gl.getUniformLocation(prog, 'uRingAmp[0]')

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(0, 0, 0, 0)

  readInks()

  /* WAAPI and a canvas are both outside motion.css's reach, so the sign asks
     itself — ADR-0068's rule. Still, it still draws: a frozen field is legible. */
  still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  raf = requestAnimationFrame(frame)
})

/* A theme switch changes the computed value, not the declaration — re-read it. */
watch(() => [props.phase, props.halo], () => readInks())

onBeforeUnmount(() => cancelAnimationFrame(raf))

defineExpose({ readInks })
</script>

<template>
  <div ref="host" class="orb" :style="{ width: `${size}px`, height: `${size}px` }">
    <canvas ref="canvas" class="orb__canvas" aria-hidden="true" />
  </div>
</template>

<style scoped>
.orb {
  display: grid;
  place-items: center;
  flex: none;
}

.orb__canvas {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
