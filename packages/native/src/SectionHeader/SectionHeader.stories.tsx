import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { SectionHeader } from './SectionHeader'
import { Flag } from '../Flag/Flag'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof SectionHeader> = {
  title: 'Structure/SectionHeader',
  component: SectionHeader,
  // wip (ADR-0093): drawn in Figma (Intertitre de liste, 154:693) and coded here; no screen of the app uses it yet.
  tags: ['wip', 'primitive'],
  parameters: {
    docs: {
      description: {
        component:
          'Le nom d’un groupe de lignes — HIG « section header », Material 3 « subheader » : « Pays fréquents », ' +
          '« Tous les pays », « 4 résultats ». `label-md` en capitales, `text-subtle` (sur le gris de la feuille, ' +
          '`text-subtlest` ne se lit pas) ; 16 au-dessus, 4 en dessous : il appartient aux lignes qui suivent. Le ' +
          'titre s’écrit comme une phrase, les capitales sont le composant — un lecteur d’écran dit des mots, pas ' +
          'des lettres — et c’est un en-tête, où un lecteur peut sauter.',
      },
    },
  },
  args: { title: 'Pays fréquents' },
  decorators: [(Story) => <View style={{ width: 328 }}><Story /></View>],
}
export default meta

type Story = StoryObj<typeof SectionHeader>

export const Playground: Story = {}

/** Dans une feuille de choix : sur le sol gris, au-dessus de ses lignes. */
export const InASheet: Story = {
  render: () => {
    const { colors, spacing, radius } = useTheme()
    const row = (code: string, name: string, dial: string) => (
      <View key={code} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg, minHeight: 48, paddingHorizontal: spacing.xl, backgroundColor: colors.bg.default }}>
        <Flag code={code} />
        <Text variant="bodyMd" style={{ flex: 1 }}>{name}</Text>
        <Text variant="bodyMd" color="subtle">{dial}</Text>
      </View>
    )
    return (
      <View style={{ backgroundColor: colors.bg.ground, paddingHorizontal: spacing.xl, paddingBottom: spacing.xl }}>
        <SectionHeader title="Pays fréquents" />
        <View style={{ borderRadius: radius.surface, overflow: 'hidden', gap: 1 }}>
          {row('SN', 'Sénégal', '+221')}
          {row('CI', 'Côte d’Ivoire', '+225')}
        </View>
        <SectionHeader title="Tous les pays" />
        <View style={{ borderRadius: radius.surface, overflow: 'hidden', gap: 1 }}>
          {row('BJ', 'Bénin', '+229')}
          {row('BF', 'Burkina Faso', '+226')}
        </View>
      </View>
    )
  },
}
