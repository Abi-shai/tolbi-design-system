import type { Meta, StoryObj } from '@storybook/vue3'
import { AmountBreakdown } from './index'
import { Callout } from '../Callout'

/**
 * Un chiffre qu'un formulaire calcule, et comment (ADR-0258) : `MetricValue lg` et son libellé, puis les lignes du
 * calcul en `DetailRow`, dans un `Card sunk`. Le produit écrit chaque montant (espaces, « − », unité) ; le composant les
 * pose tels quels. Juste sous les champs qui le calculent ; le même chiffre reste dans le pied (`Dialog summary`).
 */
const meta: Meta<typeof AmountBreakdown> = {
  title: 'Données/AmountBreakdown',
  component: AmountBreakdown,
  tags: ['stable'],
  parameters: { layout: 'padded' },
  args: {
    label: 'Net à payer',
    value: '4 060 000',
    unit: 'F',
    rows: [
      { label: 'Vente · 52 000 kg × 175 F', value: '9 100 000 F' },
      { label: 'Crédit utilisé', value: '− 5 040 000 F' },
      { label: 'Net à payer', value: '4 060 000 F' },
    ],
  },
  render: (args) => ({
    components: { AmountBreakdown },
    setup: () => ({ args }),
    template: '<div style="width:432px"><AmountBreakdown v-bind="args" /></div>',
  }),
}
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: 'Résultat de calcul' }

/** Le chiffre seul, sans le détail du calcul. */
export const FigureOnly: Story = { name: 'Le chiffre seul', args: { rows: [] } }

/**
 * Un reste dû ne va pas dans le composant : un `Callout tone="warning"` dessous, qui dit ce qu'il reste et pourquoi.
 */
export const WithRemainder: Story = {
  name: 'Avec un reste dû',
  render: () => ({
    components: { AmountBreakdown, Callout },
    template: `
      <div style="width:432px;display:flex;flex-direction:column;gap:var(--ds-spacing-lg)">
        <AmountBreakdown
          label="Net à payer"
          value="0"
          unit="F"
          :rows="[
            { label: 'Vente · 20 000 kg × 175 F', value: '3 500 000 F' },
            { label: 'Crédit utilisé', value: '− 5 040 000 F' },
            { label: 'Net à payer', value: '0 F' },
          ]"
        />
        <Callout tone="warning" title="Il reste 1 540 000 F à rembourser">Ils seront retenus sur la prochaine vente.</Callout>
      </div>
    `,
  }),
}
