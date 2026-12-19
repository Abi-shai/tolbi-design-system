import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { Banner } from './Banner'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof Banner> = {
  title: 'Feedback & chargement/Banner',
  component: Banner,
  // wip (ADR-0093): drawn in Figma (Bande, 12:229) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Pleine largeur, 48, sous l’en-tête. Dans un module qui collecte, les quatre moments de l’envoi : attente du ' +
          'réseau, envoi (le signe tourne, le compte au bout), envoyé, échec avec « Réessayer ». Sur l’accueil, seulement ' +
          'ce qui demande une action. La teinte du ton et son encre exacte, un seul bouton par bande ; la bande qui ouvre ' +
          'quelque chose finit sur un chevron et se touche en entier.',
      },
    },
  },
  args: { kind: 'pending', message: '3 réponses attendent le réseau' },
  render: (args) => {
    const { colors } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, width: 360 }}>
        <Banner {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof Banner>

export const Playground: Story = {}

/** Les cinq bandes de Figma. */
export const Kinds: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, gap: spacing.xl, paddingVertical: spacing.xl, width: 360 }}>
        <Banner kind="pending" message="3 réponses attendent le réseau" onPress={() => {}} />
        <Banner kind="sending" message="Envoi de vos réponses" count="2/5" />
        <Banner kind="sent" message="Vos réponses sont envoyées" count="5/5" />
        <Banner kind="failed" message="L’envoi n’a pas abouti" onRetry={() => {}} />
        <Banner kind="action" message="2 visites à reprendre" onPress={() => {}} />
      </View>
    )
  },
}
