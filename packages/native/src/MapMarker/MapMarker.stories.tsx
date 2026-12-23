import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { MapMarker } from './MapMarker'
import { MapCluster } from '../MapCluster/MapCluster'
import { mapLand } from '../tokens/native.js'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof MapMarker> = {
  title: 'Données/MapMarker',
  component: MapMarker,
  // wip (ADR-0093): drawn in Figma (A″, 1077:10933) on 23 Dec. and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Un objet sur la carte, en pastille (après Météo d’iOS) : un disque de couleur qui porte le glyphe, une plaque ' +
          'blanche qui l’entoure, une petite pointe, et un point au sol qui marque le lieu. Le statut choisit la couleur ' +
          'et le glyphe. Choisie, la pastille grossit de 30 % sans se lever et écrit son code sous le point. De loin, ' +
          'hors d’un groupe, un point de 10 liseré de blanc. Aucun liseré sombre : l’ombre seule la détache.',
      },
    },
  },
  args: { status: 'sent', label: 'COL-0007, envoyée' },
  render: (args) => (
    <View style={{ padding: 32, backgroundColor: mapLand, alignItems: 'flex-start' }}>
      <MapMarker {...args} />
    </View>
  ),
}
export default meta

type Story = StoryObj<typeof MapMarker>

export const Playground: Story = {}

/** L’anatomie de la planche : envoyée, à corriger, à corriger choisie. */
export const Statuses: Story = {
  render: () => {
    const { spacing } = useTheme()
    return (
      <View style={{ width: 360, height: 160, padding: spacing['3xl'], backgroundColor: mapLand, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-start' }}>
        <MapMarker status="sent" label="COL-0003, envoyée" />
        <MapMarker status="toFix" label="COL-0005, à corriger" />
        <MapMarker status="toFix" label="COL-0007, à corriger" selected code="COL-0007" />
      </View>
    )
  },
}

/** De loin, hors d’un groupe : le point dans la couleur du statut. */
export const FarAway: Story = {
  render: () => {
    const { spacing } = useTheme()
    return (
      <View style={{ padding: spacing['3xl'], backgroundColor: mapLand, flexDirection: 'row', gap: spacing['3xl'] }}>
        <MapMarker variant="dot" status="sent" label="COL-0003, envoyée" />
        <MapMarker variant="dot" status="sent" label="COL-0004, envoyée" />
        <MapMarker variant="dot" status="toFix" label="COL-0005, à corriger" />
      </View>
    )
  },
}

const PLACES = [
  { id: 'COL-0001', x: 40, y: 100, status: 'sent' },
  { id: 'COL-0002', x: 72, y: 118, status: 'sent' },
  { id: 'COL-0003', x: 126, y: 88, status: 'sent' },
  { id: 'COL-0004', x: 190, y: 142, status: 'sent' },
  { id: 'COL-0005', x: 222, y: 164, status: 'sent' },
  { id: 'COL-0007', x: 100, y: 250, status: 'toFix' },
  { id: 'COL-0008', x: 290, y: 280, status: 'sent' },
] as const

/** Un point touché : la pastille grossit autour du lieu et écrit son code ; un groupe garde son anneau. */
export const OnTheMap: Story = {
  render: () => {
    const [chosen, setChosen] = useState<string>('COL-0007')
    return (
      <View style={{ width: 360, height: 380, backgroundColor: mapLand, overflow: 'hidden' }}>
        {PLACES.map((p) => (
          // The place is the ground dot's centre: (17, 46) of 34 × 49, × 1.3 when chosen.
          <View key={p.id} style={{ position: 'absolute', left: p.x - (chosen === p.id ? 22.1 : 17), top: p.y - (chosen === p.id ? 59.8 : 46) }}>
            <MapMarker
              status={p.status}
              label={`${p.id}, ${p.status === 'sent' ? 'envoyée' : 'à corriger'}`}
              selected={chosen === p.id}
              code={p.id}
              onPress={() => setChosen(p.id)}
            />
          </View>
        ))}
        <View style={{ position: 'absolute', left: 260 - 20, top: 320 - 20 }}>
          <MapCluster count={6} toFix={1} label="6 collectes, dont 1 à corriger" onPress={() => {}} />
        </View>
      </View>
    )
  },
}
