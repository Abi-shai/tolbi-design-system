import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { KeypadKey } from './KeypadKey'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof KeypadKey> = {
  title: 'Saisie/KeypadKey',
  component: KeypadKey,
  // wip (ADR-0093): drawn in Figma (Touche du pavé, 165:932) and coded here; the pad that holds it is the next lot.
  tags: ['wip', 'primitive'],
  parameters: {
    docs: {
      description: {
        component:
          'Une touche du pavé du code PIN — le « keypad » de l’écran de code d’HIG et du composeur Material. Un ' +
          '**rectangle arrondi**, pas un rond (sa décision du 10 déc.) : 104 × 52, rayon 12 comme les champs, blanc ' +
          'sur le sol gris, chiffre `headingLg`. **Pressée** : `bg-neutral-strong` le temps du toucher et une ' +
          'vibration courte (Android seulement : la vibration d’iOS dure ~400 ms). **Effacer** : sans fond, l’icône ' +
          'Lucide `delete` — pas une flèche, qui dirait « retour ». **Vide** : la place en bas à gauche, rien à ' +
          'toucher ni à lire. Touchez une touche pour voir l’état pressé.',
      },
    },
  },
  args: { kind: 'digit', digit: '1', disabled: false },
}
export default meta

type Story = StoryObj<typeof KeypadKey>

export const Playground: Story = {}

/** Le jeu Figma sur le sol de l’app : chiffre, effacer, vide. Touchez-les. */
export const Kinds: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing.md, flexDirection: 'row', alignSelf: 'flex-start' }}>
        <KeypadKey testID="key-digit" digit="1" />
        <KeypadKey testID="key-delete" kind="delete" />
        <KeypadKey kind="empty" />
      </View>
    )
  },
}

const ROWS = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9']]

/** Comment s’en servir : douze places, la vide en bas à gauche, effacer en bas à droite. */
export const InAPad: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [code, setCode] = useState('')
    const write = (d: string) => setCode((c) => (c + d).slice(0, 4))
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing.md, alignSelf: 'flex-start' }}>
        <Text variant="labelMd" color="subtle">{code.replace(/./g, '•') || ' '}</Text>
        {ROWS.map((row) => (
          <View key={row[0]} style={{ flexDirection: 'row', gap: spacing.md }}>
            {row.map((d) => <KeypadKey key={d} digit={d} onPress={() => write(d)} />)}
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <KeypadKey kind="empty" />
          <KeypadKey digit="0" onPress={() => write('0')} />
          <KeypadKey kind="delete" onPress={() => setCode((c) => c.slice(0, -1))} />
        </View>
      </View>
    )
  },
}
