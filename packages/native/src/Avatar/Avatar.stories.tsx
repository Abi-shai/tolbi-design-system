import type { Meta, StoryObj } from '@storybook/react'
import type { ReactNode } from 'react'
import { View } from 'react-native'
import { Avatar, type AvatarHue, type AvatarSize } from './Avatar'
import { useTheme } from '../theme/ThemeProvider'

const sizes: AvatarSize[] = [32, 40, 48, 56]

const meta: Meta<typeof Avatar> = {
  title: 'Identité & média/Avatar',
  component: Avatar,
  // wip (ADR-0093): drawn in Figma (Avatar 234:10224, Organisation 242:9880); no screen of the app uses it yet.
  tags: ['wip', 'primitive'],
  parameters: {
    docs: {
      description: {
        component:
          'Une personne (rond, deux lettres) ou une organisation (`shape="square"`, carré arrondi au quart, ' +
          'une lettre). La teinte distingue les identités et ne change jamais avec l’état — jamais le vert de la ' +
          'marque, qui dit « choisi » sur la ligne. Personnes : `pink`, `yellow`, ou le gris ; organisations : ' +
          '`blue`, `purple`, `indigo`, `blue-light`, `blue-gray`. `ring` sur un fond teinté ou sombre : un liseré ' +
          'blanc de 2, l’avatar ne se fond jamais dans son fond.',
      },
    },
  },
  argTypes: {
    size: { control: 'select', options: sizes },
    hue: { control: 'select', options: [undefined, 'pink', 'yellow', 'blue', 'blue-light', 'blue-gray', 'indigo', 'purple'] },
    shape: { control: 'select', options: ['circle', 'square'] },
  },
  args: { initials: 'AN', size: 40 },
}
export default meta

type Story = StoryObj<typeof Avatar>

export const Playground: Story = {}

const people: (AvatarHue | undefined)[] = ['pink', 'yellow', undefined]

function Grounds({ children }: { children: (ring: boolean) => ReactNode }) {
  const { colors } = useTheme()
  return (
    <View style={{ flexDirection: 'row', gap: 24 }}>
      <View style={{ gap: 16, padding: 16 }}>{children(false)}</View>
      <View style={{ gap: 16, padding: 16, backgroundColor: colors.bg.brandSubtle }}>{children(true)}</View>
    </View>
  )
}

/** Le composant Figma « Avatar » : trois teintes et l’action, quatre tailles, sur un bloc blanc puis sur un fond teinté. */
export const People: Story = {
  render: () => (
    <Grounds>
      {(ring) =>
        sizes.map((size) => (
          <View key={size} style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
            {people.map((hue) => <Avatar key={hue ?? 'grey'} initials="AN" size={size} hue={hue} ring={ring} />)}
            <Avatar icon="plus" size={size} ring={ring} />
          </View>
        ))
      }
    </Grounds>
  ),
}

const organisations: AvatarHue[] = ['blue', 'purple', 'indigo', 'blue-light', 'blue-gray']

/** Le composant Figma « Organisation » : cinq teintes, 32 / 40 / 48. */
export const Organisations: Story = {
  render: () => (
    <Grounds>
      {(ring) =>
        ([32, 40, 48] as AvatarSize[]).map((size) => (
          <View key={size} style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
            {organisations.map((hue) => <Avatar key={hue} initials="T" shape="square" size={size} hue={hue} ring={ring} />)}
          </View>
        ))
      }
    </Grounds>
  ),
}
