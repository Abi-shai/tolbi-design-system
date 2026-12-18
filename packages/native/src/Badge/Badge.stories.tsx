import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { Badge, type BadgeColor, type BadgeTone } from './Badge'

const tones: BadgeTone[] = ['success', 'warning', 'error', 'neutral', 'brand']
const hues: BadgeColor[] = ['blue', 'blue-light', 'blue-gray', 'indigo', 'orange', 'pink', 'purple']

const meta: Meta<typeof Badge> = {
  title: 'Étiquettes/Badge',
  component: Badge,
  // wip (ADR-0093): drawn in Figma (Badge, 31:509) and coded here; no screen of the app uses it yet.
  tags: ['wip', 'primitive'],
  parameters: {
    docs: {
      description: {
        component:
          'Un statut ou une catégorie, en un mot. **Statut** (`tone`) : pilule teintée, encre exacte, et le ' +
          'glyphe du statut devant le mot — une teinte ne porte jamais le sens seule. **Catégorie** (`color`) : ' +
          'un point de sa couleur et le mot en encre normale — une catégorie ne ressemble jamais à un statut. ' +
          '`sm` 24 dans une liste, `md` 28 en tête de fiche. Pas de contour seul : sur mobile, un contour est ' +
          'un contrôle. Ni le « Badge » de Material (un compteur sur une icône) ni HIG n’ont ce motif.',
      },
    },
  },
  argTypes: {
    tone: { control: 'select', options: tones },
    color: { control: 'select', options: [undefined, ...hues] },
    size: { control: 'select', options: ['sm', 'md'] },
  },
  args: { label: 'Validé', tone: 'success', size: 'sm' },
}
export default meta

type Story = StoryObj<typeof Badge>

export const Playground: Story = {}

/** Le composant Figma : les cinq statuts puis les sept catégories, en `sm` et en `md`. */
export const Matrix: Story = {
  render: (args) => (
    <View style={{ gap: 12 }}>
      {tones.map((tone) => (
        <View key={tone} style={{ flexDirection: 'row', gap: 24, alignItems: 'center' }}>
          <Badge {...args} tone={tone} size="sm" />
          <Badge {...args} tone={tone} size="md" />
        </View>
      ))}
      {hues.map((color) => (
        <View key={color} style={{ flexDirection: 'row', gap: 24, alignItems: 'center' }}>
          <Badge {...args} color={color} size="sm" />
          <Badge {...args} color={color} size="md" />
        </View>
      ))}
    </View>
  ),
}
