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
/**
 * What stands around the body (ADR-0255). `marks` — a fine crown of short
 * dashes held against the edge, following the voice; `rings` — waves the voice
 * emits, travelling away (opt-in, ADR-0252's); `none` — the body alone.
 */
export type OrbHalo = 'marks' | 'rings' | 'none'

const props = withDefaults(defineProps<{
  phase?: OrbPhase
  /** 0 to 1 — the microphone's level, or the voice's while it speaks. */
  level?: number
  /** The drawn box, in px. Whatever the halo, nothing it draws reaches the box's edge. */
  size?: number
  halo?: OrbHalo
  muted?: boolean
}>(), { phase: 'ready', level: 0, size: 260, halo: 'none', muted: false })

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
uniform float uSpin;
uniform float uHalo;
uniform float uMarks;
uniform float uRings;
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
  float R = 0.34 * uBody * (1.0 + 0.085 * uLevel);
  /* uTime is the FIELD's own clock, accumulated at the phase's speed on the JS
     side. Multiplying a wall clock by the speed teleported the whole fluid on
     every phase change — measured, one frame 7.8x the average change. */
  float t = uTime;

  /* The silhouette is never a circle. Measured on the reference, it runs
     4-6 % peak-to-peak at rest and bosses to 8.7 %, then 19.4 %, on exactly the
     frames where a ring is born: the deformation and the emission are one event.
     So the body is a membrane — it swells, and sheds a wave. */
  float a1 = atan(p.y, p.x);
  /* The sample point TURNS around the noise field instead of the field sliding
     under it: a body that breathes and rotates, not one that wanders. */
  float bump = fbm(vec2(cos(a1 + uSpin), sin(a1 + uSpin)) * 2.4 + 7.0);
  /* The membrane answers the voice, and ONLY the voice. The reference keeps a
     permanent 4-6 % wobble; ours returns to a true circle when nothing is
     heard, so the deformation reads as the voice rather than as a texture the
     sign happens to have. It settles rather than snaps — the level eases over
     90 ms and the swell decays over 420 ms. */
  float amp = 0.075 * uLevel + 0.075 * uBulge;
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
  /* The brand's yellow is the sign's second ink and it was being eaten twice:
     by a mask that only opened at the field's top end, and by the terminator.
     Wider streak, stronger gain, and only half-gated by the light. */
  /* Measured, the yellow was present on 3 frames in 14 and averaged 1.7 % of
     the body: the level was ENABLING it rather than amplifying it, and the mask
     only opened on a sliver of the field. It now has a floor — the brand's
     second ink is always in the sign — and the voice makes it swell. */
  float spark = smoothstep(0.34, 0.64, s) * (0.24 + 0.60 * uLevel) * (0.55 + 0.45 * key);
  col = mix(col, uSpark, spark);
  /* A touch of its own light where it is thickest, so it reads as an ink in the
     body rather than a tint laid on it. */
  col += uSpark * 0.14 * pow(spark, 2.0);

  float edge = 2.2 / min(uRes.x, uRes.y);
  float body = 1.0 - smoothstep(Rd - edge, Rd + edge, r);

  /* The halo IS the level. Two forms: a continuous glow, or discrete marks.
     Measured on the reference it reaches 1.26 x the body; a green glow on white
     needs its own alpha to read at all, so it is not a free 10 %. */
  /* The reference's halo was two things — a permanent soft cast and rings
     emitted on a syllable. **Only the rings are kept.** The cast filled the box
     with grey and crowded the panel; what has to be read is the voice, and the
     voice is already said twice, by the body's size and by its shape. So what
     sits outside the body is only what the voice just emitted.

     A ring is born at the body's edge, travels out at 0.21 R per second and is
     gone in 1.6 s, dying at 1.33 R. */
  float outside = step(Rd, r);

  /* ADR-0255: the waves are OPT-IN. Seen in a real conversation, a ring
     leaving the body read as the loudest thing on the panel and ran past the
     box, cut square at its edges. By default the body says the voice alone —
     its size, its shape — and what stands around it stays against it. */
  float wave = 0.0;
  for (int i = 0; i < 4; i++) {
    if (uRings < 0.5) break;
    float age = uRingAge[i];
    if (age < 0.0) continue;
    float u = age / 2.0;                      /* 0 at birth, 1 when it is gone */

    /* The departure has a pace. A ring leaves QUICKLY and then drifts to a
       stop — eased out, not linear — so the eye reads one gesture: the voice
       pushed, and what it pushed is going away. It ends at 1.34 R, which is
       where the reference's own rings died. */
    float travel = 1.0 - pow(1.0 - u, 2.6);
    float rad = Rd * (1.04 + 0.30 * travel);

    /* It HOLDS, then releases. Fading from the first frame made it a smudge
       leaving the body; staying whole for the first half and letting go at the
       end is what makes it an object that departs. */
    float amp = uRingAmp[i] * smoothstep(0.0, 0.10, age) * (1.0 - smoothstep(0.42, 1.0, u));

    /* And it softens as it goes — bounded, so it stays a ring to the end. */
    float spread = 2600.0 / (1.0 + 2.6 * u);
    float dd = r - rad;
    wave += amp * exp(-dd * dd * spread);
  }
  /* Even opted in, a wave never reaches the box: it lets go before the edge
     (ADR-0255). Unbounded, it ran past the canvas and was cut square. */
  wave *= outside * (1.0 - smoothstep(0.40, 0.47, r));

  /* The crown (ADR-0255): 44 short dashes, round-capped, 1.6 px wide, a narrow
     gap off the body's own deformed edge, at most 70 % ink. At rest they are dots; the voice draws each one
     out by its own amount, read off a field that turns with the body, so the
     crown answers the voice unevenly, as the membrane does. Their outer end is
     CLAMPED inside the box: the margin is short by construction, never by
     luck — the body's worst case plus the longest dash stays under 0.47. */
  float crown = 0.0;
  if (uMarks > 0.5) {
    float N = 44.0;
    float cell = floor((a1 + 3.14159265) / 6.2831853 * N);
    float th = (cell + 0.5) / N * 6.2831853 - 3.14159265;
    vec2 dir = vec2(cos(th), sin(th));
    float along = dot(p, dir);
    float across = abs(dot(p, vec2(-dir.y, dir.x)));
    float px1 = 1.0 / min(uRes.x, uRes.y);
    float hw = 0.8 * px1 * 2.0;
    float gap = 0.020;
    float local = noise(vec2(cos(th + uSpin * 1.6), sin(th + uSpin * 1.6)) * 3.1 + t * 0.9);
    float len = (0.026 * uLevel + 0.010 * uBulge) * (0.25 + 0.75 * local);
    float r0 = Rd + gap;
    float r1 = min(r0 + len, 0.462 - hw);
    r0 = min(r0, r1);
    float dist = length(vec2(max(0.0, max(r0 - along, along - r1)), across));
    float m = 1.0 - smoothstep(hw - px1, hw + px1, dist);
    /* A dot at rest is quieter than a dash in voice. */
    crown = m * (0.30 + 0.40 * smoothstep(0.0, 0.012, len)) * (1.0 - body);
  }

  /* Carrying the halo alone, a ring needs the weight the veil used to lend it. */
  float ring = max(wave * 0.95, crown * 0.85) * uHalo;

  /* A translucent green went the wrong way against its ground: dark enough to
     read on near-black, far too light on white. The halo takes whichever brand
     step moves AWAY from the ground — the on-colour rule, applied to a glow. */
  vec3 haloInk = mix(uDeep, uLight, uGroundDark);

  /* The buffer is NOT premultiplied, so the colour must stay the colour and the
     coverage must stay in the alpha. Scaling both by the coverage washed the halo to
     grey on white — the green was being multiplied in twice. */
  float wb = body;
  float wh = ring * 0.85;
  float a = clamp(wb + wh, 0.0, 1.0) * mix(1.0, 0.45, uMuted);
  vec3 rgb = (col * wb + haloInk * wh) / max(wb + wh, 0.0001);
  gl_FragColor = vec4(rgb, a);
}
`

let gl: WebGLRenderingContext | null = null
let prog: WebGLProgram | null = null
let raf = 0
const u: Record<string, WebGLUniformLocation | null> = {}
/** The level is eased so a spiky microphone does not make the sign jitter. */
let shownLevel = 0
let fieldTime = 0
let spin = 0
let bodyNow = 1
let speedNow = 0.25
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

  const dt = lastFrame ? Math.min(0.1, (now - lastFrame) / 1000) : 0.016
  lastFrame = now

  /* Everything that moves is driven PER SECOND, never per frame: a 120 Hz
     screen ran a per-frame smoothing at double speed (ADR-0032's rule). */
  const ease = (from: number, to: number, tau: number) =>
    still ? to : from + (to - from) * (1 - Math.exp(-dt / tau))

  /* The phase is eased, not switched: body and speed jumped on the frame the
     phase changed, and a sign that snaps size reads as a glitch. */
  const target = props.muted ? 0 : Math.max(0, Math.min(1, props.level))
  shownLevel = ease(shownLevel, target, 0.09)

  bodyNow = ease(bodyNow, BODY[props.phase], 0.22)
  speedNow = ease(speedNow, SPEED[props.phase], 0.3)
  /* Loud speech stirs the field: the motion follows the voice, it does not just
     sit at the phase's pace. */
  fieldTime += dt * speedNow * (1 + 0.6 * shownLevel)
  spin += dt * 0.21

  /* A ring is born on a syllable's ONSET, not on a loud frame — otherwise a long
     vowel emits a wall of rings instead of one. */
  sinceBirth += dt
  /* Spaced further apart: at 0.24 s a busy voice stacked four rings between the
     edge and 1.1 R, which reads as one thick rim instead of a wave leaving. */
  const onset = shownLevel > 0.34 && shownLevel - prevLevel > 0.045 && sinceBirth > 0.38
  /* The membrane still swells on an onset whatever the halo; only the rings
     need a slot. */
  if (onset && !still) {
    if (props.halo === 'rings') {
      let slot = 0
      for (let i = 1; i < 4; i++) if (ringAge[i] > ringAge[slot]) slot = i
      ringAge[slot] = 0
      ringAmp[slot] = 0.55 + 0.45 * shownLevel
    }
    bulge = 1
    sinceBirth = 0
  }
  /* The swell decays faster than the ring it shed. */
  bulge = Math.max(0, bulge - dt / 0.42)
  prevLevel = shownLevel
  for (let i = 0; i < 4; i++) {
    if (ringAge[i] < 0) continue
    ringAge[i] += still ? 0 : dt
    if (ringAge[i] > 2.0) { ringAge[i] = -1; ringAmp[i] = 0 }
  }
  gl.uniform1f(u.uBulge!, bulge)
  gl.uniform1fv(u.uRingAge!, ringAge)
  gl.uniform1fv(u.uRingAmp!, ringAmp)

  resize()
  gl.uniform2f(u.uRes!, canvas.value!.width, canvas.value!.height)
  gl.uniform1f(u.uTime!, still ? 2.4 : fieldTime)
  gl.uniform1f(u.uLevel!, shownLevel)
  gl.uniform1f(u.uBody!, bodyNow)
  gl.uniform1f(u.uSpin!, still ? 0 : spin)
  gl.uniform1f(
    u.uHalo!,
    props.halo === 'none' || props.phase === 'connecting' ? 0 : props.phase === 'thinking' ? 0.2 : 1,
  )
  gl.uniform1f(u.uMarks!, props.halo === 'marks' ? 1 : 0)
  gl.uniform1f(u.uRings!, props.halo === 'rings' ? 1 : 0)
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

  for (const n of ['uRes', 'uTime', 'uLevel', 'uBody', 'uSpin', 'uHalo', 'uMarks', 'uRings', 'uMuted', 'uGroundDark', 'uBulge', 'uDeep', 'uBase', 'uLight', 'uPale', 'uSpark'])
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
