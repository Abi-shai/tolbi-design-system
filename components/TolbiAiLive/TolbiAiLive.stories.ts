import type { Meta, StoryObj } from '@storybook/vue3'
import { ref, watch } from 'vue'
import TolbiAiLive from './TolbiAiLive.vue'
import TolbiAiPanel from '../TolbiAiPanel/TolbiAiPanel.vue'
import TolbiAiComposer from '../TolbiAiComposer/TolbiAiComposer.vue'
import Button from '../Button/Button.vue'
import { TolbiAiThread, TolbiAiQuestion, TolbiAiAnswer } from '../TolbiAiPanel'
import { LIVE_CUE_TRACKS, playLiveCue, primeLiveSound } from './liveSound'
import type { TolbiAiLivePhase } from './TolbiAiLive.vue'

/**
 * The live conversation's screen, in `TolbiAiPanel`'s default slot — in place of
 * the thread and the composer, under the head the panel keeps.
 *
 * It holds no session: it is told the phase, the level and what is being said,
 * and it says it.
 */
const meta: Meta<typeof TolbiAiLive> = {
  title: 'Superposition/Tolbi AI/Direct',
  component: TolbiAiLive,
  tags: ['stable'],
  parameters: { layout: 'centered' },
}

export default meta
type Story = StoryObj<typeof meta>

const QUESTION = 'Quelles parcelles ont perdu de la biomasse depuis la baseline ?'
const ANSWER = 'Onze parcelles sur cent vingt-huit, toutes au nord du bassin. Je vous les affiche.'

/** A whole exchange: connecting, listening, thinking, answering. */
export const Direct: Story = {
  name: 'Un échange',
  render: () => ({
    components: { TolbiAiLive, TolbiAiPanel },
    setup() {
      const phase = ref<TolbiAiLivePhase>('connecting')
      const level = ref(0)
      const muted = ref(false)
      const caption = ref<{ settled: string; pending?: string } | null>(null)
      const open = ref(true)
      let raf = 0
      const timers: ReturnType<typeof setTimeout>[] = []

      /* A speech-like envelope, so the sign behaves as it really would. */
      const t0 = performance.now()
      const tick = (now: number) => {
        const t = (now - t0) / 1000
        const speaking = phase.value === 'listening' || phase.value === 'speaking'
        if (!speaking || muted.value) level.value += (0 - level.value) * 0.2
        else {
          const syll = Math.abs(Math.sin(t * (phase.value === 'speaking' ? 7.2 : 5.6)))
          level.value = Math.min(1, syll * (0.55 + 0.45 * Math.sin(t * 0.7)))
        }
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)

      function say(text: string) {
        const all = text.split(' ')
        all.forEach((_, i) => {
          timers.push(setTimeout(() => {
            caption.value = {
              settled: all.slice(0, Math.max(0, i - 1)).join(' '),
              pending: all.slice(Math.max(0, i - 1), i + 1).join(' '),
            }
          }, 240 * i))
        })
      }

      function play() {
        timers.splice(0).forEach(clearTimeout)
        phase.value = 'connecting'
        caption.value = null
        timers.push(setTimeout(() => { phase.value = 'listening'; say(QUESTION) }, 1600))
        timers.push(setTimeout(() => { phase.value = 'thinking' }, 7600))
        timers.push(setTimeout(() => { phase.value = 'speaking'; caption.value = null; say(ANSWER) }, 9800))
      }
      play()

      watch(open, (v) => { if (!v) timers.splice(0).forEach(clearTimeout) })

      return { phase, level, muted, caption, open, play, raf }
    },
    template: `
      <div style="width: 420px; height: 620px; display: flex;">
        <TolbiAiPanel v-model:open="open" title="Tolbi AI" badge="ALPHA">
          <TolbiAiLive
            :phase="phase"
            :level="level"
            :muted="muted"
            :caption="caption"
            @mute="muted = !muted"
            @end="play"
            @write="play"
          />
        </TolbiAiPanel>
      </div>
    `,
  }),
}

/** Nothing can be said yet: only the way out is live, and the warning is said once. */
export const Connexion: Story = {
  name: 'Connexion',
  render: () => ({
    components: { TolbiAiLive },
    template: '<div style="width: 376px; height: 540px;"><TolbiAiLive phase="connecting" /></div>',
  }),
}

