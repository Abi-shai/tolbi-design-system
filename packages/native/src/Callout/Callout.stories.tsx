import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { Callout } from './Callout'
import { useTheme } from '../theme/ThemeProvider'
import { mapLand } from '../tokens/native.js'

const MESSAGE = 'Cette page se mettra à jour dès qu’une organisation vous ajoutera.'

const meta: Meta<typeof Callout> = {
  title: 'Feedback & chargement/Callout',
  component: Callout,
  // wip (ADR-0093): drawn in Figma (Bloc d'information, 273:4371) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Un état qui dure, dans le flux de la page — le `Callout` du web, pas un toast (qui rapporte une action et ' +
          'flotte). Fond teinté sans bordure, encre exacte du ton ; le neutre est blanc sur le fond gris. Une icône 20 ' +
          'qui dit la cause, un titre facultatif, l’action en lien dans le bloc. Pas de fermeture sur une erreur ou un ' +
          'avertissement. Sur une carte, il prend le liseré et les ombres du verre de carte, fond opaque gardé.',
      },
    },
  },
  args: { tone: 'neutral', message: MESSAGE, surface: 'page' },
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, width: 360 }}>
        <Callout {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof Callout>

export const Playground: Story = {}

/** Les quatre tons, avec et sans titre ni action. */
export const Tones: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing.lg, width: 360 }}>
        <Callout testID="c-neutral" message={MESSAGE} />
        <Callout testID="c-warning" tone="warning" icon="wifi-off" title="Vous êtes hors ligne" message="Vos réponses restent sur le téléphone." />
        <Callout tone="error" message="L’envoi a échoué." action={{ label: 'Réessayer', onPress: () => {} }} />
        <Callout tone="success" message="Vos 18 réponses sont arrivées." />
      </View>
    )
  },
}

/** Sur une carte : liseré et ombres du verre, fond opaque. */
export const OnAMap: Story = {
  render: () => {
    const { spacing } = useTheme()
    return (
      <View style={{ backgroundColor: mapLand, padding: spacing.xl, gap: spacing.lg, width: 360 }}>
        <Callout surface="map" message={MESSAGE} />
        <Callout surface="map" tone="warning" message="Le signal GPS est faible." />
      </View>
    )
  },
}
