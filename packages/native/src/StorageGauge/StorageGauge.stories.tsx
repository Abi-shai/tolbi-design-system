import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { StorageGauge } from './StorageGauge'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof StorageGauge> = {
  title: 'Feedback & chargement/StorageGauge',
  component: StorageGauge,
  // wip (ADR-0093): drawn in Figma as « provisoire » (Jauge des données, 763:17859); not yet in the app.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Ce qui est sur le téléphone face à ce qui reste : le chiffre, une barre en deux parts — le vert pour ' +
          'ce qui est là, le gris pour ce qui reste — et sa légende. Chaque part prend sa proportion ; une part ' +
          'non nulle n’est jamais plus courte qu’un point. Les chiffres sont écrits par le produit.',
      },
    },
  },
  args: {
    total: '128 Ko',
    available: { amount: 10, text: '10 Ko' },
    remaining: { amount: 480 * 1024, text: '480 Mo' },
  },
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: colors.bg.ground }}>
        <StorageGauge {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof StorageGauge>

export const Playground: Story = {}

/** Le libellé au-dessus du chiffre, que Figma masque ; puis à moitié, puis tout. */
export const Shares: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ width: 360, padding: spacing.xl, gap: spacing.xl, backgroundColor: colors.bg.ground }}>
        <StorageGauge label="Données téléchargées" total="128 Ko" available={{ amount: 10, text: '10 Ko' }} remaining={{ amount: 480 * 1024, text: '480 Mo' }} />
        <StorageGauge total="240 Mo" available={{ amount: 240, text: '240 Mo' }} remaining={{ amount: 240, text: '240 Mo' }} />
        <StorageGauge total="480 Mo" available={{ amount: 480, text: '480 Mo' }} remaining={{ amount: 0, text: '0 Mo' }} />
      </View>
    )
  },
}
