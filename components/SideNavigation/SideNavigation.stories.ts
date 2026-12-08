import { ref, watch } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'
import SideNavigation from './SideNavigation.vue'
import SideNavItem from './SideNavItem.vue'
import SideNavGroup from './SideNavGroup.vue'
import SideNavPanel from './SideNavPanel.vue'
import SideNavToggle from './SideNavToggle.vue'
import WorkspaceSelector from '../WorkspaceSelector/WorkspaceSelector.vue'
import { ModuleIcon } from '../ModuleIcon'

const meta: Meta = {
  title: 'Navigation/SideNavigation',
  tags: ['stable'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          "Colonne de navigation principale du produit. La sélection appartient au groupe (`v-model`), " +
          "pas à l'item : une pastille unique glisse d'une ligne à l'autre. Le fond récessé fait partie " +
          "du composant — la pastille est `bg-default`, elle n'est lisible que posée dessus. " +
          '`v-model:collapsed` la réduit à un rail de 68px où le libellé passe dans un tooltip. ' +
          'Rempli, le slot `#panel` ajoute un second niveau : le rail garde les rubriques, un panneau ' +
          'de 200px titré par la rubrique sélectionnée porte ses pages (`v-model:page`). Quand ces pages ' +
          "appartiennent à un objet que le rail ne porte pas (un projet), `panel-title` le nomme.",
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

const ITEMS = `
  <SideNavItem value="accueil"     icon="house"        label="Accueil" />
  <SideNavItem value="parcelles"   icon="map"          label="Parcelles" />
  <SideNavItem value="producteurs" icon="users"        label="Producteurs" />
  <SideNavItem value="rapports"    icon="chart-column" label="Rapports" />
  <SideNavItem value="parametres"  icon="settings"     label="Paramètres" />
`

const workspaces = [
  { id: 'kaolack', name: 'Coopérative de Kaolack' },
  { id: 'nioro',   name: 'Coopérative de Nioro' },
]

export const Default: Story = {
  render: () => ({
    setup: () => ({ current: ref('accueil'), collapsed: ref(false), workspaces }),
    components: { SideNavigation, SideNavItem, WorkspaceSelector },
    template: `
      <div style="width: 260px; height: 100vh; display: flex;">
        <SideNavigation
          v-model="current"
          v-model:collapsed="collapsed"
          aria-label="Navigation principale"
          style="width: 100%;"
        >
          <template #header>
            <WorkspaceSelector :workspaces="workspaces" model-value="kaolack" :collapsed="collapsed" />
          </template>
          ${ITEMS}
        </SideNavigation>
      </div>
    `,
  }),
}

export const Toggling: Story = {
  name: 'Repli — le bouton',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          'Le bouton `panel-left` en haut à droite de la colonne, à côté de la marque — le placement ' +
          'de Suno, Sentry, Charma et Clay. Replié, il passe sous la marque : le rail ne tient ' +
          "qu'une colonne. `toggle=false` le retire pour un shell qui place le sien.",
      },
    },
  },
  render: () => ({
    setup: () => ({ current: ref('accueil'), collapsed: ref(false), workspaces }),
    components: { SideNavigation, SideNavItem, WorkspaceSelector },
    template: `
      <div style="display: flex; align-items: flex-start; gap: 24px; height: 520px;">
        <SideNavigation
          v-model="current"
          v-model:collapsed="collapsed"
          aria-label="Navigation principale"
          :style="collapsed ? '' : 'width: 260px;'"
        >
          <template #header>
            <WorkspaceSelector :workspaces="workspaces" model-value="kaolack" :collapsed="collapsed" />
          </template>
          ${ITEMS}
        </SideNavigation>
        <p style="font: var(--ds-font-body-md); color: var(--ds-text-subtle); margin: 0;">
          Réduite : <strong>{{ collapsed }}</strong>
        </p>
      </div>
    `,
  }),
}

