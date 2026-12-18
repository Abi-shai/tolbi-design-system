import type { Meta, StoryObj } from '@storybook/vue3'
import { ref } from 'vue'
import TableToolbar from './TableToolbar.vue'
import Table from './Table.vue'
import { Button } from '../Button'
import type { TableColumn, TableRow } from './Table.vue'

/**
 * Ce avec quoi on cherche et trie une liste (ADR-0258) : au-dessus d'un `Table`, hors du tableau, à `spacing-lg` de lui.
 * Une recherche de 20rem, « Filtrer », et une action poussée à droite (`#action`). `wip` : les styles de filtre ne sont
 * pas décidés — des puces viendront dans `#filters`, après « Filtrer », sans changer la hauteur de la barre.
 */
const meta: Meta<typeof TableToolbar> = {
  title: 'Données/Table/Toolbar',
  component: TableToolbar,
  tags: ['wip'],
  parameters: { layout: 'padded' },
}
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: 'Au-dessus d’un tableau',
  render: () => ({
    components: { TableToolbar, Table, Button },
    setup: () => {
      const search = ref('')
      const columns: TableColumn[] = [
        { key: 'name', label: 'Producteur', primary: true, secondary: 'kind', avatar: (row) => ({ initials: String(row.initials) }) },
        { key: 'amount', label: 'Crédit utilisé', numeric: true },
      ]
      const rows: TableRow[] = [
        { id: 1, name: 'Awa Ndiaye', initials: 'AN', kind: 'Individuel · 2 ha', amount: '1 250 000 F' },
        { id: 2, name: 'Moussa Traoré', initials: 'MT', kind: 'Individuel · 17,5 ha', amount: '5 040 000 F' },
      ]
      return { search, columns, rows }
    },
    template: `
      <div style="max-width:960px;display:flex;flex-direction:column;gap:var(--ds-spacing-lg)">
        <TableToolbar v-model:search="search" search-placeholder="Rechercher un producteur" search-label="Rechercher un producteur">
          <template #action><Button variant="secondary-gray" icon-leading="plus" label="Ajouter un producteur" /></template>
        </TableToolbar>
        <Table :columns="columns" :rows="rows.filter(r => String(r.name).toLowerCase().includes(search.toLowerCase()))" :page-sizes="[]" />
      </div>
    `,
  }),
}

/** Sans action : la recherche et « Filtrer » seuls. */
export const WithoutAction: Story = {
  name: 'Sans action',
  render: () => ({
    components: { TableToolbar },
    setup: () => ({ search: ref('') }),
    template: '<div style="max-width:960px"><TableToolbar v-model:search="search" search-placeholder="Rechercher un contrat" /></div>',
  }),
}

/** `size="sm"` : 38px, la hauteur d'une barre de filtres dense (ADR-0108). */
export const Small: Story = {
  name: 'Petite',
  render: () => ({
    components: { TableToolbar, Button },
    setup: () => ({ search: ref('') }),
    template: `
      <div style="max-width:960px"><TableToolbar v-model:search="search" size="sm" search-placeholder="Rechercher">
        <template #action><Button variant="secondary-gray" size="sm" icon-leading="download" label="Exporter" /></template>
      </TableToolbar></div>
    `,
  }),
}
