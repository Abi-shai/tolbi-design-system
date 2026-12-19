import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ActivityRow } from './ActivityRow'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof ActivityRow> = {
  title: 'Structure/ActivityRow',
  component: ActivityRow,
  // wip (ADR-0093): drawn in Figma (Ligne d’objet, 11:196) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Une ligne de « Récemment » : un objet qui a bougé. Le titre est l’objet ; la cause tient sur une ligne, « qui + ' +
          'verbe + combien » — une personne, son nom en gras ; un calcul du produit, ce qui a changé en gras, jamais ' +
          '« Tolbi ». Le chevron : la ligne ouvre l’objet.',
      },
    },
  },
  args: { module: 'Survey', title: 'Enquête semis', time: '11:40', subject: 'Fatou', change: 'demande 2 corrections', onPress: () => {} },
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: colors.bg.ground }}>
        <ActivityRow {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof ActivityRow>

export const Playground: Story = {}

/** Une personne, puis un calcul du produit. */
export const Causes: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ width: 360, padding: spacing.xl, gap: 3, backgroundColor: colors.bg.ground }}>
        <ActivityRow module="Survey" title="Enquête semis" time="11:40" subject="Fatou" change="demande 2 corrections" onPress={() => {}} />
        <ActivityRow module="Yield" title="Parcelle Ndiaye" time="09:12" subject="1,8 t/ha" change="de rendement estimé" onPress={() => {}} />
      </View>
    )
  },
}
