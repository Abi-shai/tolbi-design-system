import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { BlockTitle } from './BlockTitle'
import { EmptyState } from '../EmptyState/EmptyState'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof BlockTitle> = {
  title: 'Structure/BlockTitle',
  component: BlockTitle,
  // wip (ADR-0093): drawn in Figma (Titre de bloc, 11:226) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le titre d’un bloc, posé sur le fond gris au-dessus du bloc : `headingLg`, encre forte, casse de phrase. À ' +
          'droite, un compte en gris ou un lien (`Button` texte petit, avec son chevron). Rythme : 12 du titre à son bloc, ' +
          '32 d’un bloc au titre suivant — c’est ce qui rattache le titre à son bloc. Pas `SectionHeader`, qui nomme un ' +
          'groupe de lignes dans une liste.',
      },
    },
  },
  args: { title: 'Mes modules', count: 9 },
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, width: 360 }}>
        <BlockTitle {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof BlockTitle>

export const Playground: Story = {}

/** Les accessoires : un compte, quelques mots (`meta`), un lien, rien. */
export const Accessories: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['3xl'], width: 360 }}>
        <BlockTitle testID="b-count" title="Mes modules" count={9} />
        <BlockTitle testID="b-meta" title="Fiches envoyées" meta="7 derniers jours" />
        <BlockTitle testID="b-link" title="Mes modules" action={{ label: 'Tout voir', onPress: () => {} }} />
        <BlockTitle title="Mes modules" />
      </View>
    )
  },
}

/** Dans la page : 12 jusqu’au bloc, 32 jusqu’au titre suivant. */
export const InThePage: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, width: 360 }}>
        <BlockTitle title="Visites en cours" />
        <EmptyState variant="block" title="Aucune visite en cours" description="Une visite commencée et laissée apparaîtra ici." style={{ marginTop: spacing.lg }} />
        <BlockTitle title="Mes modules" count={9} style={{ marginTop: spacing['4xl'] }} />
        <EmptyState variant="block" title="Aucun module" description="Les modules de votre organisation apparaîtront ici." style={{ marginTop: spacing.lg }} />
      </View>
    )
  },
}
