import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { PickerSheet, type PickerSheetSection } from './PickerSheet'
import { Button } from '../Button/Button'
import { Flag } from '../Flag/Flag'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof PickerSheet> = {
  title: 'Superposition/BottomSheet/PickerSheet',
  component: PickerSheet,
  // wip (ADR-0093): drawn in Figma (Feuille de choix, 154:695) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Une liste où choisir une chose, dans une feuille haute : la recherche, les choix fréquents, puis tous. Le ' +
          'choix courant est coché et remonté en tête ; toucher une ligne applique et ferme — pas de « Valider ». La ' +
          'recherche ignore accents et capitales, et dit combien elle trouve.',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof PickerSheet>

const country = (code: string, label: string, detail: string) => ({ value: code, label, detail, leading: <Flag code={code.toUpperCase()} />, keywords: [code] })
const SECTIONS: PickerSheetSection[] = [
  { title: 'Pays fréquents', options: [country('sn', 'Sénégal', '+221'), country('ci', 'Côte d’Ivoire', '+225')] },
  {
    title: 'Tous les pays',
    options: [
      country('bj', 'Bénin', '+229'),
      country('bf', 'Burkina Faso', '+226'),
      country('cm', 'Cameroun', '+237'),
      country('ci', 'Côte d’Ivoire', '+225'),
      country('gh', 'Ghana', '+233'),
      country('gn', 'Guinée', '+224'),
      country('ml', 'Mali', '+223'),
      country('ne', 'Niger', '+227'),
      country('ng', 'Nigeria', '+234'),
      country('sn', 'Sénégal', '+221'),
      country('tg', 'Togo', '+228'),
    ],
  },
]

export const Countries: Story = {
  render: () => {
    const { colors } = useTheme()
    const [open, setOpen] = useState(true)
    const [value, setValue] = useState('sn')
    return (
      <View style={{ width: 360, height: 760, backgroundColor: colors.bg.ground, justifyContent: 'center', alignItems: 'center' }}>
        <Button label="Choisir un pays" onPress={() => setOpen(true)} />
        <PickerSheet
          visible={open}
          onClose={() => setOpen(false)}
          title="Choisir un pays"
          sections={SECTIONS}
          value={value}
          onChange={setValue}
          searchPlaceholder="Rechercher un pays"
        />
      </View>
    )
  },
}
