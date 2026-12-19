import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { BottomSheetHeader } from './BottomSheetHeader'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof BottomSheetHeader> = {
  title: 'Superposition/BottomSheet/Header',
  component: BottomSheetHeader,
  // wip (ADR-0093): drawn in Figma (En-tête de feuille, 186:1317) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'L’en-tête unique d’une feuille du bas : la poignée, puis le titre et le ✕ à droite. Au niveau 2, la flèche de ' +
          'retour en tête — le ✕ ferme toujours tout. Une action texte facultative avant le ✕.',
      },
    },
  },
  args: { title: 'Choisir un pays', onClose: () => {} },
  render: (args) => {
    const { colors } = useTheme()
    return (
      <View style={{ width: 360, backgroundColor: colors.bg.ground }}>
        <BottomSheetHeader {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof BottomSheetHeader>

export const Playground: Story = {}

/** Niveau 1, niveau 2, avec une action, sans poignée. */
export const Levels: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ width: 360, gap: spacing.xl }}>
        {[
          <BottomSheetHeader key="1" title="Choisir un pays" onClose={() => {}} />,
          <BottomSheetHeader key="2" title="Choisir un pays" onClose={() => {}} onBack={() => {}} />,
          <BottomSheetHeader key="3" title="Filtrer" onClose={() => {}} action={{ label: 'Effacer', onPress: () => {} }} />,
          <BottomSheetHeader key="4" title="Choisir un pays" onClose={() => {}} handle={false} />,
        ].map((h) => (
          <View key={h.key} style={{ backgroundColor: colors.bg.ground }}>
            {h}
          </View>
        ))}
      </View>
    )
  },
}