/** The two inks: what recognition fixed, and the provisional tail behind it. */
export const DeuxEncres: Story = {
  name: 'Les deux encres',
  render: () => ({
    components: { TolbiAiLive },
    template: `
      <div style="width: 376px; height: 540px;">
        <TolbiAiLive
          phase="listening"
          :level="0.6"
          :caption="{ settled: 'Quelles parcelles ont perdu de la', pending: 'biomasse depuis la' }"
        />
      </div>
    `,
  }),
}

/** It thinks: the sign shrinks, and what was said stays, dimmed. */
export const Reflexion: Story = {
  name: 'Réflexion',
  render: () => ({
    components: { TolbiAiLive },
    template: `
      <div style="width: 376px; height: 540px;">
        <TolbiAiLive phase="thinking" :caption="{ settled: '${QUESTION}' }" />
      </div>
    `,
  }),
}

/** The time running out takes the one line the screen keeps for saying something once. */
export const TempsRestant: Story = {
  name: 'Le temps qui reste',
  render: () => ({
    components: { TolbiAiLive },
    template: `
      <div style="width: 376px; height: 540px;">
        <TolbiAiLive phase="listening" :level="0.5" :remaining="42" />
      </div>
    `,
  }),
}

/**
 * Several causes have nothing to retry — a browser without Web Audio, a deleted
 * conversation, an organisation's budget spent. `retryLabel: null` silences the
 * way forward, and « Écrire » takes the primary: it is then the only one.
 */
export const RienAReessayer: Story = {
  name: 'Rien à réessayer',
  render: () => ({
    components: { TolbiAiLive },
    template: `
      <div style="width: 376px; height: 420px;">
        <TolbiAiLive
          problem="failed"
          :retry-label="null"
          failed-title="Ce navigateur ne sait pas écouter"
          failed-description="Le direct a besoin d’un navigateur récent. Vous pouvez continuer par écrit."
        />
      </div>
    `,
  }),
}

/** A failure and a session that ran out are one shape, two sentences. */
export const Echec: Story = {
  name: 'Échec et fin de session',
  render: () => ({
    components: { TolbiAiLive },
    template: `
      <div style="display: flex; gap: 24px;">
        <div style="width: 376px; height: 420px;"><TolbiAiLive problem="failed" /></div>
        <div style="width: 376px; height: 420px;"><TolbiAiLive problem="ended" /></div>
      </div>
    `,
  }),
}

/**
 * ADR-0255 — the passage. The onde of the composer: with `TolbiAiPanel live`, the
 * thread and the composer dissolve into a blur, the sign is born small and
 * blurred and grows as it resolves, the commands follow. « Terminer » is the
 * request (`@end`): the commands leave, the sign shrinks into its blur, and only
 * on `@closed` does the product take the screen away — the thread comes back
 * sharp. The cue « you are live » sounds when the microphone opens, not on the click.
 */
