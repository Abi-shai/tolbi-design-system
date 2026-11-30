import type { Meta, StoryObj } from '@storybook/vue3'
import { ref, watch } from 'vue'
import TolbiAiLive from './TolbiAiLive.vue'
import TolbiAiPanel from '../TolbiAiPanel/TolbiAiPanel.vue'
import type { TolbiAiLivePhase } from './TolbiAiLive.vue'

/**
 * The live conversation's screen, in `TolbiAiPanel`'s default slot — in place of
 * the thread and the composer, under the head the panel keeps.
 *
 * It holds no session: it is told the phase, the level and what is being said,
 * and it says it. `wip` while three things stay with the product — whether the
 * time counts up or down, whether the speaker is ever named, and the charter
 * exception the sign's shader needs in writing.
 */
const meta: Meta<typeof TolbiAiLive> = {
  title: 'Superposition/Tolbi AI/Direct',
  component: TolbiAiLive,
  tags: ['wip'],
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
