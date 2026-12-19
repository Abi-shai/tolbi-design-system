import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { FormField } from './FormField'
import { TextField } from '../TextField/TextField'
import { DropdownField } from '../DropdownField/DropdownField'
import { TextArea } from '../TextArea/TextArea'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof FormField> = {
  title: 'Saisie/FormField',
  component: FormField,
  // wip (ADR-0093): Figma draws label, hint and error inside each field; coded as the web's wrapper (ADR-0008), not yet in a screen.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le champ autour d’un contrôle — le `FormField` du web (ADR-0008) : lui seul porte le libellé, « (facultatif) », ' +
          'l’aide, l’erreur et le câblage ; le contrôle (`TextField`, `DropdownField`, `TextArea`) ne dessine que sa boîte ' +
          'et lit le champ par `useFormField()`. Libellé au-dessus, jamais flottant (`labelMdStrong` `text-subtle`), 6 au-dessus ' +
          'de la boîte ; « (facultatif) » écrit, pas d’astérisque ; l’erreur prend la place de l’aide et rend le contour rouge. ' +
          'Un contrôle avec une limite y écrit son compteur, au bout du pied.',
      },
    },
  },
  args: { label: 'Prénom', optional: false, hint: 'Comme sur la pièce d’identité.', error: undefined, disabled: false },
  render: (args) => (
    <FormField {...args}>
      <TextField placeholder="Ex. Awa" />
    </FormField>
  ),
}
export default meta

type Story = StoryObj<typeof FormField>

export const Playground: Story = {}

/** Les trois boîtes dans le même champ : écrire, choisir, raconter. */
export const WithEachControl: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [crop, setCrop] = useState<string | undefined>()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['3xl'], width: 360 }}>
        <FormField label="Surface" hint="En hectares, à une décimale.">
          <TextField placeholder="Ex. 2,5" unit="ha" keyboardType="decimal-pad" />
        </FormField>
        <FormField label="Culture" error={crop ? undefined : 'Choisissez une valeur pour continuer.'}>
          <DropdownField icon="sprout" value={crop} onPress={() => setCrop(crop ? undefined : 'Arachide')} />
        </FormField>
        <FormField label="Observation" optional>
          <TextArea placeholder="Ex. Feuilles jaunies au bord est de la parcelle." maxLength={500} />
        </FormField>
      </View>
    )
  },
}
