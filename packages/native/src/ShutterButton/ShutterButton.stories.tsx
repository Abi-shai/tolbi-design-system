import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ShutterButton } from './ShutterButton'
import { ViewfinderFrame } from '../ViewfinderFrame/ViewfinderFrame'
import { themes } from '../tokens/native.js'

/** A stand-in for the camera's image: the deepest ground, so the white reads as it will. */
const IMAGE = themes.dark.colors.bg.ground

const meta: Meta<typeof ShutterButton> = {
  title: 'Actions/ShutterButton',
  component: ShutterButton,
  // wip (ADR-0093): drawn in Figma (Déclencheur, 340:4429) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le déclencheur du viseur : anneau blanc de 72, disque de 56. La photo se prend toute seule ; il sert aussi à ' +
          'la prendre soi-même. Blanc dans les deux modes : il est posé sur l’image de la caméra.',
      },
    },
  },
  args: { onPress: () => {} },
  render: (args) => (
    <View style={{ padding: 24, backgroundColor: IMAGE, alignItems: 'center' }}>
      <ShutterButton {...args} />
    </View>
  ),
}
export default meta

type Story = StoryObj<typeof ShutterButton>

export const Playground: Story = {}

/** Le viseur : les coins au centre de l’image, le déclencheur en bas. */
export const Viewfinder: Story = {
  render: () => (
    <View style={{ width: 360, height: 560, backgroundColor: IMAGE, alignItems: 'center', justifyContent: 'center' }}>
      <ViewfinderFrame />
      <ShutterButton onPress={() => {}} style={{ position: 'absolute', bottom: 32 }} />
    </View>
  ),
}
