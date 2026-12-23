import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { AvatarStack } from './AvatarStack'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof AvatarStack> = {
  title: 'Identité & média/AvatarStack',
  component: AvatarStack,
  // wip (ADR-0093): drawn in Figma (Pile du compte, 926:487, Paramètres); not yet in the app.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Qui utilise l’app et pour qui : la personne en 56, son organisation devant en 40 — toujours un carré, une ' +
          'lettre —, 12 de chevauchement. ' +
          'Chacune porte un liseré du fond du bloc, dehors (3 sur le 56, 2 sur le 40), qui détache l’organisation ' +
          'de la personne.',
      },
    },
  },
  args: {
    person: { initials: 'AN', hue: 'pink' },
    organisation: { initials: 'T', hue: 'yellow' },
  },
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ padding: spacing['3xl'], backgroundColor: colors.bg.default, alignItems: 'flex-start' }}>
        <AvatarStack {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof AvatarStack>

export const Playground: Story = {}
