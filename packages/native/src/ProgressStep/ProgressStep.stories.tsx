import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ProgressStep } from './ProgressStep'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof ProgressStep> = {
  title: 'Navigation/ProgressStep',
  component: ProgressStep,
  // wip (ADR-0093): drawn in Figma (Étape du fil, 340:4792) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Une étape du fil vertical. Le repère dit l’état : en cours, disque vert plein et chiffre blanc (le présent ' +
          'pèse) ; fait, disque blanc et coche verte (le passé s’efface) ; à venir, anneau gris. La description dit ' +
          'pourquoi l’étape existe, la même avant et après : pas de « Terminé », pas de durée, pas de résultat.',
      },
    },
  },
  args: { state: 'current', index: 1, title: 'GPS', description: 'Pour savoir avec quelle précision vous délimiterez vos parcelles.' },
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, width: 360 }}>
        <ProgressStep {...args} last />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof ProgressStep>

export const Playground: Story = {}

/** Le fil de la vérification de l’appareil, à la deuxième étape. */
export const Thread: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, width: 360 }}>
        <ProgressStep state="done" index={1} title="GPS" description="Pour savoir avec quelle précision vous délimiterez vos parcelles." />
        <ProgressStep state="current" index={2} title="Caméra" description="Pour savoir si vos photos de terrain seront nettes." />
        <ProgressStep state="upcoming" index={3} title="Analyse" description="Pour vous dire ce que votre téléphone permet sur le terrain." last />
      </View>
    )
  },
}
