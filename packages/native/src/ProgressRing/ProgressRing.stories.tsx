import type { Meta, StoryObj } from '@storybook/react'
import { useEffect, useState, type ReactNode } from 'react'
import { View } from 'react-native'
import { ProgressRing } from './ProgressRing'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof ProgressRing> = {
  title: 'Feedback & chargement/ProgressRing',
  component: ProgressRing,
  // wip (ADR-0093): drawn in Figma as « provisoire » (734:6622) and in the storage rows (926:384); not yet in the app.
  tags: ['wip', 'primitive'],
  parameters: {
    docs: {
      description: {
        component:
          'L’avancement d’un téléchargement, en cercle : une piste grise, l’arc vert depuis midi dans le sens ' +
          'horaire, un carré au centre tant qu’il court. En attente, le trait de la piste seul ; fini, tout le ' +
          'cercle en vert avec une coche. Une mesure, pas un bouton : on arrête par « Supprimer du téléphone ».',
      },
    },
  },
  args: { state: 'progress', value: 0.5, accessibilityLabel: 'Données géospatiales' },
}
export default meta

type Story = StoryObj<typeof ProgressRing>

export const Playground: Story = {}

/** En attente, en cours, fini — dans la case de 48 de la ligne. */
export const States: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const cell = (child: ReactNode) => <View style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>{child}</View>
    return (
      <View style={{ flexDirection: 'row', gap: spacing.xl, padding: spacing.xl, backgroundColor: colors.bg.default }}>
        {cell(<ProgressRing state="pending" />)}
        {cell(<ProgressRing state="progress" value={0.25} />)}
        {cell(<ProgressRing state="progress" value={0.5} />)}
        {cell(<ProgressRing state="progress" value={0.8} />)}
        {cell(<ProgressRing state="done" />)}
      </View>
    )
  },
}

/** Une valeur nouvelle voyage depuis celle qui est montrée. */
export const Running: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [value, setValue] = useState(0)
    useEffect(() => {
      const t = setInterval(() => setValue((v) => (v >= 1 ? 0 : Math.min(1, v + 0.15))), 900)
      return () => clearInterval(t)
    }, [])
    return (
      <View style={{ padding: spacing.xl, backgroundColor: colors.bg.default, alignItems: 'flex-start' }}>
        <ProgressRing state={value >= 1 ? 'done' : 'progress'} value={value} />
      </View>
    )
  },
}
