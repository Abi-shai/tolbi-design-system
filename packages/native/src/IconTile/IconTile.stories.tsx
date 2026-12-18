import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { IconTile } from './IconTile'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof IconTile> = {
  title: 'Identité & média/IconTile',
  component: IconTile,
  // wip (ADR-0093): drawn in Figma (Tuile d'icône, 273:4406) and coded here; no screen of the app uses it yet.
  tags: ['wip', 'primitive'],
  parameters: {
    docs: {
      description: {
        component:
          'Une icône posée dans une tuile, pour dire **de quoi il s’agit**. `md` 40 (glyphe 20, rayon 10) en tête ' +
          'de ligne, `lg` 56 (glyphe 24, rayon 14) en tête de carte : **toujours neutres** (`bg-neutral`, ' +
          '`text-subtle`) — la tuile dit « quoi », jamais « comment ça va ». `xl` 72, ronde, pour un résultat ou ' +
          'un état vide : seule taille à porter un **ton**, qui choisit le fond, l’encre **et le glyphe** (coche, ' +
          'croix, triangle). Jamais de couleur par catégorie : un carré coloré est une organisation (`Avatar`).',
      },
    },
  },
  args: { icon: 'building-2', size: 'md' },
}
export default meta

type Story = StoryObj<typeof IconTile>

export const Playground: Story = {}

/** Le jeu Figma : md, lg et xl neutres, puis les trois tons de résultat. */
export const Sizes: Story = {
  render: () => {
    const { spacing } = useTheme()
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing['3xl'] }}>
        <IconTile icon="building-2" />
        <IconTile size="lg" icon="building-2" />
        <IconTile size="xl" icon="layout-grid" />
        <IconTile size="xl" tone="success" />
        <IconTile size="xl" tone="error" />
        <IconTile size="xl" tone="warning" />
      </View>
    )
  },
}