export const Collapsed: Story = {
  name: 'Réduite',
  parameters: {
    docs: {
      description: {
        story:
          "Rail icônes seules. Le libellé ne disparaît pas — il passe dans un `Tooltip` au survol " +
          "et dans `aria-label`, sans quoi les lignes n'auraient plus de nom du tout.",
      },
    },
  },
  render: () => ({
    setup: () => ({ current: ref('accueil'), workspaces }),
    components: { SideNavigation, SideNavItem, WorkspaceSelector },
    template: `
      <div style="height: 480px; display: flex; align-items: stretch;">
        <SideNavigation v-model="current" collapsed aria-label="Navigation principale">
          <template #header>
            <WorkspaceSelector :workspaces="workspaces" model-value="kaolack" collapsed />
          </template>
          ${ITEMS}
        </SideNavigation>
      </div>
    `,
  }),
}

export const SideBySide: Story = {
  name: 'Déployée vs réduite',
  parameters: {
    docs: {
      description: {
        story:
          'Les deux formes du même composant, une seule prop les sépare. La ligne garde sa hauteur ' +
          'de 36px : en se repliant la pastille se déplace et se rétrécit, elle ne change jamais de ' +
          'hauteur.',
      },
    },
  },
  render: () => ({
    setup: () => ({ a: ref('accueil'), b: ref('accueil'), workspaces }),
    components: { SideNavigation, SideNavItem, WorkspaceSelector },
    template: `
      <div style="display: flex; gap: 80px; height: 480px; padding: 24px;">
        <div style="width: 260px; display: flex;">
          <SideNavigation v-model="a" aria-label="Déployée" style="width: 100%;">
            <template #header>
              <WorkspaceSelector :workspaces="workspaces" model-value="kaolack" />
            </template>
            ${ITEMS}
          </SideNavigation>
        </div>
        <SideNavigation v-model="b" collapsed aria-label="Réduite" style="align-self: stretch;">
          <template #header>
            <WorkspaceSelector :workspaces="workspaces" model-value="kaolack" collapsed />
          </template>
          ${ITEMS}
        </SideNavigation>
      </div>
    `,
  }),
}

export const AsLinks: Story = {
  name: 'Liens',
  parameters: {
    docs: {
      description: {
        story: "Avec `href`, l'item rend un `<a>` et porte `aria-current=\"page\"` (ADR-0014).",
      },
    },
  },
  render: () => ({
    setup: () => ({ current: ref('parcelles') }),
    components: { SideNavigation, SideNavItem },
    template: `
      <div style="width: 260px; height: 320px; display: flex;">
        <SideNavigation v-model="current" :toggle="false" aria-label="Navigation principale" style="width: 100%;">
          <SideNavItem value="accueil"   icon="house" label="Accueil"   href="#accueil" />
          <SideNavItem value="parcelles" icon="map"   label="Parcelles" href="#parcelles" />
          <SideNavItem value="rapports"  icon="chart-column" label="Rapports" href="#rapports" />
        </SideNavigation>
      </div>
    `,
  }),
}

export const WithDisabled: Story = {
  name: 'Item désactivé',
  parameters: {
    docs: {
      description: { story: 'Un module auquel le compte n’a pas accès.' },
    },
  },
  render: () => ({
    setup: () => ({ current: ref('accueil') }),
    components: { SideNavigation, SideNavItem },
    template: `
      <div style="width: 260px; height: 320px; display: flex;">
        <SideNavigation v-model="current" :toggle="false" aria-label="Navigation principale" style="width: 100%;">
          <SideNavItem value="accueil"   icon="house"        label="Accueil" />
          <SideNavItem value="parcelles" icon="map"          label="Parcelles" />
          <SideNavItem value="rapports"  icon="chart-column" label="Rapports" disabled />
        </SideNavigation>
      </div>
    `,
  }),
}

