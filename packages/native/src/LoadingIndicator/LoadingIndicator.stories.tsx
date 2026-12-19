import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { LoadingIndicator } from './LoadingIndicator'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof LoadingIndicator> = {
  title: 'Feedback & chargement/LoadingIndicator',
  component: LoadingIndicator,
  // wip (ADR-0093): drawn in Figma (Attente, 231:3912) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le signe d’un écran d’attente plein écran, centré dans le vide sous l’en-tête (la place des ronds du PIN). ' +
          'Début : le signe seul ; 5 s : une ligne dessous ; 15 s : « Toujours en cours… » et « Réessayer ». Fini : ' +
          'l’écran suivant arrive directement, pas d’écran de succès.',
      },
    },
  },
  args: {},
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, width: 360, height: 240, justifyContent: 'center' }}>
        <LoadingIndicator {...args} onRetry={() => {}} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof LoadingIndicator>

/** En temps réel : la ligne à 5 s, « Réessayer » à 15 s. */
export const Playground: Story = {}

/** Les trois temps (accélérés ici). */
export const Steps: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const hour = 60 * 60 * 1000
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['4xl'], width: 360 }}>
        <LoadingIndicator testID="l-start" />
        <LoadingIndicator slowAfter={0} stalledAfter={hour} />
        <LoadingIndicator slowAfter={0} stalledAfter={0} onRetry={() => {}} />
      </View>
    )
  },
}
