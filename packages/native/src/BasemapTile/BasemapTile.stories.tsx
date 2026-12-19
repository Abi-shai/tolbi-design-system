import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { BasemapTile } from './BasemapTile'
import jour from './stories-assets/jour.png'
import nuit from './stories-assets/nuit.png'
import satellite from './stories-assets/satellite.png'
import { useTheme } from '../theme/ThemeProvider'

/** Figma's three renders of Dakar (« Vignette de fond de carte » 366:4477) — the product supplies its own. */
const BASEMAPS = [
  { label: 'Jour', source: { uri: jour } },
  { label: 'Nuit', source: { uri: nuit } },
  { label: 'Satellite', source: { uri: satellite } },
]

const meta: Meta<typeof BasemapTile> = {
  title: 'Saisie/BasemapTile',
  component: BasemapTile,
  // wip (ADR-0093): drawn in Figma (Vignette de fond de carte, 366:4477) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Un fond de carte dans la feuille « Affichage de la carte » : un vrai rendu du fond au même endroit, carré 72 ' +
          'aux coins 16 dans une cellule de 100, le nom dessous. Choisi = cadre vert de 2 à 3 px de l’image, nom en vert ' +
          'gras. Un toucher applique le fond.',
      },
    },
  },
  args: { ...BASEMAPS[0], selected: true, onPress: () => {} },
}
export default meta

type Story = StoryObj<typeof BasemapTile>

export const Playground: Story = {}

/** Les trois fonds, un choisi. */
export const Row: Story = {
  render: () => {
    const { spacing } = useTheme()
    const [chosen, setChosen] = useState('Jour')
    return (
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: 328, padding: spacing.xl }}>
        {BASEMAPS.map((b) => (
          <BasemapTile key={b.label} {...b} selected={chosen === b.label} onPress={() => setChosen(b.label)} />
        ))}
      </View>
    )
  },
}
