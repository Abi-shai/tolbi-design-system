import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { PhoneField, type PhoneCountry } from './PhoneField'
import { FormField } from '../FormField/FormField'
import { useTheme } from '../theme/ThemeProvider'

const SN: PhoneCountry = { code: 'SN', dialCode: '+221', name: 'Sénégal' }

const meta: Meta<typeof PhoneField> = {
  title: 'Saisie/PhoneField',
  component: PhoneField,
  // wip (ADR-0093): drawn in Figma (Champ téléphone, 153:633) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le numéro de téléphone (piste A, 9 déc.) — le `PhoneField` du web. **Une seule boîte** : le pays et le numéro ' +
          'sont une seule réponse. Le pays (drapeau, indicatif en `labelLgStrong`, chevron 16) ouvre la feuille « Choisir ' +
          'le pays » de l’écran ; un filet coupe la boîte de haut en bas ; le numéro est groupé (« 77 206 10 56 ») sur le ' +
          'pavé du téléphone. La boîte est celle du `TextField` ; le libellé, l’aide et l’erreur sont ceux du `FormField`.',
      },
    },
  },
  args: { country: SN, value: '' },
  render: (args) => {
    const [value, setValue] = useState(args.value)
    return (
      <FormField label="Numéro de téléphone">
        <PhoneField {...args} value={value} onChangeText={setValue} onCountryPress={() => {}} />
      </FormField>
    )
  },
}
export default meta

type Story = StoryObj<typeof PhoneField>

export const Playground: Story = {}

/** Le jeu Figma : vide, rempli, erreur, désactivé. */
export const States: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['3xl'], width: 360 }}>
        <FormField label="Numéro de téléphone"><PhoneField testID="p-empty" country={SN} value="" onCountryPress={() => {}} /></FormField>
        <FormField label="Numéro de téléphone"><PhoneField country={SN} value="771234567" onCountryPress={() => {}} /></FormField>
        <FormField label="Numéro de téléphone" error="Numéro incomplet : il faut 9 chiffres.">
          <PhoneField country={SN} value="771234567" onCountryPress={() => {}} />
        </FormField>
        <FormField label="Numéro de téléphone" disabled><PhoneField country={SN} value="771234567" /></FormField>
      </View>
    )
  },
}