export const LongLabel: Story = {
  name: 'Libellé long',
  parameters: {
    docs: {
      description: {
        story:
          'Le libellé tronque plutôt que de passer à la ligne : la pastille glisse entre des lignes ' +
          'de même hauteur, une ligne plus haute la ferait se redimensionner en cours de trajet.',
      },
    },
  },
  render: () => ({
    setup: () => ({ current: ref('suivi') }),
    components: { SideNavigation, SideNavItem },
    template: `
      <div style="width: 260px; height: 320px; display: flex;">
        <SideNavigation v-model="current" :toggle="false" aria-label="Navigation principale" style="width: 100%;">
          <SideNavItem value="accueil"  icon="house" label="Accueil" />
          <SideNavItem value="suivi"    icon="map"   label="Suivi des parcelles cartographiées" />
          <SideNavItem value="rapports" icon="chart-column" label="Rapports" />
        </SideNavigation>
      </div>
    `,
  }),
}

/* ── Deux niveaux ─────────────────────────────────────────────────── */

interface Page { value: string; icon: string; label: string }
interface PageGroup { label?: string; pages: Page[] }

const SECTIONS = [
  { value: 'accueil',     icon: 'house',        label: 'Accueil' },
  { value: 'parcelles',   icon: 'map',          label: 'Parcelles' },
  { value: 'producteurs', icon: 'users',        label: 'Producteurs' },
  { value: 'rapports',    icon: 'chart-column', label: 'Rapports' },
  { value: 'parametres',  icon: 'settings',     label: 'Paramètres' },
]

/** Accueil has no pages: the panel is absent there, and so is the toggle. */
const PAGES: Record<string, PageGroup[]> = {
  accueil: [],
  parcelles: [
    { pages: [
      { value: 'toutes', icon: 'list', label: 'Toutes les parcelles' },
      { value: 'carte',  icon: 'map',  label: 'Carte' },
    ] },
    { label: 'Suivi', pages: [
      { value: 'campagnes',    icon: 'calendar', label: 'Campagnes' },
      { value: 'cultures',     icon: 'sprout',   label: 'Cultures' },
      { value: 'observations', icon: 'scan',     label: 'Observations' },
    ] },
    { label: 'Données', pages: [
      { value: 'imports', icon: 'upload',   label: 'Imports' },
      { value: 'exports', icon: 'download', label: 'Exports' },
    ] },
  ],
  producteurs: [
    { pages: [
      { value: 'tous',        icon: 'users',      label: 'Tous les producteurs' },
      { value: 'groupements', icon: 'building-2', label: 'Groupements' },
    ] },
    { label: 'Terrain', pages: [
      { value: 'enquetes',       icon: 'clipboard-list', label: 'Enquêtes' },
      { value: 'certifications', icon: 'shield-check',   label: 'Certifications' },
    ] },
  ],
  rapports: [
    { pages: [
      { value: 'tableaux', icon: 'chart-column', label: 'Tableaux de bord' },
      { value: 'fichiers', icon: 'file-text',    label: 'Rapports exportés' },
    ] },
  ],
  parametres: [
    { label: 'Compte', pages: [
      { value: 'profil',        icon: 'user',   label: 'Profil' },
      { value: 'notifications', icon: 'bell',   label: 'Notifications' },
      { value: 'securite',      icon: 'shield', label: 'Sécurité' },
    ] },
    { label: 'Organisation', pages: [
      { value: 'general',     icon: 'building-2',  label: 'Général' },
      { value: 'membres',     icon: 'users',       label: 'Membres' },
      { value: 'facturation', icon: 'credit-card', label: 'Facturation' },
    ] },
  ],
}

const firstPage = (section: string) => PAGES[section]?.[0]?.pages[0]?.value ?? ''

/** A shell's own job, not the component's: a new section lands on its first page. */
function useTwoTier(initial: string, collapsedAtStart = false) {
  const section = ref(initial)
  const page = ref(firstPage(initial))
  const collapsed = ref(collapsedAtStart)
  watch(section, (s) => { page.value = firstPage(s) })
  return { section, page, collapsed }
}

