import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import { RadioButton } from './RadioButton'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof RadioButton> = {
  title: 'Saisie/RadioButton',
  component: RadioButton,
  // wip (ADR-0093): drawn in Figma (Radio, 178:1272) and coded here; no screen of the app uses it yet.
  tags: ['wip', 'primitive'],
  parameters: {
    docs: {
      description: {
        component:
          'La marque d’un choix unique — Material 3 « radio button » ; HIG n’en a pas. **Une marque, pas un ' +
          'contrôle** : 20 × 20 dans une cible de 48, et la cible est **la ligne entière**, jamais le rond seul. La ' +
          'marque est donc cachée aux lecteurs d’écran : c’est la ligne qui porte `accessibilityRole="radio"` et ' +
          '`accessibilityState`, et qui lui passe `pressed`. Repos : anneau 2 px `text-subtlest` (4,97:1) ; choisi : ' +
          'anneau et point de 10 `brand-solid` ; pressé : halo de 40 (encre 8 %, marque 12 %) ; désactivé : tout ' +
          'gris ; erreur : anneau rouge sur les choix **vides** seulement. Radio quand un bouton valide ensuite, ' +
          'coche quand toucher la ligne applique et ferme.',
      },
    },
  },
  args: { selected: false, pressed: false, disabled: false, invalid: false },
}
export default meta

type Story = StoryObj<typeof RadioButton>

export const Playground: Story = {}

/** Le jeu Figma : sept variantes, sur le sol de l’app (`mobile/ground`). */
export const States: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const row = (selected: boolean) => (
      <View style={{ flexDirection: 'row', gap: spacing['5xl'] }}>
        <RadioButton selected={selected} />
        <RadioButton selected={selected} pressed />
        <RadioButton selected={selected} disabled />
        {selected ? <View style={{ width: 20 }} /> : <RadioButton invalid />}
      </View>
    )
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing['4xl'], gap: spacing['5xl'], alignSelf: 'flex-start' }}>
        {row(false)}
        {row(true)}
      </View>
    )
  },
}

/** Comment s’en servir : la ligne entière se touche, elle porte le rôle et passe `pressed` à la marque. */
export const InARow: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [chosen, setChosen] = useState('Agent de terrain')
    return (
      <View accessibilityRole="radiogroup" style={{ width: 328, backgroundColor: colors.bg.default }}>
        {['Agent de terrain', 'Superviseur'].map((label) => (
          <Pressable
            key={label}
            accessibilityRole="radio"
            accessibilityState={{ checked: chosen === label }}
            onPress={() => setChosen(label)}
            style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl }}
          >
            {({ pressed }) => (
              <>
                <RadioButton selected={chosen === label} pressed={pressed} />
                <Text variant="bodyMd">{label}</Text>
              </>
            )}
          </Pressable>
        ))}
      </View>
    )
  },
}
