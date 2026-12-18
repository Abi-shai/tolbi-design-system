import type { Meta, StoryObj } from '@storybook/react'
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { PinDots } from './PinDots'
import { KeypadKey } from '../KeypadKey/KeypadKey'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof PinDots> = {
  title: 'Saisie/PinDots',
  component: PinDots,
  // wip (ADR-0093): drawn in Figma (Ronds du PIN, 164:1012) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Les quatre ronds du code PIN (piste B, 10 déc.) — les « passcode dots » d’HIG. Masqué : rien à lire, ' +
          'seulement à compter. **Vide** : anneau 2 px `text-subtlest` ; **saisi** : disque `brand-solid` ; ' +
          '**erreur** : anneaux rouges vidés et une phrase qui dit la conséquence (`circle-alert` + `bodySm` ' +
          '`text-error`) ; **vérification** : disques gris (`text-subtle`) parcourus par une vague d’opacité — la ' +
          'recette du signe de Tolbi AI qui réfléchit (ADR-0057) : 100 → 20 % en 200 ms, tenue 400, remontée 200, ' +
          '`inOut`, période 800 ms, un quart de décalage par rond. Réduction des animations : pleins, immobiles. ' +
          'Toujours au-dessus du pavé, validation automatique au 4e chiffre.',
      },
    },
  },
  args: { filled: 2, length: 4, invalid: false, verifying: false, message: 'Code incorrect.' },
}
export default meta

type Story = StoryObj<typeof PinDots>

export const Playground: Story = {}

/** Le jeu Figma sur le sol de l’app : 0 à 4 saisis, erreur, vérification. */
export const States: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['3xl'], width: 360 }}>
        {[0, 1, 2, 3, 4].map((n) => <PinDots key={n} filled={n} />)}
        <PinDots invalid message="Code incorrect. Il vous reste 2 essais avant une pause d’1 minute." />
        <PinDots filled={4} verifying />
      </View>
    )
  },
}

const ROWS = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9']]

/** Avec le pavé : le 4e chiffre valide ; ici tout code est refusé après 2 s, sauf 1234. */
export const WithThePad: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [code, setCode] = useState('')
    const [state, setState] = useState<'entry' | 'verifying' | 'invalid'>('entry')
    useEffect(() => {
      if (code.length < 4) return
      setState('verifying')
      const t = setTimeout(() => {
        setState(code === '1234' ? 'entry' : 'invalid')
        setCode('')
      }, 2000)
      return () => clearTimeout(t)
    }, [code])
    const busy = state === 'verifying'
    const write = (d: string) => {
      setState('entry')
      setCode((c) => (c + d).slice(0, 4))
    }
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['4xl'], width: 360, alignItems: 'center' }}>
        <PinDots filled={code.length} invalid={state === 'invalid'} verifying={busy} />
        <View style={{ gap: spacing.md, opacity: busy ? 0.4 : 1 }}>
          {ROWS.map((row) => (
            <View key={row[0]} style={{ flexDirection: 'row', gap: spacing.md }}>
              {row.map((d) => <KeypadKey key={d} digit={d} disabled={busy} onPress={() => write(d)} />)}
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <KeypadKey kind="empty" />
            <KeypadKey digit="0" disabled={busy} onPress={() => write('0')} />
            <KeypadKey kind="delete" disabled={busy} onPress={() => setCode((c) => c.slice(0, -1))} />
          </View>
        </View>
      </View>
    )
  },
}
