import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ModuleGrid } from './ModuleGrid'
import { ModuleTile } from '../ModuleTile/ModuleTile'
import { moduleNames } from '../ModuleIcon/registry'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof ModuleGrid> = {
  title: 'Navigation/ModuleGrid',
  component: ModuleGrid,
  // wip (ADR-0093): asked for by the app on 20 Dec.; its home page adopts it.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'La grille des modules de l’accueil — la règle de ListGroup dans les deux sens : 3 de couture, ' +
          'les coins extérieurs du contour à 20. Une dernière ligne incomplète laisse ses cases vides ; le ' +
          'contour suit les tuiles.',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof ModuleGrid>

/** Trois colonnes, puis une ligne incomplète (7, puis 8). */
export const Rows: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ width: 360, padding: spacing.xl, gap: spacing['4xl'], backgroundColor: colors.bg.ground }}>
        {[6, 7, 8].map((n) => (
          <ModuleGrid key={n}>
            {moduleNames.slice(0, n).map((m) => (
              <ModuleTile key={m} module={m} onPress={() => {}} />
            ))}
          </ModuleGrid>
        ))}
      </View>
    )
  },
}
