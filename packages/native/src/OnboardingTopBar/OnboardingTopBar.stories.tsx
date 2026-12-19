import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { OnboardingTopBar } from './OnboardingTopBar'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof OnboardingTopBar> = {
  title: 'Navigation/OnboardingTopBar',
  component: OnboardingTopBar,
  // wip (ADR-0093): drawn in Figma (Haut d'onboarding, 340:4682) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le haut des écrans d’inscription : « Retour », la progression, « Quitter ». Un cran par étape sur 7 : ' +
          'Numéro, Code SMS, Votre compte, Code PIN, GPS, Caméra, Organisation. Le ✕ ouvre « Quitter l’inscription ? ». ' +
          'Les écrans d’attente gardent l’étape ; pas de barre sur « Continuez en tant que », l’accueil, ni en plein ' +
          'carte ou plein viseur.',
      },
    },
  },
  args: { step: 3, onBack: () => {}, onQuit: () => {} },
  render: (args) => (
    <View style={{ width: 360 }}>
      <OnboardingTopBar {...args} />
    </View>
  ),
}
export default meta

type Story = StoryObj<typeof OnboardingTopBar>

export const Playground: Story = {}

/** Les sept étapes, puis sans barre, puis en attente. */
export const Steps: Story = {
  render: () => {
    const { spacing } = useTheme()
    const rows: { label: string; step?: number; waiting?: boolean }[] = [
      ...Array.from({ length: 7 }, (_, i) => ({ label: `Étape ${i + 1}`, step: i + 1 })),
      { label: 'Sans barre' },
      { label: 'En attente', step: 2, waiting: true },
    ]
    return (
      <View style={{ width: 360, gap: spacing.xs }}>
        {rows.map((r) => (
          <View key={r.label}>
            <Text variant="labelMd" color="subtlest" style={{ paddingHorizontal: spacing.xl }}>
              {r.label}
            </Text>
            <OnboardingTopBar step={r.step} waiting={r.waiting} onBack={() => {}} onQuit={() => {}} />
          </View>
        ))}
      </View>
    )
  },
}
