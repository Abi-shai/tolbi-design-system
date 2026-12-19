import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { Keypad } from './Keypad'
import { PinDots } from '../PinDots/PinDots'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof Keypad> = {
  title: 'Saisie/Keypad',
  component: Keypad,
  // wip (ADR-0093): drawn in Figma (Pavé numérique, 165:933) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le pavé du code PIN, dessiné dans l’app (piste B, 10 déc.) : identique sur tous les téléphones, quel que soit le ' +
          'clavier installé — un clavier tiers pourrait enregistrer le PIN, le suggérer ou le copier. Pas de champ texte : ' +
          'douze `KeypadKey` à 8 d’écart, 328 × 232, dans le pied de l’écran. Pendant la vérification, le pavé entier passe ' +
          'à 40 % et plus aucune touche ne répond. **Jamais pour le code SMS** : le clavier du téléphone y propose le code reçu.',
      },
    },
  },
  args: { disabled: false },
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, alignSelf: 'flex-start' }}>
        <Keypad {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof Keypad>

export const Playground: Story = {}

/** Repos et vérification (pavé à 40 %). */
export const States: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['4xl'], flexDirection: 'row' }}>
        <Keypad testID="pad" />
        <Keypad disabled />
      </View>
    )
  },
}

/** Avec les ronds du PIN : le pavé dit la touche, l’écran garde le code. */
export const WithTheDots: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [code, setCode] = useState('')
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['4xl'], width: 360, alignItems: 'center' }}>
        <PinDots filled={code.length} />
        <Keypad onDigit={(d) => setCode((c) => (c + d).slice(0, 4))} onDelete={() => setCode((c) => c.slice(0, -1))} />
      </View>
    )
  },
}
