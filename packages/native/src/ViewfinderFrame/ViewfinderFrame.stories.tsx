import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ViewfinderFrame } from './ViewfinderFrame'
import { themes } from '../tokens/native.js'

const meta: Meta<typeof ViewfinderFrame> = {
  title: 'Identité & média/ViewfinderFrame',
  component: ViewfinderFrame,
  // wip (ADR-0093): drawn in Figma (Coins de viseur, 340:4424) and coded here; no screen of the app uses it yet.
  tags: ['wip', 'primitive'],
  parameters: {
    docs: { description: { component: 'Les quatre coins du cadrage du viseur (280 × 280, traits blancs de 4 × 40), posés au centre de l’image.' } },
  },
  render: (args) => (
    <View style={{ padding: 40, backgroundColor: themes.dark.colors.bg.ground }}>
      <ViewfinderFrame {...args} />
    </View>
  ),
}
export default meta

export const Playground: StoryObj<typeof ViewfinderFrame> = {}
