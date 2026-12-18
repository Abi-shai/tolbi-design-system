import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { Text } from './Text'
import { typography, colors } from '../tokens/native.js'

const meta: Meta<typeof Text> = {
  title: 'Structure/Text',
  component: Text,
  // wip (ADR-0093): the kit's first piece — its form is settled with batch 1, when the app adopts it.
  tags: ['wip', 'primitive'],
  parameters: {
    docs: {
      description: {
        component:
          'Un texte posé dans un rôle typographique de l’échelle **mobile** (ADR-0256 §4) : famille, taille, ' +
          'interligne et approche en un seul choix, `variant`. Pas de `fontWeight` — sur Android le poids est ' +
          'le fichier de la police, et le rôle le nomme. La taille suit le réglage du système (`allowFontScaling`). ' +
          'La prop s’appelle `variant` et non `role` : React Native réserve `role` à l’accessibilité.',
      },
    },
  },
  argTypes: {
    variant: { control: 'select', options: Object.keys(typography) },
    color: { control: 'select', options: Object.keys(colors.light.text) },
  },
  args: { children: 'Réception de 24 sacs de maïs', variant: 'bodyMd', color: 'default' },
}
export default meta

type Story = StoryObj<typeof Text>

export const Playground: Story = {}

/** Les encres de texte du mode courant — basculez le mode dans la barre d’outils. */
export const Colors: Story = {
  render: () => (
    <View style={{ gap: 8 }}>
      {(Object.keys(colors.light.text) as (keyof typeof colors.light.text)[])
        .filter((c) => !c.startsWith('on') && !c.startsWith('map'))
        .map((c) => <Text key={c} color={c}>{`text.${c}`}</Text>)}
    </View>
  ),
}
