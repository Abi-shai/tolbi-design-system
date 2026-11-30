import type { Meta, StoryObj } from '@storybook/vue3'
import ReportBlock from './ReportBlock.vue'
import { DetailList } from '../DetailList'
import { Table } from '../Table'

const meta: Meta<typeof ReportBlock> = {
  title: 'Structure/Report/Block',
  component: ReportBlock,
  tags: ['wip'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Le bloc de données d’un rapport (ADR-0254) — le seul cadre où se posent la fiche, les courbes, les cartes, les ' +
          'tableaux, les équations, les annexes : un pavé gris, **sa légende au-dessus** (une phrase qui dit ce que le bloc ' +
          'montre, jamais « Figure n » ni « Tableau n ») et **sa source dessous, en italique**. Les blocs se suivent à 24 px ; ' +
          'dedans, 16 px de marge, 12 entre la légende et le contenu, 8 avant la source. Rien ne réagit, il ne se coupe ' +
          'jamais entre deux pages.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof ReportBlock>

export const Default: Story = {
  name: 'Un tableau dans son bloc',
  render: () => ({
    components: { ReportBlock, Table },
    setup: () => ({
      columns: [{ key: 'year', label: 'Année' }, { key: 'stock', label: 'Stock (tCO2e)', numeric: true }],
      rows: [{ id: 1, year: '2024', stock: '12 381' }, { id: 2, year: '2025', stock: '12 201' }],
    }),
    template: `
      <div style="max-width:42rem">
        <ReportBlock caption="Le stock de carbone du projet, par année" source="Source : TOLBI, suivi satellite 2021–2025.">
          <Table print :framed="false" :columns="columns" :rows="rows" />
        </ReportBlock>
      </div>`,
  }),
}

/** Sans légende ni source : la fiche d’identité, qui se nomme par ses libellés. */
export const Bare: Story = {
  name: 'Sans légende',
  render: () => ({
    components: { ReportBlock, DetailList },
    template: `
      <div style="max-width:42rem">
        <ReportBlock><DetailList print :items="[{ label: 'Localisation', value: 'Soubré, Côte d’Ivoire' }, { label: 'Parcelles', value: '28' }, { label: 'Identifiant registre' }]" /></ReportBlock>
      </div>`,
  }),
}