const TWO_TIER = `
  <SideNavigation
    v-model="section"
    v-model:page="page"
    v-model:collapsed="collapsed"
    aria-label="Navigation principale"
  >
    <template #header="header">
      <WorkspaceSelector :workspaces="workspaces" model-value="kaolack" :collapsed="header.collapsed" />
    </template>

    <SideNavItem v-for="s in SECTIONS" :key="s.value" :value="s.value" :icon="s.icon" :label="s.label" />

    <template #panel>
      <template v-for="(g, i) in PAGES[section]" :key="section + i">
        <SideNavGroup v-if="g.label" :label="g.label">
          <SideNavItem v-for="p in g.pages" :key="p.value" :value="p.value" :icon="p.icon" :label="p.label" />
        </SideNavGroup>
        <template v-else>
          <SideNavItem v-for="p in g.pages" :key="p.value" :value="p.value" :icon="p.icon" :label="p.label" />
        </template>
      </template>
    </template>
  </SideNavigation>
`

const twoTierStory = (initial: string, collapsedAtStart = false) => () => ({
  setup: () => ({ ...useTwoTier(initial, collapsedAtStart), workspaces, SECTIONS, PAGES }),
  components: { SideNavigation, SideNavItem, SideNavGroup, WorkspaceSelector },
  template: `
    <div style="height: 100vh; display: flex; background: var(--ds-bg-neutral);">
      ${TWO_TIER}
      <main style="flex: 1; margin: 12px 12px 12px 0; border-radius: 12px; background: var(--ds-bg-default); padding: 24px; font: var(--ds-font-body-md); color: var(--ds-text-subtle);">
        <p style="font: var(--ds-font-heading-lg); color: var(--ds-text-strong); margin: 0 0 8px;">{{ SECTIONS.find(s => s.value === section)?.label }}</p>
        <p style="margin: 0;">Page : <strong>{{ page || '—' }}</strong> · réduite : <strong>{{ collapsed }}</strong></p>
      </main>
    </div>
  `,
})

export const TwoTier: Story = {
  name: 'Deux niveaux',
  parameters: {
    docs: {
      description: {
        story:
          'Le rail porte les rubriques, le panneau les pages de la rubrique sélectionnée — titré par elle, ' +
          'lu sur le rail plutôt que passé en prop. Deux sélections, deux pastilles : `v-model` pour la ' +
          'rubrique, `v-model:page` pour la page. La bascule est dessinée dans la ligne du titre ; ' +
          'repliée, elle rejoint le rail au-dessus de la marque en suivant le bord du panneau.',
      },
    },
  },
  render: twoTierStory('parcelles'),
}

export const TwoTierCollapsed: Story = {
  name: 'Deux niveaux — réduite',
  parameters: {
    docs: {
      description: {
        story:
          "Réduite, il ne reste que le rail : c'est la forme réduite d'une seule colonne, à l'identique. " +
          '`collapsed` ne ferme que le panneau — le rail, lui, ne se replie jamais.',
      },
    },
  },
  render: twoTierStory('parcelles', true),
}

export const TwoTierNoPages: Story = {
  name: 'Deux niveaux — rubrique sans pages',
  parameters: {
    docs: {
      description: {
        story:
          "Accueil n'a pas de pages : le slot ne rend rien, le panneau se ferme et la bascule disparaît " +
          "avec lui — elle n'aurait rien à montrer ni à cacher. La colonne reste un rail : c'est la " +
          'déclaration de `#panel`, pas son contenu, qui la met sur deux niveaux.',
      },
    },
  },
  render: twoTierStory('accueil'),
}

/* ── Deux niveaux — le panneau titré par l'objet ──────────────────── */