export const EntreeSortie: Story = {
  name: 'Entrée et sortie',
  render: () => ({
    components: { TolbiAiLive, TolbiAiPanel, TolbiAiComposer },
    setup() {
      const live = ref(false)
      const phase = ref<TolbiAiLivePhase>('connecting')
      const level = ref(0)
      const open = ref(true)
      const draft = ref('')
      let raf = 0
      let timers: ReturnType<typeof setTimeout>[] = []
      const t0 = performance.now()
      const tick = (now: number) => {
        const t = (now - t0) / 1000
        const next = live.value && phase.value === 'listening'
          ? Math.abs(Math.sin(t * 5.6)) * (0.55 + 0.45 * Math.sin(t * 0.7))
          : 0
        if (next !== level.value) level.value = next
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
      function start() {
        phase.value = 'connecting'
        live.value = true
        timers.push(setTimeout(() => { phase.value = 'listening' }, 1400))
      }
      function closed() { timers.forEach(clearTimeout); timers = []; live.value = false }
      return { live, phase, level, open, draft, start, closed, raf }
    },
    template: `
      <div style="width: 420px; height: 620px; display: flex;">
        <TolbiAiPanel v-model:open="open" title="Tolbi AI" badge="ALPHA" :live="live">
          <p v-if="!live" key="thread" style="font: var(--ds-font-body-md); color: var(--ds-text-subtle); margin: 0">
            Le fil de la conversation.
          </p>
          <TolbiAiLive v-else key="live" :phase="phase" :level="level" @closed="closed" @write="closed" />
          <template #composer>
            <TolbiAiComposer v-model="draft" live voice @live="start" />
          </template>
        </TolbiAiPanel>
      </div>
    `,
  }),
}

/**
 * ADR-0255 — what stands around the sign. `marks` by default: a fine crown held
 * against the body, drawn out by the voice. `rings` keeps ADR-0252's waves, as an
 * option. `none` leaves the body alone. In every case nothing reaches the box's edge.
 */
export const AutourDuSigne: Story = {
  name: 'Autour du signe',
  render: () => ({
    components: { TolbiAiLive },
    setup() {
      const level = ref(0)
      const t0 = performance.now()
      const tick = (now: number) => {
        const t = (now - t0) / 1000
        level.value = Math.abs(Math.sin(t * 5.6)) * (0.55 + 0.45 * Math.sin(t * 0.7))
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
      return { level, halos: ['marks', 'rings', 'none'] as const }
    },
    template: `
      <div style="display:flex;gap:16px">
        <div v-for="h in halos" :key="h" style="width:300px;height:520px;display:flex;flex-direction:column;border:1px solid var(--ds-border-subtle);border-radius:var(--ds-radius-surface)">
          <code style="padding:8px 12px;font: var(--ds-font-code-md)">halo="{{ h }}"</code>
          <TolbiAiLive phase="listening" :level="level" :halo="h" :caption="{ settled: 'Quelles parcelles ont perdu' }" />
        </div>
      </div>
    `,
  }),
}

/**
 * EXPLORATION (2 Dec.) — the two cues, four tracks: a device switched on, then off.
 * Each is synthesised by the package; the one chosen stays.
 */
export const SonsDuDirect: Story = {
  name: 'Sons du direct (exploration)',
  render: () => ({
    components: { Button },
    setup() {
      const play = (kind: 'in' | 'out', track: typeof LIVE_CUE_TRACKS[number]['value']) => { primeLiveSound(); playLiveCue(kind, track) }
      return { tracks: LIVE_CUE_TRACKS, play }
    },
    template: `
      <div style="display:flex;flex-direction:column;gap:12px;min-width:420px">
        <div v-for="t in tracks" :key="t.value" style="display:flex;align-items:center;gap:12px">
          <span style="flex:1;font: var(--ds-font-label-lg-strong)">{{ t.label }}</span>
          <Button size="sm" variant="secondary-gray" icon-leading="play" label="Allumer" @click="play('in', t.value)" />
          <Button size="sm" variant="secondary-gray" icon-leading="x" label="Éteindre" @click="play('out', t.value)" />
        </div>
      </div>
    `,
  }),
}

/**
 * EXPLORATION (2 Dec.) — what the user finds when the live conversation ends:
 * what was said is now in the thread, as text. Three ways to show it.
 * A — already there: the thread comes back with the exchange in it, a rule
 *     « Conversation vocale » at its head, scrolled to it.
 * B — set down: the thread comes back as it was, then the exchange arrives in
 *     it, turn after turn.
 * C — the last word travels: the sentence on screen when « Terminer » is pressed
 *     shrinks and settles into its place as the last answer, the rest around it.
 */
/**
 * Après le direct (ADR-0255) : « Terminer », et tout l'échange est posé d'un coup
 * dans le fil — ses mots sortent du flou dans l'ordre de lecture, en une seule
 * cascade. Chaque tour dit le garde : « À voix haute » sous la question,
 * « Réponse vocale » au-dessus de la réponse. Une question écrite arrive de la
 * même façon. Pendant le direct, « Écrire » ouvre une saisie au-dessus des
 * commandes : le texte prend l'écran comme une question dite, et Tolbi AI répond
 * à voix haute.
 */
export const ApresLeDirect: Story = {
  name: 'Après le direct',
  render: () => ({
    components: { TolbiAiLive, TolbiAiPanel, TolbiAiComposer, TolbiAiThread, TolbiAiQuestion, TolbiAiAnswer, Button },
    setup() {
      const live = ref(false)
      const phase = ref<TolbiAiLivePhase>('connecting')
      const caption = ref<{ settled: string } | null>(null)
      const draft = ref('')
      const status = ref<'ready' | 'pending'>('ready')
      type Item = { id: string, kind: 'q' | 'a', text: string, voice?: boolean }
      const before: Item[] = [
        { id: 'q0', kind: 'q', text: 'Quelle est la surface du projet ?' },
        { id: 'a0', kind: 'a', text: '1 240 hectares répartis sur 128 parcelles, au nord de Kaolack.' },
      ]
      /* What is said during the conversation, in order: the product keeps it,
         and lays it in the thread on `closed`. */
      let exchange: Item[] = []
      const items = ref<Item[]>([...before])
      let timers: ReturnType<typeof setTimeout>[] = []
      let k = 0
      function start() {
        exchange = []
        phase.value = 'connecting'; caption.value = null; live.value = true
        timers.push(setTimeout(() => { phase.value = 'listening'; caption.value = { settled: QUESTION } }, 900))
        timers.push(setTimeout(() => { phase.value = 'thinking'; exchange.push({ id: `l${k++}`, kind: 'q', text: QUESTION, voice: true }) }, 2400))
        timers.push(setTimeout(() => { phase.value = 'speaking'; caption.value = { settled: ANSWER }; exchange.push({ id: `l${k++}`, kind: 'a', text: ANSWER, voice: true }) }, 3000))
        timers.push(setTimeout(() => { phase.value = 'listening'; caption.value = null }, 5200))
      }
      /* « Écrire »: the typed words take the screen as a spoken question would,
         and Tolbi AI answers aloud. In the thread the question is written, the
         answer spoken. */
      function say(text: string) {
        timers.forEach(clearTimeout); timers = []
        exchange.push({ id: `l${k++}`, kind: 'q', text })
        phase.value = 'thinking'; caption.value = { settled: text }
        const reply = 'Depuis la campagne 2023. La baisse est la plus forte sur les parcelles 41 à 47.'
        timers.push(setTimeout(() => { phase.value = 'speaking'; caption.value = { settled: reply }; exchange.push({ id: `l${k++}`, kind: 'a', text: reply, voice: true }) }, 900))
        timers.push(setTimeout(() => { phase.value = 'listening'; caption.value = null }, 3400))
      }
      /* The product writes the exchange into its conversation when the live
         screen has gone: all of it at once. */
      function closed() {
        timers.forEach(clearTimeout); timers = []
        live.value = false
        items.value = [...items.value, ...exchange]
      }
      let n = 0
      function send(question: string) {
        n += 1
        items.value = [...items.value, { id: `tq${n}`, kind: 'q', text: question }]
        draft.value = ''
        status.value = 'pending'
        timers.push(setTimeout(() => {
          status.value = 'ready'
          items.value = [...items.value, { id: `ta${n}`, kind: 'a', text: 'Les 128 parcelles sont suivies depuis mars 2023 : 96 sont stables, 21 progressent et 11 reculent, toutes au nord du bassin.' }]
        }, 1200))
      }
      const open = ref(true)
      function reset() {
        timers.forEach(clearTimeout); timers = []
        live.value = false; status.value = 'ready'; items.value = [...before]
      }
      return { live, phase, caption, draft, status, items, start, closed, send, say, open, reset }
    },
    template: `
      <div style="display:flex;flex-direction:column;gap:12px;align-items:flex-start">
        <div style="display:flex;align-items:center;gap:12px">
          <Button size="sm" variant="secondary-gray" icon-leading="refresh-ccw" label="Recommencer" @click="reset" />
          <p style="margin:0;max-width:300px;font: var(--ds-font-body-sm);color: var(--ds-text-subtle)">
            Cliquez sur l’onde, attendez la réponse, puis « Terminer ». Ou écrivez une question.
          </p>
        </div>
        <div style="width: 420px; height: 680px; display: flex;">
          <TolbiAiPanel v-model:open="open" title="Tolbi AI" badge="ALPHA" :live="live">
            <TolbiAiThread v-if="!live" key="thread">
              <template v-for="it in items" :key="it.id">
                <TolbiAiQuestion v-if="it.kind === 'q'" :text="it.text" :voice="it.voice" />
                <TolbiAiAnswer v-else :voice="it.voice"><p style="margin:0">{{ it.text }}</p></TolbiAiAnswer>
              </template>
            </TolbiAiThread>
            <TolbiAiLive v-else key="live" :phase="phase" :level="0" :caption="caption" @closed="closed" @write="closed" @say="say" />
            <template #composer>
              <TolbiAiComposer v-model="draft" :status="status" live voice @live="start" @send="send" />
            </template>
          </TolbiAiPanel>
        </div>
      </div>
    `,
  }),
}
