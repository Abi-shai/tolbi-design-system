import type { Meta, StoryObj } from '@storybook/react'
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { VerificationCode } from './VerificationCode'
import { Button } from '../Button/Button'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof VerificationCode> = {
  title: 'Saisie/VerificationCode',
  component: VerificationCode,
  // wip (ADR-0093): drawn in Figma (Code SMS, 164:968) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le code reçu par SMS (piste A′, 10 déc.) — le `VerificationCodeInputField` du web. Six `CodeCell` et **un seul ' +
          '`TextInput` caché** : le clavier du téléphone, le collage, et surtout la **proposition du code reçu** au-dessus ' +
          'des touches (`oneTimeCode` / `sms-otp`) — jamais de pavé dessiné ici. Validation automatique au 6e chiffre, pas ' +
          'de bouton ; bon code = écran suivant directement. **Erreur** : les cases tremblent, rougissent et se vident, la ' +
          'phrase dit quoi faire. **Vérification** (piste B) : cases désactivées, chiffres lisibles, et une ligne d’état à ' +
          'la place de « Renvoyer le code » — 5 s « le réseau est lent », 15 s « Toujours en cours… » + Réessayer.',
      },
    },
  },
  args: { value: '482', length: 6, verifying: false },
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, width: 360 }}>
        <VerificationCode {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof VerificationCode>

export const Playground: Story = {}

/** Le jeu Figma : saisie, erreur, vérification (et ses deux paliers, accélérés ici). */
export const States: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['4xl'], width: 360 }}>
        <VerificationCode testID="v-entry" value="482" autoFocus />
        <VerificationCode testID="v-error" value="" error="Code incorrect. Vérifiez le SMS et réessayez." />
        <VerificationCode testID="v-check" value="482913" verifying />
        <VerificationCode value="482913" verifying slowAfter={0} stalledAfter={60 * 60 * 1000} />
        <VerificationCode value="482913" verifying slowAfter={0} stalledAfter={0} onRetry={() => {}} />
      </View>
    )
  },
}

/** Le parcours : tout code est refusé après 2 s, sauf 123456 ; « Renvoyer le code » est celui de l’écran. */
export const Flow: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [code, setCode] = useState('')
    const [state, setState] = useState<'entry' | 'verifying' | 'invalid' | 'done'>('entry')
    useEffect(() => {
      if (state !== 'verifying') return
      const t = setTimeout(() => {
        if (code === '123456') setState('done')
        else {
          setState('invalid')
          setCode('')
        }
      }, 2000)
      return () => clearTimeout(t)
    }, [state, code])
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing.xl, width: 360 }}>
        <VerificationCode
          value={code}
          autoFocus
          onChangeText={(d) => {
            setCode(d)
            if (state === 'verifying' || state === 'invalid') setState('entry')
          }}
          onComplete={() => setState('verifying')}
          verifying={state === 'verifying'}
          error={state === 'invalid' ? 'Code incorrect. Vérifiez le SMS et réessayez.' : undefined}
        />
        {state === 'verifying' ? null : <Button variant="secondary" label={state === 'done' ? 'Code accepté' : 'Renvoyer le code dans 0:24'} disabled />}
      </View>
    )
  },
}
