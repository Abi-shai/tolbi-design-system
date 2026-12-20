import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { InaCard } from './InaCard'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof InaCard> = {
  title: 'Identité & média/InaCard',
  component: InaCard,
  // wip (ADR-0093): Figma's own word is « provisoire » — its form is drawn again with its journey.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'La carte INA, recto, avec des barres là où la carte imprime ses données — le repère au-dessus de ' +
          'la saisie manuelle. Générée depuis Figma (509:372) ; le filigrane est la silhouette ID en blanc à 5 %, ' +
          'monochrome. Ses encres sont celles de la carte imprimée : elles ne suivent pas le mode.',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof InaCard>

/** Au-dessus de la saisie du numéro : à 86 % de la largeur, comme dans l'app. */
export const AboveTheEntry: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ width: 360, padding: spacing.xl, gap: spacing.xl, backgroundColor: colors.bg.ground, alignItems: 'center' }}>
        <InaCard style={{ width: '86%' }} />
        <Text variant="bodyMd" color="subtle" style={{ textAlign: 'center' }}>Saisissez le numéro INA</Text>
      </View>
    )
  },
}
