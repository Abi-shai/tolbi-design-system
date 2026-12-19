import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { MapInstruction } from './MapInstruction'
import { mapLand } from '../tokens/native.js'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof MapInstruction> = {
  title: 'Feedback & chargement/MapInstruction',
  component: MapInstruction,
  // wip (ADR-0093): drawn in Figma (Consigne de carte, 340:4393) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Une consigne courte posée sur la carte, en verre de lecture aux coins 24 : un titre, une phrase. ' +
          'Au plus 275 de large ; relue quand elle change.',
      },
    },
  },
  args: { title: 'Vérification du GPS', instruction: 'Nous vérifions la performance de votre téléphone.' },
  render: (args) => {
    const { spacing } = useTheme()
    return (
      <View style={{ width: 360, padding: spacing['3xl'], backgroundColor: mapLand, alignItems: 'center' }}>
        <MapInstruction {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof MapInstruction>

export const Playground: Story = {}
