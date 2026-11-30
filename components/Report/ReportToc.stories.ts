import type { Meta, StoryObj } from '@storybook/vue3'
import Report from './Report.vue'
import ReportToc from './ReportToc.vue'
import ReportSection from './ReportSection.vue'

const meta: Meta<typeof ReportToc> = {
  title: 'Structure/Report/Toc',
  component: ReportToc,
  tags: ['wip'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Le sommaire d’un rapport (ADR-0253) — **lu depuis ses `ReportSection`, jamais écrit à la main** : leurs titres, ' +
          'leurs deux niveaux, leurs numéros. Un titre long passe à la ligne, son numéro de page reste aligné sur la ' +
          'dernière.\n\n' +
          '**Les numéros de page exigent un rendu paginé** : Chrome n’a pas `target-counter()`, le navigateur ne peut pas ' +
          'dire sur quelle page tombe une section. Le serveur qui pagine le PDF les passe dans `pages` (par `id` de ' +
          'section) ; sans eux, les entrées sont des liens, sans numéro. Hors d’un `Report`, rien n’est rendu.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof ReportToc>

/**
 * ADR-0253 — le sommaire **lu depuis les sections**, jamais écrit à la main, deux niveaux. Les numéros de page exigent
 * un rendu paginé (Chrome n’a pas `target-counter()`) : le serveur du produit les passe dans `pages`, par `id` de section.
 */
export const Default: Story = {
  name: 'Deux niveaux, pages données',
  render: () => ({
    components: { Report, ReportToc, ReportSection },
    template: `
      <Report title="Rapport Yield 2025" reference="TOS-YLD-2025-00362" date="30 nov. 2026" status="final" :printable="false">
        <ReportToc :pages="{ result: 3, credits: 3, uncertainty: 4, bench: 4, events: 6, annexes: 8 }" />
        <ReportSection id="result" title="Résultat" />
        <ReportSection id="credits" :level="2" title="Crédits" />
        <ReportSection id="uncertainty" :level="2" title="Incertitude" />
        <ReportSection id="bench" title="Le benchmark" />
        <ReportSection id="events" title="Événements et remplacements des points de contrôle sur toute la période de vérification" />
        <ReportSection id="annexes" title="Annexes" />
      </Report>`,
  }),
}
