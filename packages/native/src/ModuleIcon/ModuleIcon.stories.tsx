import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ModuleIcon } from './ModuleIcon'
import { moduleNames } from './registry'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof ModuleIcon> = {
  title: 'Identité & média/ModuleIcon',
  component: ModuleIcon,
  // wip (ADR-0093): the web's drawings, generated for the native kit; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le dessin d’un module — les mêmes que le web, générés depuis ses fichiers (`npm run module-art`). `illustration` ' +
          'le dessin seul (la tuile, la ligne, la carte en sont la surface), `logo` le dessin sur sa tuile arrondie.',
      },
    },
  },
  args: { module: 'Yield', variant: 'illustration', size: 48 },
}
export default meta

type Story = StoryObj<typeof ModuleIcon>

export const Playground: Story = {}

/** Les treize modules, dans les deux formes. */
export const AllModules: Story = {
  render: () => {
    const { spacing } = useTheme()
    return (
      <View style={{ gap: spacing.xl }}>
        {(['illustration', 'logo'] as const).map((variant) => (
          <View key={variant} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, width: 420 }}>
            {moduleNames.map((m) => (
              <View key={m} style={{ alignItems: 'center', gap: spacing.xs, width: 56 }}>
                <ModuleIcon module={m} variant={variant} size={44} />
                <Text variant="labelMd" color="subtle" numberOfLines={1}>
                  {m}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    )
  },
}

/** En noir et blanc (`monochrome`) : chaque couleur devient le gris de sa luminosité — le signe d’un écran encore vide. */
export const Monochrome: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, width: 420, padding: spacing.lg, backgroundColor: colors.bg.ground }}>
        {moduleNames.map((m) => (
          <ModuleIcon key={m} module={m} variant="illustration" size={44} monochrome />
        ))}
      </View>
    )
  },
}
