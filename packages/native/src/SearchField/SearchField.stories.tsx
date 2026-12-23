import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { SearchField } from './SearchField'
import { mapLand } from '../tokens/native.js'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof SearchField> = {
  title: 'Saisie/SearchField',
  component: SearchField,
  // wip (ADR-0093): drawn in Figma (Recherche, 154:607); 56 like the fields (Mobbin, 19 Dec.).
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'La recherche en tête de page ou de feuille — le « search field » d’HIG, la « search bar » de Material 3. La boîte ' +
          'du `TextField`, une loupe 20 en tête et **pas de libellé** : le texte d’exemple dit ce qu’on cherche et nomme le ' +
          'champ. Focus = contour `brand-solid`. Dès qu’il y a du texte, « Effacer » (`circle-x`, cible 32) à la fin.',
      },
    },
  },
  args: { placeholder: 'Rechercher un producteur' },
}
export default meta

type Story = StoryObj<typeof SearchField>

export const Playground: Story = {}

/** Le jeu Figma sur le sol de l’app : vide, puis avec du texte (touchez pour le focus). */
export const States: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['3xl'], width: 360 }}>
        <SearchField placeholder="Rechercher…" />
        <SearchField defaultValue="Rechercher…" />
      </View>
    )
  },
}

/** Une action en bout de recherche — scanner une carte à côté de la recherche des producteurs. */
export const WithAction: Story = {
  render: function WithAction() {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing.lg, width: 360 }}>
        <SearchField placeholder="Rechercher un producteur" action={{ icon: 'scan-line', label: 'Scanner une carte', onPress: () => {} }} />
        <SearchField placeholder="Rechercher un producteur" defaultValue="Ndiaye" action={{ icon: 'scan-line', label: 'Scanner une carte', onPress: () => {} }} />
      </View>
    )
  },
}

/** Sur la carte : le verre de lecture, à 56. */
export const OnTheMap: Story = {
  render: () => (
    <View style={{ width: 360, padding: 16, gap: 16, backgroundColor: mapLand }}>
      <SearchField surface="map" placeholder="Rechercher un lieu" />
      <SearchField surface="map" placeholder="Rechercher un lieu" defaultValue="Kaffrine" />
    </View>
  ),
}
