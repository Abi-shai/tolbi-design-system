import type { Meta, StoryObj } from '@storybook/vue3'
import ReportAnnexes from './ReportAnnexes.vue'

const meta: Meta<typeof ReportAnnexes> = {
  title: 'Structure/Report/Annexes',
  component: ReportAnnexes,
  tags: ['wip'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Les annexes d’un rapport (ADR-0253) — **la liste des fichiers** qui l’accompagnent : le glyphe du format ' +
          '(`FileGlyph`, lu dans l’extension), le nom, ce qu’il contient et une **empreinte courte** (les premiers ' +
          'caractères du hachage), de quoi vérifier que le fichier en main est celui que le rapport cite. Une ' +
          '`ReportSection` numérotée qui tient une `Table`, donc les règles du papier viennent avec.\n\n' +
          '**Aucun fichier, aucune section** : un « Annexes » vide ne dit rien d’utile.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof ReportAnnexes>

export const Default: Story = {
  name: 'Quelques fichiers',
  render: () => ({
    components: { ReportAnnexes },
    setup: () => ({
      files: [
        { name: '01_project_plots.csv', description: 'Les 40 points du projet', fingerprint: '9f2c41ab7e0d55c3' },
        { name: '01_project_plots.geojson', description: 'Contours (WGS84)', fingerprint: '4be01d97a3c2f810' },
        { name: 'project_area.kml', description: 'Périmètre (KML)', fingerprint: 'c07a5e2219bd4f66' },
        { name: 'annexes/04_SI_timeseries_control.csv', description: 'Indice de stock des points de contrôle, par année', fingerprint: '1d8e6f03b29a7c54' },
      ],
    }),
    template: `<div style="max-width:42rem;counter-reset:ds-report-section;font:var(--ds-font-body-md)"><ReportAnnexes :files="files" /></div>`,
  }),
}

/** Aucun fichier : rien n’est rendu. */
export const Empty: Story = {
  name: 'Aucun fichier',
  render: () => ({
    components: { ReportAnnexes },
    template: `<div style="max-width:42rem"><ReportAnnexes :files="[]" /><p style="font:var(--ds-font-body-sm);color:var(--ds-text-subtle)">(rien n’est rendu au-dessus)</p></div>`,
  }),
}
