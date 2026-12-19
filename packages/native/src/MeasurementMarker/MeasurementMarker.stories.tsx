import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { MeasurementMarker } from './MeasurementMarker'
import { mapLand } from '../tokens/native.js'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof MeasurementMarker> = {
  title: 'Données/MeasurementMarker',
  component: MeasurementMarker,
  // wip (ADR-0093): drawn in Figma (Repère de mesure, 340:4397) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le repère d’une mesure GPS faite : un disque vert de 22, liseré blanc, son numéro ; la précision mesurée dans ' +
          'une pastille blanche passée sous le disque. Le centre du disque est le point mesuré. Le pointillé qui relie ' +
          'les mesures est dessiné par la carte.',
      },
    },
  },
  args: { number: 1, accuracy: '6 m' },
  render: (args) => (
    <View style={{ padding: 24, backgroundColor: mapLand, alignItems: 'flex-start' }}>
      <MeasurementMarker {...args} />
    </View>
  ),
}
export default meta

type Story = StoryObj<typeof MeasurementMarker>

export const Playground: Story = {}

/** Quatre mesures, avec et sans la précision. */
export const Series: Story = {
  render: () => {
    const { spacing } = useTheme()
    return (
      <View style={{ padding: spacing.xl, backgroundColor: mapLand, gap: spacing.xl }}>
        <View style={{ flexDirection: 'row', gap: spacing.xl }}>
          {['6 m', '4 m', '12 m', '3 m'].map((a, i) => (
            <MeasurementMarker key={i} number={i + 1} accuracy={a} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.xl }}>
          {[1, 2, 3, 4].map((n) => (
            <MeasurementMarker key={n} number={n} />
          ))}
        </View>
      </View>
    )
  },
}
