import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ModuleTile } from './ModuleTile'
import { IconBadge } from '../IconBadge/IconBadge'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof ModuleTile> = {
  title: 'Navigation/ModuleTile',
  component: ModuleTile,
  // wip (ADR-0093): drawn in Figma (Tuile de module, 11:195) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'La tuile d’un module dans la grille de l’accueil : son dessin et son nom, la composition ne change jamais. Ce ' +
          'que le module a à dire passe par une seule pastille au coin du dessin — le plus grave l’emporte : Échec › ' +
          'À corriger › Nouveau / Nouveauté. Échec est le seul signe qui teinte la tuile.',
      },
    },
  },
  args: { module: 'Yield' },
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ width: 140, padding: spacing.xl, backgroundColor: colors.bg.ground }}>
        <ModuleTile {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof ModuleTile>

export const Playground: Story = {}

/** Les cinq signes de Figma, sur le gris de la page. */
export const Signals: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ flexDirection: 'row', gap: spacing.xl, padding: spacing.xl, backgroundColor: colors.bg.ground, width: 620 }}>
        <ModuleTile module="Yield" style={{ width: 108, flexGrow: 0 }} />
        <ModuleTile module="Yield" signal={{ kind: 'count', count: 2 }} style={{ width: 108, flexGrow: 0 }} />
        <ModuleTile module="Yield" signal={{ kind: 'new' }} style={{ width: 108, flexGrow: 0 }} />
        <ModuleTile module="Yield" signal={{ kind: 'toFix' }} style={{ width: 108, flexGrow: 0 }} />
        <ModuleTile module="Yield" signal={{ kind: 'failed' }} style={{ width: 108, flexGrow: 0 }} />
      </View>
    )
  },
}

/** Une grille de trois : les tuiles prennent la largeur de leur colonne. */
export const Grid: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const rows = [
      [{ module: 'Survey' as const }, { module: 'Yield' as const, signal: { kind: 'count' as const, count: 2 } }, { module: 'Scan' as const }],
      [{ module: 'Trace' as const, signal: { kind: 'toFix' as const } }, { module: 'ID' as const }, { module: 'Data' as const, signal: { kind: 'failed' as const } }],
    ]
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: colors.bg.ground }}>
        <View style={{ gap: 3, borderRadius: 20, overflow: 'hidden' }}>
          {rows.map((row, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 3 }}>
              {row.map((t) => (
                <ModuleTile key={t.module} {...t} style={{ flexBasis: 0 }} onPress={() => {}} />
              ))}
            </View>
          ))}
        </View>
      </View>
    )
  },
}

/** La pastille seule : les quatre sortes. */
export const Badges: Story = {
  render: () => {
    const { spacing } = useTheme()
    return (
      <View style={{ flexDirection: 'row', gap: spacing.lg, alignItems: 'center' }}>
        <IconBadge kind="count" count={2} />
        <IconBadge kind="count" count={120} />
        <IconBadge kind="new" />
        <IconBadge kind="toFix" />
        <IconBadge kind="failed" />
      </View>
    )
  },
}