const PROJECT_SECTIONS = [
  { value: 'accueil',     icon: 'house',        label: 'Accueil' },
  { value: 'projets',     icon: 'folder',       label: 'Projets' },
  { value: 'producteurs', icon: 'users',        label: 'Producteurs' },
  { value: 'rapports',    icon: 'chart-column', label: 'Rapports' },
  { value: 'parametres',  icon: 'settings',     label: 'Paramètres' },
]

/** The pages of one project — they belong to the project, not to « Projets ». */
const PROJECT_PAGES = [
  { value: 'apercu',    icon: 'list',           label: 'Aperçu' },
  { value: 'parcelles', icon: 'map',            label: 'Parcelles' },
  { value: 'campagnes', icon: 'calendar',       label: 'Campagnes' },
  { value: 'enquetes',  icon: 'clipboard-list', label: 'Enquêtes' },
  { value: 'rapports',  icon: 'file-text',      label: 'Rapports' },
]

const projectStory = (loadingAtStart: boolean) => () => ({
  setup: () => {
    const section = ref('projets')
    const page = ref('apercu')
    const collapsed = ref(false)
    const loading = ref(loadingAtStart)
    const titled = ref(true)
    return { section, page, collapsed, loading, titled, workspaces, PROJECT_SECTIONS, PROJECT_PAGES }
  },
  components: { SideNavigation, SideNavItem, WorkspaceSelector },
  template: `
    <div style="height: 100vh; display: flex; background: var(--ds-bg-neutral);">
      <SideNavigation
        v-model="section"
        v-model:page="page"
        v-model:collapsed="collapsed"
        :panel-title="titled ? 'Projet arachide Kaolack' : undefined"
        :panel-title-loading="loading"
        aria-label="Navigation principale"
      >
        <template #header="header">
          <WorkspaceSelector :workspaces="workspaces" model-value="kaolack" :collapsed="header.collapsed" />
        </template>

        <SideNavItem v-for="s in PROJECT_SECTIONS" :key="s.value" :value="s.value" :icon="s.icon" :label="s.label" />

        <template #panel>
          <template v-if="section === 'projets'">
            <SideNavItem v-for="p in PROJECT_PAGES" :key="p.value" :value="p.value" :icon="p.icon" :label="p.label" />
          </template>
          <template v-else-if="section === 'producteurs'">
            <SideNavItem value="tous" icon="users" label="Tous les producteurs" />
            <SideNavItem value="enquetes-producteurs" icon="clipboard-list" label="Enquêtes" />
          </template>
        </template>
      </SideNavigation>
      <main style="flex: 1; margin: 12px 12px 12px 0; border-radius: 12px; background: var(--ds-bg-default); padding: 24px; font: var(--ds-font-body-md); color: var(--ds-text-subtle); display: flex; flex-direction: column; gap: 12px; align-items: flex-start;">
        <p style="font: var(--ds-font-heading-lg); color: var(--ds-text-strong); margin: 0;">Projet arachide Kaolack</p>
        <label style="display: flex; gap: 8px; align-items: center;"><input type="checkbox" v-model="loading" /> Projet en cours de chargement</label>
        <label style="display: flex; gap: 8px; align-items: center;"><input type="checkbox" v-model="titled" /> Titre déclaré (<code>panel-title</code>)</label>
      </main>
    </div>
  `,
})

export const TwoTierDeclaredTitle: Story = {
  name: 'Deux niveaux — titre déclaré',
  parameters: {
    docs: {
      description: {
        story:
          "Quand les pages appartiennent à un objet que le rail ne porte pas — un projet, un formulaire —, " +
          '`panel-title` nomme cet objet : « Projet arachide Kaolack » au-dessus de ses pages, là où le rail ' +
          "dirait « Projets ». Tronqué sur une ligne, sans passer sous la bascule. Sans lui, le titre revient " +
          "au rail. `#panel-title` remplace le texte et retombe sur ce même titre. Un titre déclaré ne sert " +
          "pas à répéter la rubrique : celle-là, le rail la porte déjà.",
      },
    },
  },
  render: projectStory(false),
}

