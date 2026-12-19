import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { TextArea } from './TextArea'
import { FormField } from '../FormField/FormField'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof TextArea> = {
  title: 'Saisie/TextArea',
  component: TextArea,
  // wip (ADR-0093): drawn in Figma (Zone de texte, 154:658) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Quelques phrases — le `TextareaInputField` du web ; le « text view » d’HIG. La boîte du `TextField`, **au moins ' +
          '120 de haut** (trois lignes), qui grandit avec le texte. Le compteur n’existe qu’avec une limite (`maxLength`) : ' +
          '« 12 / 500 » au bout du pied, écrit par le `FormField`, rouge avec l’erreur.',
      },
    },
  },
  args: { placeholder: 'Ex. Feuilles jaunies au bord est de la parcelle.', maxLength: 500 },
  render: (args) => (
    <FormField label="Observation">
      <TextArea {...args} />
    </FormField>
  ),
}
export default meta

type Story = StoryObj<typeof TextArea>

export const Playground: Story = {}

/** Le jeu Figma sur le sol de l’app : vide, rempli, erreur, désactivé. */
export const States: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const ex = 'Ex. Feuilles jaunies au bord est de la parcelle.'
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['3xl'], width: 360 }}>
        <FormField label="Libellé"><TextArea placeholder={ex} maxLength={500} /></FormField>
        <FormField label="Libellé"><TextArea defaultValue="Feuilles jaunies au bord est de la parcelle." maxLength={500} /></FormField>
        <FormField label="Libellé" error="Décrivez ce que vous avez vu pour continuer."><TextArea placeholder={ex} maxLength={500} /></FormField>
        <FormField label="Libellé" disabled><TextArea placeholder={ex} maxLength={500} /></FormField>
      </View>
    )
  },
}
