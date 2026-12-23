import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { MapButton } from './MapButton'
import { mapLand } from '../tokens/native.js'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof MapButton> = {
  title: 'Actions/MapButton',
  component: MapButton,
  // wip (ADR-0093): drawn in Figma (Bouton de carte, 340:4382) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Un bouton rond de 56 posé sur une carte, en verre de lecture (tout ce qui flotte sur la carte fait 56, ADR-0266). ✕ en haut à gauche pour quitter ; « Affichage ' +
          'de la carte » au-dessus de « Recentrer » à droite. Le flou de Figma sous le verre n’est pas porté : React ' +
          'Native n’en a pas sans module natif.',
      },
    },
  },
  args: { icon: 'locate-fixed', label: 'Recentrer', onPress: () => {} },
  render: (args) => (
    <View style={{ padding: 24, backgroundColor: mapLand }}>
      <MapButton {...args} />
    </View>
  ),
}
export default meta

type Story = StoryObj<typeof MapButton>

export const Playground: Story = {}

/** Les trois boutons de l’écran de carte, à leur place. */
export const OnAMap: Story = {
  render: () => {
    const { spacing } = useTheme()
    return (
      <View style={{ width: 360, height: 240, backgroundColor: mapLand, padding: spacing.xl, flexDirection: 'row', justifyContent: 'space-between' }}>
        <MapButton icon="x" label="Quitter" onPress={() => {}} />
        <View style={{ gap: spacing.lg }}>
          <MapButton icon="layers" label="Affichage de la carte" onPress={() => {}} />
          <MapButton icon="locate-fixed" label="Recentrer" onPress={() => {}} />
          <MapButton icon="navigation" label="Suivre ma position" selected onPress={() => {}} />
        </View>
      </View>
    )
  },
}