export const TwoTierTitleLoading: Story = {
  name: 'Deux niveaux — titre en chargement',
  parameters: {
    docs: {
      description: {
        story:
          "`panel-title-loading` pose un squelette dans la ligne du titre tant que l'objet charge, plutôt " +
          "qu'un mot qui change. Il est en `emphasis=\"strong\"` : le squelette par défaut a pour fond " +
          "`bg-neutral`, le sol même du panneau, et y serait invisible. Le groupe garde un nom pendant ce " +
          "temps : celui de la rubrique.",
      },
    },
  },
  render: projectStory(true),
}

const RAIL_MODULES = ['ID', 'Scan', 'Yield', 'Data'] as const
const RAIL_MORE = ['Survey', 'Forest', 'Redd+', 'Inset', 'Carbone'] as const

/**
 * **Le rail empilé** (ADR-0246) : le rail de la coquille de l’app porte les modules par leur nom. Chaque élément est une
 * cellule de 72 × 64 — le glyphe (24) au-dessus du nom (`label-md-strong`, une ligne coupée) — et la pastille couvre la
 * cellule entière. Les modules sont posés sur **un plateau** (`SideNavGroup variant="bordered"`, sans fond, contour
 * `border-default` — ADR-0262 : le rail est passé sur `bg-shell-tray`, où le plateau rempli s’effaçait) ; un survol prend `bg-shell-rail`.
 * Quatre modules visibles, les autres sous **« Plus de modules »** (`#more`) : le chevron, dernier du plateau, déplie vers
 * le bas et pivote ; si la place manque, seule la partie dépliée défile. Paramètres au pied (`#footer`), en glyphe seul et
 * info-bulle (`label-visible="false"`), comme le chevron.
 */
export const StackedRail: Story = {
  name: 'Rail empilé',
  render: () => ({
    components: { SideNavigation, SideNavItem, SideNavGroup, ModuleIcon },
    setup: () => ({ value: ref('Scan'), expanded: ref(true), RAIL_MODULES, RAIL_MORE }),
    template: `
      <div style="height:640px;display:flex">
        <SideNavigation v-model="value" collapsed rail-layout="stacked" :toggle="false" aria-label="Application">
          <SideNavItem value="accueil" icon="house" label="Accueil" />
          <SideNavGroup label="Modules" variant="bordered" v-model:expanded="expanded">
            <SideNavItem v-for="m in RAIL_MODULES" :key="m" :value="m" :label="m">
              <ModuleIcon :module="m" variant="illustration" :size="24" :aria-label="null" />
            </SideNavItem>
            <template #more>
              <SideNavItem v-for="m in RAIL_MORE" :key="m" :value="m" :label="m">
                <ModuleIcon :module="m" variant="illustration" :size="24" :aria-label="null" />
              </SideNavItem>
            </template>
          </SideNavGroup>
          <template #footer>
            <SideNavItem value="parametres" icon="settings" label="Paramètres" :label-visible="false" />
          </template>
        </SideNavigation>
        <div style="flex:1;background:var(--ds-bg-shell)" />
      </div>`,
  }),
}

/**
 * ADR-0247 — the panel apart from the rail. The rail runs the full height, the
 * bar runs from the rail to the edge, and the panel opens under the bar and
 * pushes the page: the bar never moves. The toggle stays at the rail's head,
 * disabled where there is no panel (Accueil).
 */
const MODULE_PAGES: Record<string, { value: string; icon: string; label: string }[]> = {
  Scan: [
    { value: 'carte', icon: 'map', label: 'Carte' },
    { value: 'parcelles', icon: 'layers', label: 'Parcelles' },
    { value: 'producteurs', icon: 'users', label: 'Producteurs' },
    { value: 'rapports', icon: 'chart-column', label: 'Rapports' },
  ],
  Yield: [
    { value: 'projets', icon: 'file-text', label: 'Projets' },
    { value: 'carte', icon: 'map', label: 'Carte' },
  ],
  parametres: [
    { value: 'profil', icon: 'users', label: 'Profil' },
    { value: 'notifications', icon: 'bell', label: 'Notifications' },
    { value: 'facturation', icon: 'credit-card', label: 'Facturation' },
  ],
}

