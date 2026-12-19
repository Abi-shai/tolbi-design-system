import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { MeasurementCard } from './MeasurementCard'
import { mapLand } from '../tokens/native.js'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof MeasurementCard> = {
  title: 'Feedback & chargement/MeasurementCard',
  component: MeasurementCard,
  // wip (ADR-0093): drawn in Figma (Carte de mesure, 340:4561) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'La carte sous la carte pendant la vérification du GPS. Une bande de 40 dit l’étape — calibrage, ' +
          'vérification, signal faible, terminée — avec une jauge derrière ses mots ; dessous, le temps, la ' +
          'précision et le compte des vérifications. Pas encore mesuré = « — ». Le produit compte et écrit les ' +
          'chiffres.',
      },
    },
  },
  args: { state: 'verifying', progress: 0.4, time: '0:09', accuracy: '9 m', count: '1 / 4' },
  render: (args) => {
    const { spacing } = useTheme()
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: mapLand }}>
        <MeasurementCard {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof MeasurementCard>

export const Playground: Story = {}

/** Les quatre étapes, comme dans Figma. */
export const States: Story = {
  render: () => {
    const { spacing } = useTheme()
    return (
      <View style={{ width: 360, padding: spacing.xl, gap: spacing.xl, backgroundColor: mapLand }}>
        <MeasurementCard state="calibrating" progress={0.3} time={null} accuracy="9 m" count="1 / 4" />
        <MeasurementCard state="verifying" progress={0.4} time="0:09" accuracy="9 m" count="1 / 4" />
        <MeasurementCard state="weakSignal" progress={0.6} time="0:06" accuracy="24 m" count="1 / 4" />
        <MeasurementCard state="done" verification={1} time="15 s" accuracy="9 m" count="1 / 4" />
      </View>
    )
  },
}
