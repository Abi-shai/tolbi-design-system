import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { BasemapPicker } from './BasemapPicker'
import jour from '../BasemapTile/stories-assets/jour.png'
import nuit from '../BasemapTile/stories-assets/nuit.png'
import satellite from '../BasemapTile/stories-assets/satellite.png'
import { useTheme } from '../theme/ThemeProvider'

/** Figma's three renders of Dakar — the product supplies its own. */
const OPTIONS = [
  { value: 'day', label: 'Jour', source: { uri: jour } },
  { value: 'night', label: 'Nuit', source: { uri: nuit } },
  { value: 'satellite', label: 'Satellite', source: { uri: satellite } },
] as const

const meta: Meta<typeof BasemapPicker> = {
  title: 'Saisie/BasemapPicker',
  component: BasemapPicker,
  // wip (ADR-0093): drawn in Figma (Contenu · Affichage de la carte, 366:4479) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Les fonds de carte côte à côte dans la feuille « Affichage de la carte » : un groupe de boutons radio, ' +
          'un toucher applique le fond. Passer l’interface en sombre avec « Nuit » revient au produit.',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof BasemapPicker>

export const Playground: Story = {
  render: () => {
    const { spacing } = useTheme()
    const [value, setValue] = useState<(typeof OPTIONS)[number]['value']>('day')
    return (
      <View style={{ width: 360, padding: spacing.xl }}>
        <BasemapPicker options={OPTIONS} value={value} onChange={setValue} />
      </View>
    )
  },
}
