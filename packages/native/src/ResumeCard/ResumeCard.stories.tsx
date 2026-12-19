import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ResumeCard } from './ResumeCard'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof ResumeCard> = {
  title: 'Structure/ResumeCard',
  component: ResumeCard,
  // wip (ADR-0093): drawn in Figma (Carte « En cours », 12:326) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          '« Continuer une visite » : une visite commencée, où elle s’est arrêtée, et « Reprendre » en secondaire — le seul ' +
          'principal de l’écran reste « Nouvelle visite » au pied. Feuilletée une à la fois, la suivante dépasse à droite.',
      },
    },
  },
  args: { module: 'Survey', title: 'Enquête arachide 2026', steps: 8, done: 3, onResume: () => {} },
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ width: 332, padding: spacing.xl, backgroundColor: colors.bg.ground }}>
        <ResumeCard {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof ResumeCard>

export const Playground: Story = {}
