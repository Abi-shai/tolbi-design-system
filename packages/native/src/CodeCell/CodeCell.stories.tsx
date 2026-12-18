import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { CodeCell } from './CodeCell'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof CodeCell> = {
  title: 'Saisie/CodeCell',
  component: CodeCell,
  // wip (ADR-0093): drawn in Figma (Case de code, 164:940) and coded here; the SMS code row is the next lot.
  tags: ['wip', 'primitive'],
  parameters: {
    docs: {
      description: {
        component:
          'Une case du code reçu par SMS (piste A, 10 déc.) — la case du `VerificationCodeInputField` du web. ' +
          '48 × 56, rayon 12, blanche, contour 1 px `border-default`. Le chiffre est **en clair** (`metricLg`) : on ' +
          'vérifie ce qu’on a recopié. **Active** : contour 2 px `brand-solid` et curseur. **Erreur** : contour 2 px ' +
          '`error-solid`, vide. **Désactivé** : le code est parti en vérification — fond et contour du désactivé, ' +
          'mais le chiffre en `text-subtle`, lisible. **Une marque, pas un champ** : la rangée porte un seul ' +
          '`TextInput` caché (clavier, collage, remplissage du SMS, nom accessible) et dessine les cases.',
      },
    },
  },
  args: { digit: '4', active: false, invalid: false, disabled: false },
}
export default meta

type Story = StoryObj<typeof CodeCell>

export const Playground: Story = {}

/** Le jeu Figma sur le sol de l’app : vide, active, remplie, erreur, désactivée. */
export const States: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing.md, flexDirection: 'row', alignSelf: 'flex-start' }}>
        <CodeCell />
        <CodeCell active />
        <CodeCell digit="4" />
        <CodeCell invalid />
        <CodeCell digit="4" disabled />
      </View>
    )
  },
}
