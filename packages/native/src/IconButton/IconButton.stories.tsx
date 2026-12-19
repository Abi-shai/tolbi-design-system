import type { Meta, StoryObj } from '@storybook/react'
import type { ReactNode } from 'react'
import { View } from 'react-native'
import { IconButton } from './IconButton'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof IconButton> = {
  title: 'Actions/IconButton',
  component: IconButton,
  // wip (ADR-0093): drawn and validated on 19 Dec. (Figma page 09, 655:4327); the app does not render it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Un bouton qui est une icône seule, nommée pour un lecteur d’écran (Material 3 « Icon button »). ' +
          '`standard` sans fond, sur une feuille ou le fond de page ; `tonal` sur la bande d’en-tête. ' +
          '`sm` dessiné 44 et touché 48, `md` 48, `lg` carré de 56. Appuyé, un voile ; jamais une autre taille. ' +
          '`TopAppBar` et `BottomSheetHeader` le rendent au lieu de le redessiner.',
      },
    },
  },
  args: { icon: 'x', label: 'Fermer', onPress: () => {} },
}
export default meta

type Story = StoryObj<typeof IconButton>

export const Playground: Story = {}

const Cell = ({ label, children }: { label: string; children: ReactNode }) => {
  const { spacing } = useTheme()
  return (
    <View style={{ alignItems: 'center', gap: spacing.md }}>
      {children}
      <Text variant="labelMd" color="subtle">
        {label}
      </Text>
    </View>
  )
}

/** Sans fond, sur une feuille puis sur le fond de page : au repos, désactivé. L’appui se voit au toucher. */
export const Standard: Story = {
  render: () => {
    const { colors, spacing, radius } = useTheme()
    return (
      <View style={{ flexDirection: 'row', gap: spacing.xl }}>
        {[colors.bg.default, colors.bg.ground].map((ground) => (
          <View key={ground} style={{ flexDirection: 'row', gap: spacing['3xl'], padding: spacing['2xl'], backgroundColor: ground, borderRadius: radius.block }}>
            <Cell label="Repos">
              <IconButton icon="x" label="Fermer" onPress={() => {}} />
            </Cell>
            <Cell label="Désactivé">
              <IconButton icon="x" label="Fermer" disabled />
            </Cell>
          </View>
        ))}
      </View>
    )
  },
}

/** Sur la bande d’en-tête : le retour (44, touché 48) et les paramètres (carré de 56). */
export const Tonal: Story = {
  render: () => {
    const { colors, spacing, radius } = useTheme()
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing['3xl'], padding: spacing['2xl'], backgroundColor: colors.bg.header, borderRadius: radius.block }}>
        <IconButton variant="tonal" size="sm" icon="arrow-left" label="Retour" onPress={() => {}} />
        <IconButton variant="tonal" size="sm" icon="arrow-left" label="Retour" disabled />
        <IconButton variant="tonal" size="lg" icon="settings" label="Paramètres" onPress={() => {}} />
        <IconButton variant="tonal" size="lg" icon="settings" label="Paramètres" disabled />
      </View>
    )
  },
}