export const SeparatedPanel: Story = {
  name: 'Rail et panneau séparés',
  render: () => ({
    components: { SideNavigation, SideNavItem, SideNavGroup, SideNavPanel, ModuleIcon },
    setup() {
      const value = ref('Scan')
      const page = ref('carte')
      const open = ref(true)
      const expanded = ref(true)
      watch(value, (v) => { page.value = MODULE_PAGES[v]?.[0]?.value ?? '' })
      return { value, page, open, expanded, RAIL_MODULES, RAIL_MORE, MODULE_PAGES }
    },
    template: `
      <div style="height:640px;display:grid;grid-template-columns:auto 1fr;grid-template-rows:72px 1fr;background:var(--ds-bg-shell)">
        <SideNavigation
          v-model="value"
          v-model:open="open"
          toggle="rail"
          rail-layout="stacked"
          :panel-id="MODULE_PAGES[value] ? 'pages' : undefined"
          aria-label="Application"
          style="grid-row:1 / 3"
        >
          <SideNavItem value="accueil" icon="house" label="Accueil" />
          <SideNavGroup label="Modules" variant="bordered" v-model:expanded="expanded">
            <SideNavItem v-for="m in RAIL_MODULES" :key="m" :value="m" :label="m">
              <ModuleIcon :module="m" variant="illustration" :size="24" :aria-label="null" />
            </SideNavItem>
            <template #more>
              <SideNavItem v-for="m in RAIL_MORE" :key="m" :value="m" :label="m">
                <ModuleIcon :module="m" variant="illustration" :size="24" :aria-label="null" />
              </SideNavItem>
            </template>
          </SideNavGroup>
          <template #footer>
            <SideNavItem value="parametres" icon="settings" label="Paramètres" :label-visible="false" />
          </template>
        </SideNavigation>
        <div data-bar style="display:flex;align-items:center;padding:0 16px;font:var(--ds-font-label-lg-strong);color:var(--ds-text-strong)">Barre</div>
        <div style="display:flex;min-height:0;padding:0 12px 12px 0">
          <SideNavPanel
            v-if="MODULE_PAGES[value]"
            id="pages"
            v-model="page"
            v-model:open="open"
            aria-label="Pages du module"
          >
            <SideNavItem v-for="p in MODULE_PAGES[value]" :key="value + p.value" :value="p.value" :icon="p.icon" :label="p.label" />
          </SideNavPanel>
          <div data-surface style="flex:1;border-radius:var(--ds-radius-surface);background:var(--ds-bg-default)" />
        </div>
      </div>`,
  }),
}

/**
 * ADR-0262 — **la coquille du produit** : le rail empilé sur `bg-shell-tray`, survol `bg-shell-rail` ; les modules dans
 * un groupe **`variant="bordered"`** (sans fond, contour `border-default`) ; la bascule du panneau **placée par la
 * coquille** — `toggle="shell"` garde la forme du rail sans rien dessiner en tête, `SideNavToggle` (carré `ghost md`) se
 * pose dans la barre au-dessus de la colonne du panneau, `v-model:open` partagé. Le panneau a 16 de marge de côté.
 */
