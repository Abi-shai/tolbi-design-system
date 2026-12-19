import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { RevealTransition } from './RevealTransition'
import { Banner } from '../Banner/Banner'
import { Button } from '../Button/Button'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof RevealTransition> = {
  title: 'Mouvement/RevealTransition',
  component: RevealTransition,
  // wip (ADR-0093): ported in ADR-0265 lot 2; no screen of the app has used it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Ce qui prend sa place dans la page l’ouvre au lieu de la bousculer : la hauteur s’ouvre sur `ambient`, ' +
          'le contenu suit un `enter` plus tard, monte de 6 et apparaît sur `considered`. Les composants du kit ' +
          'n’animent pas leur propre arrivée : le produit enveloppe ce qu’il montre et cache — un bandeau, un encart.',
      },
    },
  },
}
export default meta

export const Bandeau: StoryObj<typeof RevealTransition> = {
  render: function Bandeau() {
    const { spacing, colors } = useTheme()
    const [show, setShow] = useState(false)
    return (
      <View style={{ gap: spacing.xl, backgroundColor: colors.bg.ground, padding: spacing.xl, width: 360 }}>
        <Button variant="secondary" size="sm" label={show ? 'Masquer' : 'Afficher le bandeau'} onPress={() => setShow((v) => !v)} />
        <View>
          <RevealTransition show={show}>
            <Banner kind="pending" message="3 réponses attendent le réseau" onPress={() => {}} />
          </RevealTransition>
          <Text variant="bodyMd" style={{ paddingTop: spacing.lg }}>Le reste de l’écran descend avec l’ouverture, sans saut.</Text>
        </View>
      </View>
    )
  },
}
