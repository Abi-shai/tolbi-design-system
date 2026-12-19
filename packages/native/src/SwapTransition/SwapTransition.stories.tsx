import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { SwapTransition } from './SwapTransition'
import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof SwapTransition> = {
  title: 'Mouvement/SwapTransition',
  component: SwapTransition,
  // wip (ADR-0093): ported in ADR-0265 lot 2; no screen of the app has used it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Un contenu passe la main à un autre au même endroit — les mots d’une attente à 5 s et 15 s, le marqueur ' +
          'd’une étape, l’état d’une bande. Un effet, pas un déplacement : l’opacité croise sur `quick`. ' +
          '`sequence` (par défaut) fait sortir avant d’entrer ; `overlap` croise les deux dans une même boîte, ' +
          'pour ce qui ne doit jamais manquer — une position sur la carte.',
      },
    },
  },
}
export default meta

const WORDS = ['Vérification du code…', 'Vérification… le réseau est lent', 'Toujours en cours…']

export const Sequence: StoryObj<typeof SwapTransition> = {
  name: 'Séquence',
  render: function Sequence() {
    const { spacing } = useTheme()
    const [step, setStep] = useState(0)
    return (
      <View style={{ gap: spacing.xl, alignItems: 'flex-start' }}>
        <SwapTransition swapKey={step}>
          <Text variant="bodySm" color="subtle">{WORDS[step]}</Text>
        </SwapTransition>
        <Button variant="secondary" size="sm" label="Étape suivante" onPress={() => setStep((s) => (s + 1) % WORDS.length)} />
      </View>
    )
  },
}

export const Overlap: StoryObj<typeof SwapTransition> = {
  name: 'Croisement',
  render: function Overlap() {
    const { spacing, colors } = useTheme()
    const [off, setOff] = useState(false)
    return (
      <View style={{ gap: spacing.xl, alignItems: 'flex-start' }}>
        <SwapTransition swapKey={off ? 'off' : 'on'} mode="overlap">
          <Icon name={off ? 'wifi-off' : 'wifi'} size={24} weight={2.5} color={off ? colors.text.subtle : colors.text.brand} />
        </SwapTransition>
        <Button variant="secondary" size="sm" label={off ? 'Reconnecter' : 'Couper le réseau'} onPress={() => setOff((v) => !v)} />
      </View>
    )
  },
}
