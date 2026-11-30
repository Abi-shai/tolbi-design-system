import type { Meta, StoryObj } from '@storybook/vue3'
import ReportProse from './ReportProse.vue'
import ReportEquation from './ReportEquation.vue'

const meta: Meta<typeof ReportProse> = {
  title: 'Structure/Report/Prose',
  component: ReportProse,
  tags: ['wip'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Le texte courant d’un rapport (ADR-0253) — la méthode, une description de projet : paragraphes, listes et ' +
          '**équations numérotées** (`ReportEquation`, centrée, son numéro à droite). Le produit écrit le texte en HTML ' +
          'simple ; le paquet lui donne un corps qui se lit sur papier (`body-md`, jamais une ligne seule en haut ou en bas ' +
          'de page) et des puces déclarées, qu’un reset ôterait.\n\n' +
          '`ReportEquation` est comptée par le rapport (« Éq. 1 ») ou porte le numéro de la méthode (`label`, « A8 »). La ' +
          'formule est son slot : du texte, `<sub>`/`<sup>`, ou du MathML.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof ReportProse>

export const Default: Story = {
  name: 'Paragraphes, liste, équations',
  render: () => ({
    components: { ReportProse, ReportEquation },
    template: `
      <div style="max-width:42rem;counter-reset:ds-report-equation">
        <ReportProse>
          <p>Les points de contrôle sont appariés aux points du projet sur cinq covariables ; la qualité de l’appariement est vérifiée par la différence moyenne standardisée.</p>
          <ul>
            <li>la pente et l’altitude ;</li>
            <li>la distance aux routes et aux villages ;</li>
            <li>le couvert arboré de l’année de référence.</li>
          </ul>
          <p>Le performance benchmark compare la progression de l’indice de stock du projet à celle de ses témoins :</p>
          <ReportEquation label="A8">PB<sub>t</sub> = 1 − ΔSI<sub>c</sub> / ΔSI<sub>p</sub></ReportEquation>
          <ReportEquation>Z = (μ<sub>p</sub> − μ<sub>c</sub>) / SE</ReportEquation>
          <p>Un <strong>|Z| supérieur à 1,96</strong> établit un écart significatif au seuil de 5 %.</p>
        </ReportProse>
      </div>
    `,
  }),
}
