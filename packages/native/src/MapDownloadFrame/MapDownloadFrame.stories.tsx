import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { MapDownloadFrame } from './MapDownloadFrame'
import { MapTopBar } from '../MapTopBar/MapTopBar'
import { ActionFooter } from '../ActionFooter/ActionFooter'
import { mapLand } from '../tokens/native.js'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof MapDownloadFrame> = {
  title: 'Données/MapDownloadFrame',
  component: MapDownloadFrame,
  // wip (ADR-0093): drawn in Figma (Cadre de téléchargement, 959:11294); the veil without its blur is still to validate.
  tags: ['wip', 'primitive'],
  parameters: {
    docs: {
      description: {
        component:
          'Ce qui sera emporté hors ligne, comme le cadre « Télécharger la carte » d’Apple Plans : une fenêtre sur la ' +
          'carte, le dehors voilé, le bord et ses quatre poignées au jaune Tolbi, doublés d’un liseré sombre. Fixe : la ' +
          'carte bouge dessous. Il ne prend aucun toucher et ne dit rien au lecteur d’écran ; la taille à télécharger ' +
          'se dit à côté, en mots, par l’écran. Figma floute le dehors (8) ; le voile seul le porte ici.',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof MapDownloadFrame>

/** À 16 des bords de l’écran, sous l’en-tête, au-dessus du pied. */
export const OnTheMap: Story = {
  render: () => {
    const { spacing } = useTheme()
    return (
      <View style={{ width: 360, height: 640, backgroundColor: mapLand, overflow: 'hidden' }}>
        <View style={{ flex: 1, padding: spacing.xl }}>
          <MapDownloadFrame testID="frame" style={{ flex: 1, marginTop: 96 }} />
        </View>
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
          <MapTopBar topInset={44} leading={{ icon: 'x', label: 'Fermer', onPress: () => {} }} title="Données géospatiales" />
        </View>
        <ActionFooter surface="map" fade={false} action={{ label: 'Télécharger', onPress: () => {} }} />
      </View>
    )
  },
}
