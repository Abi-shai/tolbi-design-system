import type { Meta, StoryObj } from '@storybook/vue3'
import { ref } from 'vue'
import OptionCard from './OptionCard.vue'
import OptionList from './OptionList.vue'

const meta: Meta<typeof OptionCard> = {
  title: 'Saisie/OptionList/Card',
  component: OptionCard,
  tags: ['stable'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Une option présentée comme une carte (ADR-0086) : le média au début, le titre et sa phrase, une ' +
          'méta, et **le contrôle à la fin** — là où un chevron doit être.\n\n' +
          'Dans une `OptionList`, c’est une **vraie case ou un vrai bouton radio caché**, dont la carte est ' +
          'le label : le clavier est celui du navigateur, pas le nôtre. **Seule**, avec `href` ou un clic, ' +
          'c’est le même dessin mais **une rangée qui mène** — un `<a>` ou un `<button>`, un chevron à la ' +
          'place du contrôle, et **aucun état choisi** : une rangée qui mène ne se choisit pas. Avec `actionLabel`, ' +
          'c’est **une rangée qui porte une action** (ADR-0126) : un fichier à télécharger, pas un endroit où aller.\n\n' +
          'Le survol est le **contour seul**, parce qu’un fond avalerait la tuile de l’icône — `bg-hover` ' +
          'est justement son primitif.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof OptionCard>

/** Seule : une rangée qui mène. Chevron, pas de contrôle, pas d’état choisi. */
export const Leading: Story = {
  name: 'Une rangée qui mène',
  render: () => ({
    components: { OptionCard },
    template: `
      <div style="display:flex;flex-direction:column;gap:12px;max-width:420px">
        <OptionCard
          href="#cacao"
          icon="leaf"
          label="Cacao"
          description="Theobroma cacao — SH 1801"
          meta="128 ha"
        />
        <OptionCard
          href="#hevea"
          icon="trees"
          label="Hévéa"
          description="Hevea brasiliensis — SH 4001"
          meta="74 ha"
        />
      </div>
    `,
  }),
}

/** Les médias : une icône sur sa tuile, un avatar, un drapeau. */
export const Media: Story = {
  name: 'Les trois médias',
  render: () => ({
    components: { OptionCard },
    template: `
      <div style="display:flex;flex-direction:column;gap:12px;max-width:420px">
        <OptionCard href="#a" icon="land-plot" label="Parcelle 62590-014" description="Soubré · 3,42 ha" />
        <OptionCard href="#b" avatar-initials="AD" label="Awa Diop" description="Responsable conformité" />
        <OptionCard href="#c" flag="CI" label="Côte d’Ivoire" description="Pays de récolte" />
      </div>
    `,
  }),
}

/** Désactivée : le contour, le fond et toutes les encres reculent ensemble. */
export const Disabled: Story = {
  name: 'Désactivée',
  render: () => ({
    components: { OptionCard },
    template: `
      <div style="max-width:420px">
        <OptionCard icon="leaf" label="Café" description="Coffea canephora — SH 0901" meta="22 ha" disabled />
      </div>
    `,
  }),
}

/**
 * **Une rangée qui porte une action** (ADR-0126, ADR-0127) — les documents d’un rapport ARR : un fichier à télécharger,
 * pas un endroit où aller. La rangée n’est plus un bouton ni un lien ; le chevron laisse la place au **glyphe seul** de
 * l’action — `IconButton xs subtle`, rond, sans bordure, sans mot — en haut à droite, et c’est lui qui prend le focus.
 * `actionLabel` est son nom et son infobulle ; `actionLoading` fait tourner le glyphe pendant la génération du
 * fichier ; `disabled` grise la rangée et le bouton. Une seule action par rangée.
 */
export const WithAction: Story = {
  name: 'Une rangée qui porte une action',
  render: () => ({
    components: { OptionCard },
    setup() {
      const busy = ref<string | null>(null)
      const download = (id: string) => { busy.value = id; setTimeout(() => { busy.value = null }, 1600) }
      const docs = [
        { id: 'report', icon: 'file-text', label: 'Rapport de 2026', description: 'La baseline, les points de contrôle et le carbone gagné, en PDF' },
        { id: 'points', icon: 'map-pin', label: 'Points du projet et de contrôle', description: 'Les 240 points et leurs mesures, en CSV' },
        { id: 'method', icon: 'book-open', label: 'Méthode', description: 'VM0047, ce qui a été appliqué et pourquoi' },
        { id: 'pd', icon: 'clipboard-list', label: 'PD pré-remplie', description: 'Le document de projet, prêt à compléter' },
        { id: 'audit', icon: 'folder', label: 'Dossier auditeur', description: 'Tout ce qu’un auditeur demande, en une archive', disabled: true },
      ]
      return { docs, busy, download }
    },
    template: `
      <div style="display:flex;flex-direction:column;gap:12px;max-width:560px">
        <OptionCard
          v-for="d in docs"
          :key="d.id"
          :icon="d.icon"
          :label="d.label"
          :description="d.description"
          :disabled="d.disabled"
          action-label="Télécharger"
          action-icon="download"
          :action-loading="busy === d.id"
          @action="download(d.id)"
        />
      </div>
    `,
  }),
}

/**
 * ADR-0135 — **une ligne pour la phrase** : dans une liste de parcelles (`OptionList layout="stack"` dans un
 * `MapPanel lg`), `descriptionLines: 1` coupe la phrase en « … » et toutes les rangées gardent la même hauteur.
 * Coupée, elle se lit entière au survol (une infobulle, **seulement quand elle est coupée**) ; un lecteur d’écran
 * l’entend toujours entière. `labelLines` fait de même pour le titre.
 */
export const OneLine: Story = {
  name: 'Phrase sur une ligne',
  render: () => ({
    components: { OptionCard, OptionList },
    setup: () => ({
      parcel: ref('P-0412'),
      parcels: [
        { code: 'P-0412', who: 'Traoré Moussa · Djoutougbo 2', ha: '17,5 ha' },
        { code: 'P-0413', who: 'Koné Aminata Fatoumata · Djoutougbo 2 — bas-fond nord, près du marigot', ha: '4,2 ha' },
        { code: 'P-0415', who: 'Diallo Ibrahima · Sokoura', ha: '9,8 ha' },
        { code: 'P-0419', who: 'Ouattara Salimata · Kafiné 1 — parcelle partagée avec la coopérative', ha: '12,1 ha' },
      ],
    }),
    template: `
      <div style="width:23rem">
        <OptionList v-model="parcel" layout="stack" aria-label="Parcelles">
          <OptionCard v-for="p in parcels" :key="p.code" :value="p.code" :label="p.code" :description="p.who" :meta="p.ha" :description-lines="1" />
        </OptionList>
      </div>
    `,
  }),
}

/**
 * ADR-0139 — **un statut** : `badge` + `badgeTone` sur la ligne du titre, avant le contrôle et après `meta` — la
 * parcelle suivie, en alerte, à vérifier. Un `Badge sm` : le mot dit le statut, le ton le colore.
 */
export const WithStatus: Story = {
  name: 'Avec un statut',
  render: () => ({
    components: { OptionCard, OptionList },
    setup: () => ({ parcel: ref('P-0412') }),
    template: `
      <div style="width:23rem">
        <OptionList v-model="parcel" layout="stack" aria-label="Parcelles">
          <OptionCard value="P-0412" label="P-0412" description="Traoré Moussa · Djoutougbo 2" meta="17,5 ha" badge="Suivie" badge-tone="success" :description-lines="1" />
          <OptionCard value="P-0413" label="P-0413" description="Koné Aminata · Djoutougbo 2" meta="4,2 ha" badge="En alerte" badge-tone="error" :description-lines="1" />
          <OptionCard value="P-0415" label="P-0415" description="Diallo Ibrahima · Sokoura" badge="Qualité" badge-tone="warning" :description-lines="1" />
        </OptionList>
      </div>
    `,
  }),
}

/**
 * ADR-0143 — **densité « ligne »** : une ligne de 40 px — l’icône sur sa tuile de 28, le titre coupé sur sa ligne, le
 * badge juste après, la meta au bout, le chevron. Pas de phrase. Les alertes repliées (badge = gravité, meta = délai)
 * et les suites (sans badge).
 */
export const RowDensity: Story = {
  name: 'Densité « ligne »',
  render: () => ({
    components: { OptionCard },
    template: `
      <div style="width:23rem;display:flex;flex-direction:column;gap:6px;padding:12px;background:var(--ds-bg-neutral-subtle);border-radius:16px">
        <OptionCard density="row" icon="sprout" label="C1 · FPH-SBR-005" badge="Bloque" badge-tone="error" meta="sous 15 j" />
        <OptionCard density="row" icon="satellite" label="B3 · FPH-SBR-008" badge="À revoir" badge-tone="neutral" meta="avant consolidation" />
        <OptionCard density="row" icon="sprout" label="Resserrer la zone sur les parties plantées autour du village" />
      </div>
    `,
  }),
}

/**
 * ADR-0261 — **la ligne en page** (`size="md"`) : 48 px, le titre en `body-md` (16, graisse normale) — la taille des titres de cartes de la
 * page, ni plus petit (le 14 d’un panneau) ni plus fort (le 18 d’une carte qui mène). Sans icône, la marge de gauche
 * est celle de droite. Le titre reste `text-strong` : une ligne ne prend jamais la marque, la couleur est celle du badge
 * de gravité. Finance › Vue d’ensemble › « À traiter ».
 */
export const RowInPage: Story = {
  name: 'Ligne en page (md)',
  render: () => ({
    components: { OptionCard },
    setup: () => ({ open: (what: string) => console.log('open', what) }),
    template: `
      <div style="width:40rem;display:flex;flex-direction:column;gap:8px">
        <OptionCard density="row" size="md" label="3 contrats sans signature" badge="Bloquant" badge-tone="error" @click="open('contrats')" />
        <OptionCard density="row" size="md" label="12 livraisons non pesées" badge="À vérifier" badge-tone="warning" @click="open('livraisons')" />
        <OptionCard density="row" size="md" label="Prix d’achat de l’arachide non fixé pour la campagne" badge="À compléter" badge-tone="neutral" @click="open('prix')" />
        <OptionCard density="row" size="md" icon="hand-coins" label="Paie de 48 producteurs en attente" meta="sous 7 j" @click="open('paie')" />
      </div>
    `,
  }),
}
