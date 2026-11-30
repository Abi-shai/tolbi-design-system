import type { Meta, StoryObj } from '@storybook/vue3'
import Report from './Report.vue'
import ReportCover from './ReportCover.vue'

const meta: Meta<typeof ReportCover> = {
  title: 'Structure/Report/Cover',
  component: ReportCover,
  tags: ['wip'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'La couverture d’un rapport (ADR-0253) — **au-delà de 6 pages**, dans le `#cover` de `Report`, où elle prend la ' +
          'place de l’en-tête sur une page à elle. **Pas de fond plein** : celle de Yield, pleine page verte, était la seule.\n\n' +
          'Le statut (celui du rapport s’il n’est pas donné), la marque du module et son **surtitre**, le titre — trois ' +
          'lignes au plus —, le sujet, et au pied **trois repères** (`details` : référence, préparé pour, édité le). Un ' +
          'document réglementaire n’a pas de statut : aucun n’est dessiné.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof ReportCover>

const DETAILS = [
  { label: 'Référence', value: 'TOS-ARR-2026-78963' },
  { label: 'Préparé pour', value: 'TOLBI OS' },
  { label: 'Édité le', value: '30 nov. 2026' },
]

export const Default: Story = {
  name: 'Titre court',
  render: () => ({
    components: { Report, ReportCover },
    setup: () => ({ DETAILS }),
    template: `
      <Report title="Rapport Dynamic baseline 2026" reference="TOS-ARR-2026-78963" date="30 nov. 2026" status="provisional" :printable="false">
        <template #cover>
          <ReportCover kicker="ARR · Dynamic baseline · VM0047" module="Carbone" subject="Soubré — cacao agroforesterie" :details="DETAILS" />
        </template>
      </Report>`,
  }),
}

/** Un document réglementaire : sans statut. */
export const Regulatory: Story = {
  name: 'Document réglementaire, sans statut',
  render: () => ({
    components: { Report, ReportCover },
    setup: () => ({ DETAILS }),
    template: `
      <Report title="Due Diligence Statement" reference="DDS-2026-0042" date="30 nov. 2026" :printable="false">
        <template #cover>
          <ReportCover kicker="EUDR · Règlement (UE) 2023/1115" subject="Lot DDS-2026-0042" :details="DETAILS" />
        </template>
      </Report>`,
  }),
}
