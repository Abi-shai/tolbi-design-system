import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { DropdownField } from './DropdownField'
import { FormField } from '../FormField/FormField'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof DropdownField> = {
  title: 'Saisie/DropdownField',
  component: DropdownField,
  // wip (ADR-0093): drawn in Figma (Liste déroulante, 153:705); the bottom sheet it opens is a later batch.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le champ où l’on choisit — l’« exposed dropdown menu » de Material 3, le « pop-up button » d’HIG ; l’`InputDropdown` ' +
          '/ `DatePicker` du web. **La boîte du `TextField`**, mais un toucher ouvre un choix au lieu d’un clavier. La valeur, ' +
          'ou « Choisir… » en `text-placeholder` ; une icône ou un `Flag` en tête ; à la fin `chevron-down` (une feuille du ' +
          'bas de choix) ou `calendar` (une date). **Ouvert** : contour `brand-solid`, chevron retourné en `text-brand`. Le ' +
          'composant n’ouvre rien : le produit montre la feuille et passe `open` tant qu’elle est là.',
      },
    },
  },
  args: { value: undefined, kind: 'list', open: false, disabled: false },
  render: (args) => (
    <FormField label="Culture">
      <DropdownField {...args} />
    </FormField>
  ),
}
export default meta

type Story = StoryObj<typeof DropdownField>

export const Playground: Story = {}

/** Le jeu Figma sur le sol de l’app : vide, ouvert, rempli, erreur, désactivé — puis les têtes et la date. */
export const States: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['3xl'], width: 360 }}>
        <FormField label="Libellé"><DropdownField /></FormField>
        <FormField label="Libellé"><DropdownField open /></FormField>
        <FormField label="Libellé"><DropdownField value="Arachide" /></FormField>
        <FormField label="Libellé" error="Choisissez une valeur pour continuer."><DropdownField /></FormField>
        <FormField label="Libellé" disabled><DropdownField /></FormField>
        <FormField label="Culture"><DropdownField icon="sprout" value="Arachide" /></FormField>
        <FormField label="Pays"><DropdownField flag="SN" value="Sénégal" /></FormField>
        <FormField label="Date de semis"><DropdownField kind="date" value="12 juin 2026" /></FormField>
      </View>
    )
  },
}
