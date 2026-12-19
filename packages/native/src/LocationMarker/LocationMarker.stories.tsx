import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { LocationMarker, type LocationMarkerState } from './LocationMarker'
import { Text } from '../Text/Text'
import { mapLand } from '../tokens/native.js'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof LocationMarker> = {
  title: 'Données/LocationMarker',
  component: LocationMarker,
  // wip (ADR-0093): drawn in Figma (Position, 340:4603) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'La position de l’agent : le signe vert sur une pastille blanche de 36, le même sur tous les fonds. Boussole ' +
          'fiable = faisceau étroit ; incertaine = large et plus pâle ; en déplacement = flèche orientée par le cap ; ' +
          'périmée = point gris ; précision faible = halo dont la taille dit la précision. Sur Nuit, faisceau et halo ' +
          'passent en clair.',
      },
    },
  },
  args: { state: 'reliable', heading: 45 },
  render: (args) => (
    <View style={{ backgroundColor: mapLand, alignSelf: 'flex-start' }}>
      <LocationMarker {...args} />
    </View>
  ),
}
export default meta

type Story = StoryObj<typeof LocationMarker>

export const Playground: Story = {}

/** Les cinq états de Figma, cap 45°. */
export const States: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const states: [LocationMarkerState, string][] = [
      ['reliable', 'Boussole fiable'],
      ['uncertain', 'Boussole incertaine'],
      ['moving', 'En déplacement'],
      ['stale', 'Position périmée'],
      ['lowAccuracy', 'Précision faible'],
    ]
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xl, padding: spacing.xl, width: 740, backgroundColor: colors.bg.default }}>
        {states.map(([state, label]) => (
          <View key={state} style={{ gap: spacing.md }}>
            <View style={{ backgroundColor: mapLand }}>
              <LocationMarker state={state} heading={45} />
            </View>
            <Text variant="labelMd" color="subtle">
              {label}
            </Text>
          </View>
        ))}
      </View>
    )
  },
}