export const ShellToggle: Story = {
  name: 'Coquille — bascule dans la barre',
  render: () => ({
    components: { SideNavigation, SideNavItem, SideNavGroup, SideNavPanel, SideNavToggle, ModuleIcon },
    setup() {
      const value = ref('Scan')
      const page = ref('carte')
      const open = ref(true)
      const expanded = ref(true)
      watch(value, (v) => { page.value = MODULE_PAGES[v]?.[0]?.value ?? '' })
      return { value, page, open, expanded, RAIL_MODULES, RAIL_MORE, MODULE_PAGES }
    },
    template: `
      <div style="height:640px;display:grid;grid-template-columns:auto 1fr;grid-template-rows:72px 1fr;background:var(--ds-bg-shell)">
        <SideNavigation
          v-model="value"
          toggle="shell"
          rail-layout="stacked"
          aria-label="Application"
          style="grid-row:1 / 3"
        >
          <SideNavItem value="accueil" icon="house" label="Accueil" />
          <SideNavGroup label="Modules" variant="bordered" v-model:expanded="expanded">
            <SideNavItem v-for="m in RAIL_MODULES" :key="m" :value="m" :label="m">
              <ModuleIcon :module="m" variant="illustration" :size="24" :aria-label="null" />
            </SideNavItem>
            <template #more>
              <SideNavItem v-for="m in RAIL_MORE" :key="m" :value="m" :label="m">
                <ModuleIcon :module="m" variant="illustration" :size="24" :aria-label="null" />
              </SideNavItem>
            </template>
          </SideNavGroup>
          <template #footer>
            <SideNavItem value="parametres" icon="settings" label="Paramètres" :label-visible="false" />
          </template>
        </SideNavigation>
        <div data-bar style="display:flex;align-items:center;gap:24px;padding:0 16px;font:var(--ds-font-label-lg-strong);color:var(--ds-text-strong)">
          <SideNavToggle v-model:open="open" :panel-id="MODULE_PAGES[value] ? 'pages-shell' : undefined" />
          Barre
        </div>
        <div style="display:flex;min-height:0;padding:0 12px 12px 0">
          <SideNavPanel
            v-if="MODULE_PAGES[value]"
            id="pages-shell"
            v-model="page"
            v-model:open="open"
            aria-label="Pages du module"
          >
            <SideNavItem v-for="p in MODULE_PAGES[value]" :key="value + p.value" :value="p.value" :icon="p.icon" :label="p.label" />
          </SideNavPanel>
          <div data-surface style="flex:1;border-radius:var(--ds-radius-surface);background:var(--ds-bg-default)" />
        </div>
      </div>`,
  }),
}

/**
 * ADR-0248 — places are fixed. The current module stays where the product put
 * it, in the folded part, and the group unfolds itself so the pill can land.
 * Folded by hand, it stays folded: the pill goes with the part, and the
 * chevron carries a dot.
 */
export const StackedRailCurrentInMore: Story = {
  name: 'Rail empilé — module courant replié',
  render: () => ({
    components: { SideNavigation, SideNavItem, SideNavGroup, ModuleIcon },
    setup: () => ({ value: ref('Forest'), expanded: ref(false), RAIL_MODULES, RAIL_MORE }),
    template: `
      <div style="height:640px;display:flex">
        <SideNavigation v-model="value" collapsed rail-layout="stacked" :toggle="false" aria-label="Application">
          <SideNavItem value="accueil" icon="house" label="Accueil" />
          <SideNavGroup label="Modules" variant="bordered" v-model:expanded="expanded">
            <SideNavItem v-for="m in RAIL_MODULES" :key="m" :value="m" :label="m">
              <ModuleIcon :module="m" variant="illustration" :size="24" :aria-label="null" />
            </SideNavItem>
            <template #more>
              <SideNavItem v-for="m in RAIL_MORE" :key="m" :value="m" :label="m">
                <ModuleIcon :module="m" variant="illustration" :size="24" :aria-label="null" />
              </SideNavItem>
            </template>
          </SideNavGroup>
          <template #footer>
            <SideNavItem value="parametres" icon="settings" label="Paramètres" :label-visible="false" />
          </template>
        </SideNavigation>
        <div style="flex:1;background:var(--ds-bg-shell)" />
      </div>`,
  }),
}
