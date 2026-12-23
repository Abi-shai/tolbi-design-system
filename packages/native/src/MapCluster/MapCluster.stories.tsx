import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { MapCluster } from './MapCluster'
import { mapLand } from '../tokens/native.js'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof MapCluster> = {
  title: 'Données/MapCluster',
  component: MapCluster,
  // wip (ADR-0093): drawn in Figma (A′, 1068:10628) on 23 Dec. and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Un groupe d’objets sur la carte : un disque blanc de 40, 48 ou 56 selon le nombre, dans un halo blanc à 55 %, ' +
          'le nombre au centre (« 99+ » au-delà). Un anneau intérieur dit la part envoyée en vert et la part à corriger ' +
          'en rouge ; le nom le dit en mots.',
      },
    },
  },
  args: { count: 6, toFix: 1, label: '6 collectes, dont 1 à corriger' },
  render: (args) => (
    <View style={{ padding: 32, backgroundColor: mapLand, alignItems: 'flex-start' }}>
      <MapCluster {...args} />
    </View>
  ),
}
export default meta

type Story = StoryObj<typeof MapCluster>

export const Playground: Story = {}

/** Les trois tailles, et l’anneau selon la part à corriger. */
export const Sizes: Story = {
  render: () => {
    const { spacing } = useTheme()
    return (
      <View style={{ padding: spacing['3xl'], backgroundColor: mapLand, flexDirection: 'row', alignItems: 'center', gap: spacing['3xl'] }}>
        <MapCluster count={6} label="6 collectes" />
        <MapCluster count={4} toFix={1} label="4 collectes, dont 1 à corriger" />
        <MapCluster count={42} toFix={9} label="42 collectes, dont 9 à corriger" />
        <MapCluster count={128} toFix={20} label="128 collectes, dont 20 à corriger" />
        <MapCluster count={3} toFix={3} label="3 collectes, dont 3 à corriger" />
      </View>
    )
  },
}
