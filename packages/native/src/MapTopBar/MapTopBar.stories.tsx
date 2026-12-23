import type { Meta, StoryObj } from '@storybook/react'
import type { ReactNode } from 'react'
import { View } from 'react-native'
import { MapTopBar } from './MapTopBar'
import { mapLand } from '../tokens/native.js'

const meta: Meta<typeof MapTopBar> = {
  title: 'Navigation/MapTopBar',
  component: MapTopBar,
  // wip (ADR-0093): drawn in Figma (En-tête de carte, 767:5042), deployed on 21 screens, coded here; not yet in the app.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'La barre posée sur une carte : une bande du verre des contrôles de carte, son filet au pied, aucun fondu. ' +
          'Une action à chaque bout (glyphe seul, 44), et au milieu un titre centré (une description dessous), la ' +
          'recherche de la carte, ou rien. Une action absente garde sa place autour d’un titre ; la recherche, elle, ' +
          'va jusqu’au bord.',
      },
    },
  },
  args: {
    title: 'Vérification du GPS',
    leading: { icon: 'x', label: 'Fermer', onPress: () => {} },
    trailing: { icon: 'layers', label: 'Affichage de la carte', onPress: () => {} },
    topInset: 44,
  },
  render: (args) => (
    <View style={{ width: 360, height: 220, backgroundColor: mapLand }}>
      <MapTopBar {...args} />
    </View>
  ),
}
export default meta

type Story = StoryObj<typeof MapTopBar>

export const Playground: Story = {}

/** Les trois contenus du composant Figma, puis un titre sans action à droite. */
export const Contents: Story = {
  render: () => {
    const close = { icon: 'x' as const, label: 'Fermer', onPress: () => {} }
    const layers = { icon: 'layers' as const, label: 'Affichage de la carte', onPress: () => {} }
    const band = (child: ReactNode) => <View style={{ width: 360, height: 150, backgroundColor: mapLand }}>{child}</View>
    return (
      <View style={{ gap: 16 }}>
        {band(<MapTopBar topInset={44} leading={close} trailing={layers} title="Recensement producteurs du sud" description="12 collectes" />)}
        {band(<MapTopBar topInset={44} leading={close} search={{ placeholder: 'Rechercher un lieu' }} />)}
        {band(<MapTopBar topInset={44} leading={close} trailing={layers} />)}
        {band(<MapTopBar topInset={44} leading={close} title="Vérification du GPS" />)}
      </View>
    )
  },
}
