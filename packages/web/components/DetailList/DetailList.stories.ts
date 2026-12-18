import type { Meta, StoryObj } from '@storybook/vue3'
import DetailList from './DetailList.vue'
import { Badge } from '../Badge'

const meta: Meta<typeof DetailList> = {
  title: 'Données/DetailList',
  tags: ['wip'],
  component: DetailList,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Une liste de `DetailRow` (ADR-0253) — la fiche d’identité d’un rapport, les repères d’une fiche. Elle porte ce ' +
          'que chaque appelant faisait à sa façon : le `<dl>` autour des lignes, et **jamais de case vide** — « — » à ' +
          'l’encre qui s’efface, lu `emptyLabel`.\n\n' +
          '**Deux colonnes au-delà de 8 lignes**, sauf `columns` ; elles se lisent de haut en bas puis de gauche à droite, ' +
          'et repassent à une sous 30rem de leur propre largeur. Une valeur riche (un badge) passe par `#value-<key>`.\n\n' +
          '`wip` : ses premiers appels sont les rapports d’etolbi, pas encore adoptés.',
      },
    },
  },
  argTypes: {
    columns: { control: 'inline-radio', options: [undefined, 1, 2], description: 'Absente : une colonne jusqu’à 8 lignes, deux au-delà.', table: { category: 'Apparence', type: { summary: '1 | 2' } } },
    emptyLabel: { control: 'text', table: { category: 'Contenu', defaultValue: { summary: "'non renseigné'" } } },
  },
}

export default meta
type Story = StoryObj<typeof meta>

const IDENTITY = [
  { label: 'Projet', value: 'Soubré — suivi agroforesterie' },
  { label: 'Préparé pour', value: 'TOLBI OS' },
  { label: 'Période', value: '2021 → 2025' },
  { label: 'Parcelles', value: '28 parcelles · 385 ha' },
  { label: 'Méthode', value: 'Indicateurs satellite : carbone, biomasse, hauteur de canopée, couvert arboré' },
]

/** Cinq lignes, une colonne ; une valeur longue passe à la ligne. */
export const Default: Story = {
  name: 'Une colonne',
  render: () => ({
    components: { DetailList },
    setup: () => ({ IDENTITY }),
    template: `<div style="max-width:36rem"><DetailList :items="IDENTITY" /></div>`,
  }),
}

/** Une valeur manquante n’est jamais une case vide : « — », lu « non renseigné ». */
export const Missing: Story = {
  name: 'Valeur manquante',
  render: () => ({
    components: { DetailList },
    setup: () => ({ items: [{ label: 'Project ID', value: null }, { label: 'EORI' }, { label: 'Référence', value: 'TOS-ARR-2026-78963', mono: true }] }),
    template: `<div style="max-width:36rem"><DetailList :items="items" /></div>`,
  }),
}

/** Douze lignes : deux colonnes d’office. */
export const TwoColumns: Story = {
  name: 'Au-delà de 8 lignes',
  render: () => ({
    components: { DetailList },
    setup: () => ({
      items: [
        { label: 'Culture', value: 'Maïs' }, { label: 'Saison', value: '2025' }, { label: 'Période', value: '1 juil. → 30 nov.' },
        { label: 'Surface', value: '209,7 ha' }, { label: 'Parcelles', value: 195 }, { label: 'Producteurs', value: 195 },
        { label: 'Communes', value: 2 }, { label: 'Région', value: 'Kolda' }, { label: 'Modèle', value: 'Sentinel-2, 10 m' },
        { label: 'Modélisées', value: '193/195' }, { label: 'Référence', value: 'TOS-YLD-2025-00362', mono: true }, { label: 'Édité le', value: '30 nov. 2026' },
      ],
    }),
    template: `<div style="max-width:48rem"><DetailList :items="items" /></div>`,
  }),
}

/** Un statut dans une ligne : le slot `#value-<key>`. */
export const RichValue: Story = {
  name: 'Valeur riche',
  render: () => ({
    components: { DetailList, Badge },
    setup: () => ({ items: [{ label: 'Référence', value: 'TOS-ARR-2026-78963', mono: true }, { key: 'status', label: 'Statut' }, { label: 'Période', value: '2016 → 2026' }] }),
    template: `
      <div style="max-width:36rem">
        <DetailList :items="items">
          <template #value-status><Badge label="Figée" tone="neutral" size="sm" /></template>
        </DetailList>
      </div>`,
  }),
}
