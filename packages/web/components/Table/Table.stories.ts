import type { Meta, StoryObj } from '@storybook/vue3'
import { computed, ref } from 'vue'
import Table from './Table.vue'
import TableColumnMenu from './TableColumnMenu.vue'
import type { TableColumn, TableRow, TableSort } from './Table.vue'
import { IconButton } from '../IconButton'
import { Avatar } from '../Avatar'
import { Badge } from '../Badge'

const meta: Meta<typeof Table> = {
  title: 'Données/Table',
  component: Table,
  tags: ['stable'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Tableau de données avec sélection par case à cocher, cellules personnalisables via slots, et pagination ' +
          'intégrée. ADR-0080 (planche validée le 27 oct.) : le **tri** se montre sur la colonne triée seulement, les ' +
          'autres en donnent l’aperçu au survol et au focus ; une **ligne s’ouvre par son nom** (`rowLink` ou ' +
          '`@row-click`) — un vrai lien, et un clic ailleurs sur la ligne lui est confié ; les **colonnes figées** ' +
          '(`fixed`) restent en place et un filet marque leur bord tant que du contenu passe dessous ; ' +
          '`visibleColumns` se règle avec `TableColumnMenu` ; le pied dit le rang, la taille de page et les pages. ' +
          'Le tableau ne trie ni ne pagine lui-même : il émet, le produit charge. ADR-0090 : `stickyHeader` garde '+
          'l’en-tête en haut de l’écran pendant que la page défile (`--ds-table-sticky-top` pour passer sous la '+
          'barre du produit), et `pageSizes` vide retire « Lignes par page » en gardant « 1–25 sur 42 ».',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof Table>

const COLUMNS: TableColumn[] = [
  { key: 'name',    label: 'Nom',             minWidth: 220 },
  { key: 'status',  label: 'Statut',           width: 120 },
  { key: 'role',    label: 'Rôle',            width: 176, help: 'Niveau d\'accès au tableau de bord et aux outils d\'analyse.' },
  { key: 'email',   label: 'Adresse e-mail',  width: 220 },
  { key: 'tags',    label: 'Entreprise',      width: 280 },
  { key: 'actions', label: '',                width: 80, align: 'right', actions: true },
]

const TAG_COLORS = ['brand', 'blue', 'purple', 'orange', 'success', 'pink', 'indigo'] as const

const ROWS: TableRow[] = [
  { id: 1,  name: 'Kofi Acheampong',   handle: '@kofi.a',    status: 'Actif',     role: 'Administrateur', email: 'kofi.acheampong@tolbi.co',  tags: ['Côte d\'Ivoire', 'Maïs'] },
  { id: 2,  name: 'Amélie Traoré',     handle: '@amelie.t',  status: 'Actif',     role: 'Analyste',       email: 'amelie.traore@tolbi.co',    tags: ['Sénégal', 'Riz', 'Coton'] },
  { id: 3,  name: 'Moussa Diallo',     handle: '@moussa.d',  status: 'Inactif',   role: 'Éditeur',        email: 'moussa.diallo@tolbi.co',    tags: ['Mali', 'Sorgho'] },
  { id: 4,  name: 'Fatoumata Balde',   handle: '@fatou.b',   status: 'Actif',     role: 'Analyste',       email: 'fatoumata.balde@tolbi.co',  tags: ['Guinée'] },
  { id: 5,  name: 'Koffi Mensah',      handle: '@koffi.m',   status: 'En attente',role: 'Éditeur',        email: 'koffi.mensah@tolbi.co',     tags: ['Togo', 'Manioc', 'Igname'] },
  { id: 6,  name: 'Nadia Coulibaly',   handle: '@nadia.c',   status: 'Actif',     role: 'Administrateur', email: 'nadia.coulibaly@tolbi.co',  tags: ['Burkina Faso', 'Coton'] },
  { id: 7,  name: 'Ibrahim Sawadogo',  handle: '@ibrahim.s', status: 'Actif',     role: 'Analyste',       email: 'ibrahim.sawadogo@tolbi.co', tags: ['Burkina Faso'] },
  { id: 8,  name: 'Aya Koné',          handle: '@aya.k',     status: 'Inactif',   role: 'Éditeur',        email: 'aya.kone@tolbi.co',         tags: ['Côte d\'Ivoire', 'Cacao'] },
  { id: 9,  name: 'Seydou Ouédraogo',  handle: '@seydou.o',  status: 'Actif',     role: 'Analyste',       email: 'seydou.ouedraogo@tolbi.co', tags: ['Burkina Faso', 'Sésame'] },
  { id: 10, name: 'Mariam Diabaté',    handle: '@mariam.d',  status: 'Actif',     role: 'Éditeur',        email: 'mariam.diabate@tolbi.co',   tags: ['Mali', 'Riz'] },
]

function statusColor(status: string) {
  if (status === 'Actif') return 'success'
  if (status === 'Inactif') return 'gray'
  return 'warning'
}

function initials(name: string) {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

export const Default: Story = {
  name: 'Membres de l\'équipe',
  render: () => ({
    components: { Table, Avatar, Badge, IconButton },
    setup() {
      const selected = ref<(string | number)[]>([])
      return { selected, COLUMNS, ROWS, TAG_COLORS, statusColor, initials }
    },
    template: `
      <Table
        :columns="COLUMNS"
        :rows="ROWS"
        v-model="selected"
        :selectable="true"
      >
        <template #cell-name="{ row }">
          <div style="display:flex;align-items:center;gap:12px;min-width:0">
            <Avatar size="sm" :initials="initials(row.name)" />
            <div style="min-width:0">
              <div style="font-family:var(--ds-typography-font-family-poppins);font-size:0.875rem;font-weight:500;color:var(--ds-text-strong);line-height:1.25rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{ row.name }}</div>
              <div style="font-family:var(--ds-typography-font-family-poppins);font-size:0.75rem;color:var(--ds-text-subtle);line-height:1.125rem">{{ row.handle }}</div>
            </div>
          </div>
        </template>

        <template #cell-status="{ row }">
          <Badge :label="row.status" :color="statusColor(row.status)" dot />
        </template>

        <template #cell-tags="{ row }">
          <div style="display:flex;flex-wrap:nowrap;align-items:center;gap:4px;overflow:hidden">
            <Badge
              v-for="(tag, i) in row.tags.slice(0, 3)"
              :key="tag"
              :label="tag"
              :color="TAG_COLORS[i % TAG_COLORS.length]"
              size="sm"
            />
            <Badge
              v-if="row.tags.length > 3"
              :label="'+' + (row.tags.length - 3)"
              tone="neutral"
              size="sm"
            />
          </div>
        </template>

        <template #cell-actions="{ row }">
          <div style="display:flex;align-items:center;justify-content:flex-end;">
            <IconButton icon="pencil" size="xs" variant="subtle" :ariaLabel="'Modifier ' + row.name" />
            <IconButton icon="trash-2" size="xs" variant="subtle" tone="danger" :ariaLabel="'Supprimer ' + row.name" />
          </div>
        </template>
      </Table>
    `,
  }),
}

export const WithPagination: Story = {
  name: 'Avec pagination',
  render: () => ({
    components: { Table, Avatar, Badge, IconButton },
    setup() {
      const PAGE_SIZE = 5
      const currentPage = ref(1)
      const selected = ref<(string | number)[]>([])
      const totalPages = Math.ceil(ROWS.length / PAGE_SIZE)

      const pagedRows = () =>
        ROWS.slice((currentPage.value - 1) * PAGE_SIZE, currentPage.value * PAGE_SIZE)

      return { selected, COLUMNS, pagedRows, currentPage, totalPages, TAG_COLORS, statusColor, initials }
    },
    template: `
      <Table
        :columns="COLUMNS"
        :rows="pagedRows()"
        v-model="selected"
        :selectable="true"
        :current-page="currentPage"
        :total-pages="totalPages"
        @page-change="p => currentPage = p"
      >
        <template #cell-name="{ row }">
          <div style="display:flex;align-items:center;gap:12px;min-width:0">
            <Avatar size="sm" :initials="initials(row.name)" />
            <div style="min-width:0">
              <div style="font-family:var(--ds-typography-font-family-poppins);font-size:0.875rem;font-weight:500;color:var(--ds-text-strong);line-height:1.25rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{ row.name }}</div>
              <div style="font-family:var(--ds-typography-font-family-poppins);font-size:0.75rem;color:var(--ds-text-subtle);line-height:1.125rem">{{ row.handle }}</div>
            </div>
          </div>
        </template>
        <template #cell-status="{ row }">
          <Badge :label="row.status" :color="statusColor(row.status)" dot />
        </template>
        <template #cell-tags="{ row }">
          <div style="display:flex;flex-wrap:nowrap;align-items:center;gap:4px;overflow:hidden">
            <Badge v-for="(tag, i) in row.tags.slice(0, 3)" :key="tag" :label="tag" :color="TAG_COLORS[i % TAG_COLORS.length]" size="sm" />
            <Badge v-if="row.tags.length > 3" :label="'+' + (row.tags.length - 3)" tone="neutral" size="sm" />
          </div>
        </template>
        <template #cell-actions="{ row }">
          <div style="display:flex;align-items:center;justify-content:flex-end;">
            <IconButton icon="pencil" size="xs" variant="subtle" :ariaLabel="'Modifier ' + row.name" />
            <IconButton icon="trash-2" size="xs" variant="subtle" tone="danger" :ariaLabel="'Supprimer ' + row.name" />
          </div>
        </template>
      </Table>
    `,
  }),
}

export const Loading: Story = {
  name: 'Chargement',
  render: () => ({
    components: { Table },
    setup() {
      return { columns: COLUMNS, rows: [] as TableRow[] }
    },
    template: `<Table :columns="columns" :rows="rows" :selectable="true" :loading="true" :loading-rows="6" />`,
  }),
}

export const Empty: Story = {
  name: 'État vide',
  render: () => ({
    components: { Table },
    setup() {
      return {
        columns: COLUMNS.slice(0, 4),
        rows: [] as TableRow[],
      }
    },
    template: `<Table :columns="columns" :rows="rows" empty-text="Aucun membre trouvé." />`,
  }),
}

/**
 * ADR-0026: skeleton → content is the most-watched transition in a data product,
 * because it fires on every page load. Toggle it and watch the shimmer hand over
 * rather than snap.
 */
export const LoadingHandover: Story = {
  name: 'Loading handover',
  render: () => ({
    setup: () => ({ loading: ref(true), columns: COLUMNS, rows: ROWS }),
    components: { Table },
    template: `
      <div style="display: flex; flex-direction: column; gap: var(--ds-spacing-xl); align-items: flex-start;">
        <button
          id="toggle-loading"
          type="button"
          @click="loading = !loading"
          style="font: var(--ds-font-label-lg); padding: var(--ds-control-padding-sm);
                 border: var(--ds-border-width-default) solid var(--ds-border-default);
                 border-radius: var(--ds-radius-control); background: var(--ds-bg-default); cursor: pointer;"
        >{{ loading ? 'Charger' : 'Recharger' }}</button>
        <Table :columns="columns" :rows="rows" :loading="loading" />
      </div>
    `,
  }),
}

/* ── The product's list (ADR-0080) ────────────────────────────────── */

const PROJECT_COLUMNS: TableColumn[] = [
  { key: 'name',     label: 'Nom du projet', width: 260, sortable: true, fixed: 'start', hideable: false },
  { key: 'norm',     label: 'Norme',         width: 120, sortable: true },
  { key: 'area',     label: 'Surface (ha)',  width: 150, sortable: true, align: 'right' },
  { key: 'polygons', label: 'Polygones',     width: 140, sortable: true, align: 'right' },
  { key: 'created',  label: 'Créé le',       width: 150, sortable: true },
  { key: 'status',   label: 'Statut',        width: 130, sortable: true },
  { key: 'region',   label: 'Région',        width: 160, sortable: true },
  { key: 'actions',  label: '',              width: 104, fixed: 'end', hideable: false, align: 'right', actions: true },
]

const NAMES = ['Coops Bayan Cocoa', 'Deforestation Assessment', 'Analyse RDUE Périmètre 62590', 'Test analogue', 'Soubré — lot de 128 parcelles', 'Gripazo coopérative', 'Daloa — campagne 2025', 'Méagui Nord', 'Divo — producteurs certifiés', 'Guiglo Ouest']
const REGIONS = ['Nawa', 'Haut-Sassandra', 'Lôh-Djiboua', 'Cavally', 'Gôh']
const PROJECTS: TableRow[] = Array.from({ length: 42 }, (_, i) => {
  const day = new Date(2025, 0, 5 + i * 7)
  return {
    id: i + 1,
    name: `${NAMES[i % NAMES.length]}${i >= NAMES.length ? ` ${Math.floor(i / NAMES.length) + 1}` : ''}`,
    norm: 'EUDR',
    area: Math.round(((i * 7919) % 250000) + 50) / 100,
    polygons: (i * 37) % 250 + 1,
    created: day,
    status: i % 9 === 3 ? 'En cours' : 'Terminé',
    region: REGIONS[i % REGIONS.length],
  }
})

const NUMBER = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const DATE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })

/**
 * La liste des projets EUDR, telle que la planche l’a tranchée : « Colonnes » à droite de la barre, tri, ligne qui
 * s’ouvre par son nom, nom et actions figés, pied complet. Le tri et la pagination sont faits ici, dans la story —
 * dans le produit, le serveur les fait.
 */
export const ProjectList: Story = {
  name: 'Liste des projets',
  parameters: { layout: 'padded' },
  render: () => ({
    components: { Table, TableColumnMenu, Badge, IconButton },
    setup() {
      const sort = ref<TableSort | null>({ key: 'created', direction: 'descending' })
      const page = ref(1)
      const size = ref(10)
      const visible = ref(PROJECT_COLUMNS.filter(c => c.key !== 'region').map(c => c.key))
      const opened = ref('—')
      const sorted = computed(() => {
        const s = sort.value
        if (!s) return PROJECTS
        const k = s.key
        return [...PROJECTS].sort((a, b) => {
          const x = a[k] as never, y = b[k] as never
          const d = x < y ? -1 : x > y ? 1 : 0
          return s.direction === 'ascending' ? d : -d
        })
      })
      const rows = computed(() => sorted.value.slice((page.value - 1) * size.value, page.value * size.value))
      return {
        columns: PROJECT_COLUMNS, sort, page, size, visible, rows, opened, total: PROJECTS.length,
        link: (row: TableRow) => `#projet-${row.id}`,
        number: (n: number) => NUMBER.format(n), date: (d: Date) => DATE.format(d),
      }
    },
    template: `
      <div style="display:flex; flex-direction:column; gap:var(--ds-spacing-xl);">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:var(--ds-spacing-lg);">
          <span style="font:var(--ds-font-body-md); color:var(--ds-text-subtle);">Ouvert : {{ opened }}</span>
          <TableColumnMenu :columns="columns" v-model="visible" :default-value="columns.filter(c => c.key !== 'region').map(c => c.key)" />
        </div>
        <Table
          :columns="columns"
          :rows="rows"
          :visible-columns="visible"
          v-model:sort="sort"
          :row-link="link"
          :current-page="page"
          :total="total"
          v-model:page-size="size"
          item-label="projets"
          @page-change="p => page = p"
          @click.capture="e => { const a = e.target.closest && e.target.closest('a'); if (a) { e.preventDefault(); opened = a.textContent.trim() } }"
        >
          <template #cell-area="{ value }">{{ number(value) }}</template>
          <template #cell-created="{ value }">{{ date(value) }}</template>
          <template #cell-status="{ value }">
            <Badge :label="value" :tone="value === 'Terminé' ? 'success' : 'warning'" size="sm" />
          </template>
          <template #cell-actions="{ row }">
            <div style="display:flex; justify-content:flex-end;">
              <IconButton icon="pencil" size="xs" variant="subtle" :ariaLabel="'Modifier ' + row.name" @click="opened = 'modifier ' + row.name" />
              <IconButton icon="trash-2" size="xs" variant="subtle" tone="danger" :ariaLabel="'Supprimer ' + row.name" @click="opened = 'supprimer ' + row.name" />
            </div>
          </template>
        </Table>
      </div>
    `,
  }),
}

/** Dans une colonne étroite : le nom et les actions restent, le reste défile dessous ; le filet ne paraît que du côté où du contenu passe. */
export const FixedColumns: Story = {
  name: 'Colonnes figées',
  render: () => ({
    components: { Table, Badge, IconButton },
    setup: () => ({ columns: PROJECT_COLUMNS, rows: PROJECTS.slice(0, 5), number: (n: number) => NUMBER.format(n), date: (d: Date) => DATE.format(d) }),
    template: `
      <div style="max-width:760px;">
        <Table :columns="columns" :rows="rows" :sort="{ key: 'created', direction: 'descending' }">
          <template #cell-area="{ value }">{{ number(value) }}</template>
          <template #cell-created="{ value }">{{ date(value) }}</template>
          <template #cell-status="{ value }">
            <Badge :label="value" :tone="value === 'Terminé' ? 'success' : 'warning'" size="sm" />
          </template>
          <template #cell-actions="{ row }">
            <div style="display:flex; justify-content:flex-end;">
              <IconButton icon="pencil" size="xs" variant="subtle" :ariaLabel="'Modifier ' + row.name" />
              <IconButton icon="trash-2" size="xs" variant="subtle" tone="danger" :ariaLabel="'Supprimer ' + row.name" />
            </div>
          </template>
        </Table>
      </div>
    `,
  }),
}

/**
 * Tout ce que le tableau écrit se règle : le pied (`locale`, `itemLabel`, `prevLabel`, `nextLabel`, `pageSizeLabel`,
 * `ofLabel`, passés à `Pagination` tels quels — ADR-0077, point 26), le vide (`emptyText`), et le menu des colonnes
 * (`label`, `title`, `resetLabel`).
 */
export const InEnglish: Story = {
  name: 'En anglais',
  parameters: { layout: 'padded' },
  render: () => ({
    components: { Table, TableColumnMenu, Badge },
    setup() {
      const page = ref(1)
      const size = ref(10)
      const visible = ref(PROJECT_COLUMNS.filter(c => c.key !== 'region').map(c => c.key))
      const rows = computed(() => PROJECTS.slice((page.value - 1) * size.value, page.value * size.value))
      return { columns: PROJECT_COLUMNS, page, size, visible, rows, total: 1250, number: (n: number) => new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(n) }
    },
    template: `
      <div style="display:flex; flex-direction:column; gap:var(--ds-spacing-xl);">
        <div style="display:flex; justify-content:flex-end;">
          <TableColumnMenu :columns="columns" v-model="visible" label="Columns" title="Columns to show" reset-label="Reset" />
        </div>
        <Table
          :columns="columns"
          :rows="rows"
          :visible-columns="visible"
          :current-page="page"
          :total="total"
          v-model:page-size="size"
          item-label="projects"
          locale="en-US"
          prev-label="Previous"
          next-label="Next"
          page-size-label="Rows per page"
          of-label="of"
          empty-text="No projects"
          @page-change="p => page = p"
        >
          <template #cell-area="{ value }">{{ number(value) }}</template>
          <template #cell-created="{ value }">{{ value.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) }}</template>
          <template #cell-status="{ value }">
            <Badge :label="value === 'Terminé' ? 'Done' : 'Running'" :tone="value === 'Terminé' ? 'success' : 'warning'" size="sm" />
          </template>
        </Table>
      </div>
    `,
  }),
}

/**
 * `stickyHeader` : le tableau garde la hauteur de son contenu et défile avec la page, et l’en-tête reste collé en
 * haut de l’écran (ADR-0090). Le produit règle `--ds-table-sticky-top` sur la hauteur de ce qu’il garde en haut —
 * ici une fausse barre de 56 px. La colonne figée et le coin colonne figée × en-tête restent au-dessus du reste.
 */
export const StickyHeader: Story = {
  name: 'En-tête collé',
  parameters: { layout: 'fullscreen' },
  render: () => ({
    components: { Table, Badge, IconButton },
    setup() {
      const sort = ref<TableSort | null>({ key: 'created', direction: 'descending' })
      const rows = computed(() => {
        if (!sort.value) return PROJECTS
        const { key, direction } = sort.value
        const sign = direction === 'ascending' ? 1 : -1
        return [...PROJECTS].sort((a, b) => {
          const x = a[key] as string | number | Date, y = b[key] as string | number | Date
          return x < y ? -sign : x > y ? sign : 0
        })
      })
      return {
        columns: PROJECT_COLUMNS,
        rows,
        sort,
        number: (n: number) => NUMBER.format(n),
        date: (d: Date) => DATE.format(d),
      }
    },
    template: `
      <div style="--ds-table-sticky-top: 56px;">
        <div style="position:sticky;top:0;z-index:200;height:56px;display:flex;align-items:center;padding:0 24px;background:var(--ds-bg-default);border-bottom:1px solid var(--ds-border-subtle);font:var(--ds-font-label-lg-strong);color:var(--ds-text-strong)">
          Barre du produit — 56 px
        </div>
        <div style="padding:24px;">
          <Table :columns="columns" :rows="rows" sticky-header v-model:sort="sort">
            <template #cell-area="{ value }">{{ number(value) }}</template>
            <template #cell-created="{ value }">{{ date(value) }}</template>
            <template #cell-status="{ value }">
              <Badge :label="value" :tone="value === 'Terminé' ? 'success' : 'warning'" size="sm" />
            </template>
            <template #cell-actions="{ row }">
              <div style="display:flex; justify-content:flex-end;">
                <IconButton icon="pencil" size="xs" variant="subtle" :ariaLabel="'Modifier ' + row.name" />
                <IconButton icon="trash-2" size="xs" variant="subtle" tone="danger" :ariaLabel="'Supprimer ' + row.name" />
              </div>
            </template>
          </Table>
        </div>
      </div>
    `,
  }),
}

/**
 * Le rang sans le sélecteur : `:page-sizes="[]"` retire « Lignes par page » et garde « 1–25 sur 42 projets »
 * (ADR-0090). `pageSize` écrit le rang, `pageSizes` offre le choix — ce sont deux choses.
 */
export const RangeWithoutSizes: Story = {
  name: 'Rang sans sélecteur',
  render: () => ({
    components: { Table, Badge },
    setup() {
      const PAGE_SIZE = 25
      const currentPage = ref(1)
      return {
        columns: PROJECT_COLUMNS.filter(c => c.key !== 'actions'),
        rows: computed(() => PROJECTS.slice((currentPage.value - 1) * PAGE_SIZE, currentPage.value * PAGE_SIZE)),
        currentPage,
        total: PROJECTS.length,
        pageSize: PAGE_SIZE,
        number: (n: number) => NUMBER.format(n),
        date: (d: Date) => DATE.format(d),
      }
    },
    template: `
      <Table
        :columns="columns"
        :rows="rows"
        :current-page="currentPage"
        :total="total"
        :page-size="pageSize"
        :page-sizes="[]"
        item-label="projets"
        @page-change="p => currentPage = p"
      >
        <template #cell-area="{ value }">{{ number(value) }}</template>
        <template #cell-created="{ value }">{{ date(value) }}</template>
        <template #cell-status="{ value }">
          <Badge :label="value" :tone="value === 'Terminé' ? 'success' : 'warning'" size="sm" />
        </template>
      </Table>
    `,
  }),
}

/**
 * ADR-0136 — **une cellule sur deux lignes** : `secondary` (une clé de la ligne, ou une fonction de la ligne) écrit
 * une seconde ligne sous la valeur — le producteur sous le code de la parcelle, comme `Table/Cellule · Lignes=Deux` dans
 * Figma (`2709:1510`). `body-sm`, `text-subtle`, sur une ligne coupée en « … », dans l’alignement de la colonne ; la
 * cellule passe de 52 à 68px. Dans la cellule principale, elle se place **sous** le lien de la ligne, pas dedans : le
 * lien garde le nom seul. Un clic ailleurs sur la ligne l’ouvre toujours (`@row-click`).
 */
export const TwoLines: Story = {
  name: 'Cellule sur deux lignes',
  render: () => ({
    components: { Table },
    setup: () => {
      const loading = ref(false)
      const columns: TableColumn[] = [
        { key: 'code', label: 'Parcelle', primary: true, secondary: 'producer', width: '16rem' },
        { key: 'village', label: 'Village' },
        { key: 'area', label: 'Surface', numeric: true, secondary: (row) => `${row.share} % de la zone` },
      ]
      const rows: TableRow[] = [
        { id: 1, code: 'P-0412', producer: 'Traoré Moussa', village: 'Djoutougbo 2', area: '17,5 ha', share: '1,4' },
        { id: 2, code: 'P-0413', producer: 'Koné Aminata Fatoumata Bintou', village: 'Djoutougbo 2', area: '4,2 ha', share: '0,3' },
        { id: 3, code: 'P-0415', producer: 'Diallo Ibrahima', village: 'Sokoura', area: '9,8 ha', share: '0,8' },
        { id: 4, code: 'P-0419', producer: null, village: 'Kafiné 1', area: '12,1 ha', share: 1 },
      ]
      return { columns, rows, loading, open: (row: TableRow) => console.log('open', row.code) }
    },
    template: `
      <div style="max-width:720px;display:flex;flex-direction:column;gap:12px">
        <label style="font:var(--ds-font-body-sm)"><input type="checkbox" v-model="loading" /> Chargement</label>
        <Table :columns="columns" :rows="rows" :loading="loading" :page-sizes="[]" @row-click="open" />
      </div>
    `,
  }),
}

/**
 * ADR-0258 — **la cellule de tête** : quand les lignes sont des personnes ou des choses avec qui l'on traite — un
 * producteur, une coopérative —, `avatar` ouvre la première cellule sur un `Avatar` de 40 (photo, initiales, ou le glyphe
 * de ce qu'est la ligne), le nom en `body-md-emphasis` / `text-strong`, la méta en `secondary` 2 px dessous, coupés en
 * « … » — la ligne d'ARR et de dMRV. Décoratif : le nom dit qui. Le dessin du produit (Figma `96:313`).
 */
export const LeadCell: Story = {
  name: 'Cellule de tête (avatar, nom, méta)',
  render: () => ({
    components: { Table },
    setup: () => {
      const columns: TableColumn[] = [
        {
          key: 'name', label: 'Producteur', primary: true, width: '18rem',
          secondary: (row) => `${row.kind} · ${row.area}`,
          avatar: (row) => (row.kind === 'Coopérative' ? { icon: 'users' } : { initials: String(row.initials) }),
        },
        { key: 'status', label: 'Contrat' },
        { key: 'amount', label: 'Crédit utilisé', numeric: true },
      ]
      const rows: TableRow[] = [
        { id: 1, name: 'Awa Ndiaye', initials: 'AN', kind: 'Individuel', area: '2 ha', status: 'Reçu', amount: '1 250 000 F' },
        { id: 2, name: 'Moussa Traoré', initials: 'MT', kind: 'Individuel', area: '17,5 ha', status: 'À renseigner', amount: '5 040 000 F' },
        { id: 3, name: 'Coopérative Benkadi de Koutiala et environs', initials: 'CB', kind: 'Coopérative', area: '128 ha', status: 'Reçu', amount: '42 600 000 F' },
      ]
      return { columns, rows, open: (row: TableRow) => console.log('open', row.name) }
    },
    template: `<div style="max-width:720px"><Table :columns="columns" :rows="rows" :page-sizes="[]" @row-click="open" /></div>`,
  }),
}

/**
 * ADR-0258, amendé — **la ligne d'ARR et de dMRV** : `glyph` ouvre la cellule sur le dessin de la zone à **40** à
 * l'écran (24 sur papier, ADR-0254), puis la même ligne que l'avatar : le nom en `body-md-emphasis` / `text-strong`,
 * le lieu en `secondary` 2 px dessous.
 */
export const GlyphLine: Story = {
  name: 'Cellule de tête (glyphe, nom, lieu)',
  render: () => ({
    components: { Table },
    setup: () => {
      const glyph = { 'Éligible': 'done', 'En calcul': 'running', 'Non éligible': 'failed' } as const
      const columns: TableColumn[] = [
        {
          key: 'name', label: 'Zone', primary: true, width: '20rem',
          secondary: 'place',
          glyph: (row) => ({ kind: 'zone', status: glyph[row.status as keyof typeof glyph], seed: String(row.id) }),
        },
        { key: 'status', label: 'Statut' },
        { key: 'area', label: 'Surface', numeric: true },
      ]
      const rows: TableRow[] = [
        { id: 'z-1', name: 'Sokoura Nord', place: 'Koutiala, Sikasso', status: 'Éligible', area: '1 240 ha' },
        { id: 'z-2', name: 'Djoutougbo 2', place: 'Soubré, Nawa', status: 'En calcul', area: '386 ha' },
        { id: 'z-3', name: 'Forêt classée de la Téné, lisière est', place: 'Oumé, Gôh', status: 'Non éligible', area: '72 ha' },
      ]
      return { columns, rows, open: (row: TableRow) => console.log('open', row.name) }
    },
    template: `<div style="max-width:720px"><Table :columns="columns" :rows="rows" :page-sizes="[]" @row-click="open" /></div>`,
  }),
}

/**
 * ADR-0145 — **`density`** : `default` lit les cellules au corps (16 px), `compact` au plancher (14 px), pour un
 * tableau lu en masse — beaucoup de colonnes, un panneau. Seule la taille change ; l’en-tête est à 14 dans les deux.
 */
export const Density: Story = {
  name: 'Densité',
  render: () => ({
    components: { Table },
    setup: () => {
      const columns: TableColumn[] = [
        { key: 'code', label: 'Parcelle', primary: true, secondary: 'producer', width: '14rem' },
        { key: 'village', label: 'Village' },
        { key: 'crop', label: 'Culture' },
        { key: 'area', label: 'Surface', numeric: true },
      ]
      const rows: TableRow[] = [
        { id: 1, code: 'P-0412', producer: 'Traoré Moussa', village: 'Djoutougbo 2', crop: 'Cacao', area: '17,5 ha' },
        { id: 2, code: 'P-0413', producer: 'Koné Aminata', village: 'Djoutougbo 2', crop: 'Hévéa', area: '4,2 ha' },
        { id: 3, code: 'P-0415', producer: 'Diallo Ibrahima', village: 'Sokoura', crop: 'Cacao', area: '9,8 ha' },
      ]
      return { columns, rows }
    },
    template: `
      <div style="max-width:720px;display:flex;flex-direction:column;gap:24px">
        <Table :columns="columns" :rows="rows" :page-sizes="[]" />
        <Table :columns="columns" :rows="rows" :page-sizes="[]" density="compact" />
      </div>
    `,
  }),
}

/**
 * ADR-0253 — **ce qu’un rapport demande à un tableau** : `totalRow` ferme les lignes (une fois, à la fin — sur papier un
 * groupe de pied se répéterait à chaque page), une colonne `numeric` écrit le **vrai signe moins** (−, la largeur du +,
 * aligné en chiffres tabulaires) là où venait un tiret, et la **forme imprimée** — prise d’office dans un `Report` —
 * répète l’en-tête à chaque page et dit un tableau vide en **une phrase**, sans en-tête au-dessus de rien.
 */
export const ForReports: Story = {
  name: 'Rapport — total, signe moins, vide',
  render: () => ({
    components: { Table },
    setup: () => ({
      stock: {
        columns: [
          { key: 'year', label: 'Année' },
          { key: 'stock', label: 'Stock (tCO2e)', numeric: true },
          { key: 'gap', label: 'Écart', numeric: true },
        ],
        rows: [
          { id: 1, year: '2023', stock: '11 989', gap: '+392' },
          { id: 2, year: '2024', stock: '12 381', gap: '+392' },
          { id: 3, year: '2025', stock: '12 201', gap: -180 },
        ],
      },
      communes: {
        columns: [
          { key: 'commune', label: 'Commune' },
          { key: 'plots', label: 'Parcelles', numeric: true },
          { key: 'prod', label: 'Production (t)', numeric: true },
        ],
        rows: [
          { id: 1, commune: 'Kolda', plots: 120, prod: '836' },
          { id: 2, commune: 'Vélingara', plots: 75, prod: '524' },
        ],
      },
    }),
    template: `
      <div style="display:flex; flex-direction:column; gap:2rem; max-width:40rem">
        <Table print :columns="stock.columns" :rows="stock.rows" />
        <Table print :columns="communes.columns" :rows="communes.rows" :total-row="{ plots: 195, prod: '1 360' }" />
        <Table print :columns="communes.columns" :rows="[]" empty-text="Aucune alerte en 2025." />
      </div>
    `,
  }),
}

/**
 * ADR-0254 — **les lignes sont des lieux** : une colonne prend `glyph`, une fonction de la ligne qui rend le dessin
 * de la parcelle ou de la zone (`ProjectGlyph` : `kind`, `status`, `seed` — l’identifiant de la ligne). Il ouvre la
 * cellule à **24**, la ligne garde sa hauteur : un tableau de 128 parcelles garde sa longueur. Décoratif — le texte
 * de la cellule nomme la ligne.
 */
export const PlaceGlyph: Story = {
  name: 'Rapport — le glyphe de la parcelle',
  render: () => ({
    components: { Table },
    setup: () => {
      const status = { Suivie: 'monitored', Qualité: 'quality', 'En alerte': 'alert' } as const
      const rows = [
        { id: 'PA-012', surface: '9,1', carbone: '29,54', statut: 'Suivie' },
        { id: 'PA-013', surface: '18,7', carbone: '36,63', statut: 'Suivie' },
        { id: 'PA-016', surface: '17,3', carbone: '20,56', statut: 'En alerte' },
        { id: 'PA-021', surface: '6,5', carbone: '31,08', statut: 'Qualité' },
      ]
      const columns = [
        {
          key: 'id',
          label: 'Parcelle',
          glyph: (row: Record<string, unknown>) => ({ kind: 'parcel' as const, status: status[row.statut as keyof typeof status], seed: row.id as string }),
        },
        { key: 'surface', label: 'Surface (ha)', numeric: true },
        { key: 'carbone', label: 'Carbone (tCO2e/ha)', numeric: true },
        { key: 'statut', label: 'Statut' },
      ]
      return { rows, columns }
    },
    template: `<div style="max-width:40rem"><Table print :columns="columns" :rows="rows" /></div>`,
  }),
}
