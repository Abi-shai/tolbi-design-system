import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ProgressBar } from './ProgressBar'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof ProgressBar> = {
  title: 'Feedback & chargement/ProgressBar',
  component: ProgressBar,
  // wip (ADR-0093): drawn in Figma (Progression, 56:878) and coded here; no screen of the app uses it yet.
  tags: ['wip', 'primitive'],
  parameters: {
    docs: {
      description: {
        component:
          'Où en est une suite d’étapes — HIG « progress bar », Material 3 « linear progress indicator ». Toujours ' +
          'segmentée, la seule forme du Figma mobile : `steps` pas, dont `done` faits (4 d’écart, 6 de haut). ' +
          '`inverse` dans l’en-tête de page, l’encre partenaire du fond, et la même à 30 % pour ce qui reste.',
      },
    },
  },
  args: { steps: 8, done: 3, accessibilityLabel: 'Progression' },
  decorators: [(Story) => <View style={{ width: 300 }}><Story /></View>],
}
export default meta

type Story = StoryObj<typeof ProgressBar>

export const Playground: Story = {}

/** Le composant Figma : huit pas, trois faits, sur une carte puis dans l’en-tête. */
export const Surfaces: Story = {
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ gap: spacing.xl }}>
        <ProgressBar {...args} />
        <View style={{ backgroundColor: colors.bg.inverse, padding: spacing.lg }}>
          <ProgressBar {...args} surface="inverse" />
        </View>
      </View>
    )
  },
}
