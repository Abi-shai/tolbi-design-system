import type { Meta, StoryObj } from '@storybook/vue3'
import Report from './Report.vue'
import ReportCover from './ReportCover.vue'
import cover from './fixtures/cover-soubre.jpg'

const meta: Meta<typeof ReportCover> = {
  title: 'Structure/Report/Cover',
  component: ReportCover,
  tags: ['wip'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'La couverture d’un rapport (ADR-0253, ADR-0254) — **au-delà de 6 pages**, dans le `#cover` de `Report`, sur une ' +
          'page à elle. **Ce qu’elle dit est fermé** : l’image de la zone du projet sur le fond Tolbi (rendue par le produit, ' +
          'la moitié haute de la page, coupure nette), le dessin du module en encre F (verts en blanc, jaune gardé), le **nom du ' +
          'module seul** en surtitre, le **titre** (type de document et période, jamais le projet, trois lignes au plus), le ' +
          '**nom exact du projet**, et au pied **trois repères** — Référence, Préparé pour, Édité le — plus **Méthode** quand ' +
          'le document en relève, sur une grille fixe de quatre colonnes. Ni logo Tolbi, ni statut, ni coordonnées.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof ReportCover>

const DETAILS = [
  { label: 'Référence', value: 'TOS-DMRV-2025-26499' },
  { label: 'Préparé pour', value: 'TOLBI OS' },
  { label: 'Édité le', value: '30 nov. 2026' },
]

export const Default: Story = {
  name: 'Avec la zone du projet',
  render: () => ({
    components: { Report, ReportCover },
    setup: () => ({ DETAILS, cover }),
    template: `
      <Report title="Rapport de suivi 2025" reference="TOS-DMRV-2025-26499" date="30 nov. 2026" module="Carbone">
        <template #cover>
          <ReportCover subject="Soubré — suivi agroforesterie" :image="cover" :details="DETAILS" />
        </template>
      </Report>`,
  }),
}

/** Un rapport qui relève d’une méthode : quatrième repère, « Méthode ». */
export const WithMethod: Story = {
  name: 'Quatre repères, avec la méthode',
  render: () => ({
    components: { Report, ReportCover },
    setup: () => ({ cover }),
    template: `
      <Report title="Monitoring Report 2016 → 2026" reference="TOS-ARR-2026-78963" date="30 nov. 2026" module="Carbone">
        <template #cover>
          <ReportCover subject="Soubré — cacao agroforesterie" :image="cover"
            :details="[{ label: 'Référence', value: 'TOS-ARR-2026-78963' }, { label: 'Préparé pour', value: 'TOLBI OS' }, { label: 'Méthode', value: 'VM0047' }, { label: 'Édité le', value: '30 nov. 2026' }]" />
        </template>
      </Report>`,
  }),
}

/** Sans géométrie : le vert prend toute la page. */
export const NoImage: Story = {
  name: 'Sans image',
  render: () => ({
    components: { Report, ReportCover },
    setup: () => ({ DETAILS }),
    template: `
      <Report title="Recensement des producteurs 2025" reference="TOS-DATA-2025-01184" date="30 nov. 2026" module="Data">
        <template #cover>
          <ReportCover subject="Organisation exemple" :details="DETAILS" />
        </template>
      </Report>`,
  }),
}
