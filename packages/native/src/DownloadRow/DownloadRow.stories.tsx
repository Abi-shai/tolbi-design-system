import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { DownloadRow } from './DownloadRow'
import { ListGroup } from '../ListGroup/ListGroup'
import { ModuleIcon } from '../ModuleIcon/ModuleIcon'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof DownloadRow> = {
  title: 'Structure/DownloadRow',
  component: DownloadRow,
  // wip (ADR-0093): drawn in Figma (Ligne à télécharger, 763:17842; Stockage 926:376); not yet in the app.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Une chose à emporter hors ligne : la grammaire de la ligne de liste (tête, titre, description sur deux ' +
          'lignes), une ligne de taille — le téléchargé puis le total, « — » tant que la zone n’est pas choisie — et ' +
          'ses actions au bout, une ou deux cases de 48. Pas une `ListItem` : une ligne de liste est une seule cible, ' +
          'celle-ci porte des boutons.',
      },
    },
  },
  args: {
    title: 'Données géospatiales',
    description: 'Parcelles, images satellitaires, données agronomiques',
    icon: 'clipboard-list',
    state: 'available',
    downloaded: '0',
    total: '480 Mo',
  },
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: colors.bg.ground }}>
        <DownloadRow {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof DownloadRow>

export const Playground: Story = {}

/** Les quatre états du composant Figma. */
export const States: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const common = { title: 'Données géospatiales', description: 'Parcelles, images satellitaires, données agronomiques', icon: 'clipboard-list' as const }
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: colors.bg.ground }}>
        <ListGroup>
          <DownloadRow {...common} state="available" downloaded="0" total="480 Mo" />
          <DownloadRow {...common} state="available" />
          <DownloadRow {...common} state="downloading" progress={0.5} downloaded="240" total="480 Mo" />
          <DownloadRow {...common} state="onDevice" downloaded="480" total="480 Mo" />
        </ListGroup>
      </View>
    )
  },
}

/** Paramètres › Stockage : le dessin du module en tête, l’anneau fini à la place du bouton éteint. */
export const Storage: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: colors.bg.ground }}>
        <ListGroup>
          <DownloadRow
            variant="storage"
            leading={<ModuleIcon module="Yield" variant="illustration" size={40} />}
            title="Achat bord champ · Maïs 2027"
            state="onDevice"
            downloaded="480"
            total="480 Mo"
          />
        </ListGroup>
      </View>
    )
  },
}
