import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { AccountCard } from './AccountCard'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof AccountCard> = {
  title: 'Identité & média/AccountCard',
  component: AccountCard,
  // wip (ADR-0093): drawn in Figma (Carte du compte, 219:10048) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'À qui est ce compte, sur l’écran de retour du PIN : l’avatar 40, le nom, le numéro masqué, le rôle s’il est ' +
          'connu, et « Changer » au bout — ses mots seuls, sans chevron : il dit « quelqu’un d’autre », pas « ailleurs ». ' +
          'Désactivée, seule l’action pâlit à 40 %.',
      },
    },
  },
  args: { name: 'Awa Ndiaye', phone: '+221 77 ••• •• 56', initials: 'AN', hue: 'pink' },
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, width: 360 }}>
        <AccountCard {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof AccountCard>

export const Playground: Story = {}

/** Au repos, avec le rôle, désactivée. */
export const States: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing.xl, width: 360 }}>
        <AccountCard name="Awa Ndiaye" phone="+221 77 ••• •• 56" initials="AN" />
        <AccountCard name="Awa Ndiaye" phone="+221 77 ••• •• 56" initials="AN" role="Agent terrain · Coopérative de Thiès" />
        <AccountCard name="Awa Ndiaye" phone="+221 77 ••• •• 56" initials="AN" disabled />
      </View>
    )
  },
}
