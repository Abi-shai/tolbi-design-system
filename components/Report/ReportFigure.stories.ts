import type { Meta, StoryObj } from '@storybook/vue3'
import ReportFigure from './ReportFigure.vue'

const meta: Meta<typeof ReportFigure> = {
  title: 'Structure/Report/Figure',
  component: ReportFigure,
  tags: ['wip'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Une figure de rapport (ADR-0253) — image, carte (`ReportMap`) ou courbe — **pleine largeur, ratio gardé**, sous ' +
          'une **légende numérotée** « Figure n — », comptée par le rapport dans l’ordre où les figures paraissent.\n\n' +
          'Dès que l’image **code une mesure** (un raster de rendement), son échelle de valeurs passe dessous : `scale`, la ' +
          'rampe et ses deux bornes. **Une image absente est dite**, jamais un cadre vide : sans `src`, ou si elle ne charge ' +
          'pas, le cadre garde son ratio et porte `unavailableLabel`. Sur papier, la figure ne se coupe jamais.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof ReportFigure>

/* A raster seen from above, for the stories only. */
const RASTER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="#dcefd9"/>' +
  '<path d="M10 20 L70 10 L90 45 L30 60Z" fill="#7cc47f"/><path d="M80 50 L150 35 L150 80 L95 85Z" fill="#2e8b57"/>' +
  '<path d="M20 65 L60 62 L70 85 L15 88Z" fill="#a5d6a7"/></svg>',
)

const RAMP = ['var(--ds-chart-sequential-1)', 'var(--ds-chart-sequential-2)', 'var(--ds-chart-sequential-3)', 'var(--ds-chart-sequential-4)', 'var(--ds-chart-sequential-5)']

/** Paysage, pleine largeur, la légende numérotée. */
export const Default: Story = {
  name: 'Image',
  render: () => ({
    components: { ReportFigure },
    setup: () => ({ RASTER }),
    template: `<div style="max-width:42rem;counter-reset:ds-report-figure"><ReportFigure :src="RASTER" caption="Dernier raster publié, saison 2025." /></div>`,
  }),
}

/** L’image code une mesure : son échelle de valeurs dessous. */
export const WithScale: Story = {
  name: 'Avec échelle de valeurs',
  render: () => ({
    components: { ReportFigure },
    setup: () => ({ RASTER, scale: { colors: RAMP, min: '4,5', max: '7,0', title: 'Rendement (t/ha)' } }),
    template: `<div style="max-width:42rem;counter-reset:ds-report-figure"><ReportFigure :src="RASTER" :scale="scale" caption="Rendement estimé par parcelle, saison 2025." /></div>`,
  }),
}

/** Image indisponible : le cadre à son ratio, et la phrase. */
export const Unavailable: Story = {
  name: 'Image indisponible',
  render: () => ({
    components: { ReportFigure },
    template: `<div style="max-width:42rem;counter-reset:ds-report-figure"><ReportFigure caption="Dernier raster publié, saison 2024" unavailable-label="Pas d’image pour la saison 2024" unavailable-reason="Couverture nuageuse supérieure à 80 % sur la période." /></div>`,
  }),
}
