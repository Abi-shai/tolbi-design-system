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

/**
 * Ce que l’app a demandé en adoptant le kit (20 déc., pistes A) : l’état activé, la corbeille rouge, la
 * petite taille sous une bulle, le disque plein d’un composeur.
 */
export const Requested: Story = {
  name: 'Activé, danger, xs, filled',
  render: function Requested() {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['3xl'], width: 360 }}>
        <View style={{ flexDirection: 'row', gap: spacing.lg }}>
          <IconButton icon="zap" label="Lampe torche" selected={false} />
          <IconButton icon="zap" label="Lampe torche" selected />
          <IconButton icon="sun" label="Mode soleil" selected />
          <IconButton icon="trash-2" label="Supprimer le brouillon" tone="danger" />
        </View>
        <View style={{ backgroundColor: colors.bg.default, borderRadius: 20, padding: spacing.xl, gap: spacing.md }}>
          <Text variant="bodyMd">Votre parcelle de Ndiaye a reçu 12 mm de pluie cette semaine.</Text>
          <View style={{ flexDirection: 'row', marginLeft: -spacing.md }}>
            <IconButton size="xs" icon="volume-2" label="Lire la réponse" />
            <IconButton size="xs" icon="thumbs-up" label="Bonne réponse" selected />
            <IconButton size="xs" icon="thumbs-down" label="Mauvaise réponse" selected={false} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.lg }}>
          <IconButton variant="filled" icon="mic" label="Dicter" />
          <IconButton variant="filled" icon="arrow-up" label="Envoyer" />
          <IconButton variant="filled" icon="square" label="Arrêter l’enregistrement" />
          <IconButton variant="filled" icon="arrow-up" label="Envoyer" disabled />
        </View>
      </View>
    )
  },
}
