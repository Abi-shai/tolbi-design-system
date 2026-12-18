import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { Flag } from './Flag'
import { flags } from './registry'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof Flag> = {
  title: 'Identité & média/Flag',
  component: Flag,
  // wip (ADR-0093): drawn in Figma (Drapeau, 152:589) and coded here; no screen of the app uses it yet.
  tags: ['wip', 'primitive'],
  parameters: {
    docs: {
      description: {
        component:
          'Le drapeau d’un pays — le `Flag` du web (ADR-0085) : les mêmes dessins, du même manifeste ' +
          '(`packages/tokens/flags.manifest.txt`, `npm run flags`), country-flag-icons 3:2 recadré en 4:3. **Jamais ' +
          'l’emoji** : il change d’un Android à l’autre. 24 × 18, coins 2, la seule taille du Figma mobile (dans le ' +
          'champ téléphone) ; un liseré `border-inset` garde le blanc d’un drapeau sur le blanc du champ, et ' +
          's’éclaircit en sombre. Décoratif : le nom ou l’indicatif est écrit à côté. Un code inconnu laisse la ' +
          'boîte vide, la ligne garde sa géométrie.',
      },
    },
  },
  argTypes: { code: { control: 'select', options: Object.keys(flags) } },
  args: { code: 'SN' },
}
export default meta

type Story = StoryObj<typeof Flag>

export const Playground: Story = {}

/** Les neuf pays du composant Figma, dans son ordre. */
export const FrequentCountries: Story = {
  render: () => {
    const { spacing } = useTheme()
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: 9 * 24 + 8 * spacing.xl, gap: spacing.xl }}>
        {['SN', 'CI', 'ML', 'BF', 'GN', 'NE', 'TG', 'BJ', 'FR'].map((c) => <Flag key={c} code={c} />)}
      </View>
    )
  },
}

/** Les 249 pays du manifeste. */
export const AllCountries: Story = {
  render: () => {
    const { spacing } = useTheme()
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, maxWidth: 560 }}>
        {Object.keys(flags).map((c) => <Flag key={c} code={c} label={c} />)}
      </View>
    )
  },
}
