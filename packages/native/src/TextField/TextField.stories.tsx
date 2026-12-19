import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { TextField } from './TextField'
import { FormField } from '../FormField/FormField'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof TextField> = {
  title: 'Saisie/TextField',
  component: TextField,
  // wip (ADR-0093): drawn in Figma (Champ de saisie, 152:690) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le champ où l’on écrit — le « text field » d’HIG et de Material 3, l’`InputField` du web. **Une seule boîte pour ' +
          'tous les types** : une icône en tête, une unité, ou un bouton à la fin (l’œil du mot de passe, la cible GPS). 56 de ' +
          'haut, rayon 14, blanche sur le sol gris ; focus 2 px `brand-solid`, erreur 2 px `error-solid`, désactivé ' +
          '`bg-disabled`, lecture seule = cadenas. Le texte d’exemple dit un exemple (« Ex. Awa »), jamais le nom du champ, qui ' +
          'est le libellé du `FormField`. Touchez un champ pour voir le focus.',
      },
    },
  },
  args: { placeholder: 'Ex. Awa' },
  render: (args) => (
    <FormField label="Libellé">
      <TextField {...args} />
    </FormField>
  ),
}
export default meta

type Story = StoryObj<typeof TextField>

export const Playground: Story = {}

/** Le jeu Figma sur le sol de l’app : vide, rempli, erreur, désactivé, lecture seule. */
export const States: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['3xl'], width: 360 }}>
        <FormField label="Libellé"><TextField testID="tf-empty" placeholder="Ex. Awa" /></FormField>
        <FormField label="Libellé"><TextField defaultValue="Ex. Awa" /></FormField>
        <FormField label="Libellé" error="Il faut une valeur pour continuer."><TextField placeholder="Ex. Awa" /></FormField>
        <FormField label="Libellé" disabled><TextField placeholder="Ex. Awa" /></FormField>
        <FormField label="Libellé"><TextField readOnly value="Ex. Awa" /></FormField>
      </View>
    )
  },
}

/** Une boîte, trois types : l’icône en tête, l’unité, le bouton à la fin. */
export const Types: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [shown, setShown] = useState(false)
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['3xl'], width: 360 }}>
        <FormField label="Village"><TextField icon="map-pin" placeholder="Ex. Ndiaganiao" /></FormField>
        <FormField label="Surface"><TextField unit="ha" placeholder="Ex. 2,5" keyboardType="decimal-pad" /></FormField>
        <FormField label="Mot de passe">
          <TextField
            secureTextEntry={!shown}
            defaultValue="arachide2026"
            action={{ icon: shown ? 'eye-off' : 'eye', label: shown ? 'Masquer le mot de passe' : 'Afficher le mot de passe', onPress: () => setShown(!shown) }}
          />
        </FormField>
      </View>
    )
  },
}
