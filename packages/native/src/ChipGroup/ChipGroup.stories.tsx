import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { ChipGroup } from './ChipGroup'
import { FormField } from '../FormField/FormField'
import { useTheme } from '../theme/ThemeProvider'

const PASSAGES = [
  { value: '1', label: 'Passage 1' },
  { value: '2', label: 'Passage 2' },
] as const

const meta: Meta<typeof ChipGroup> = {
  title: 'Saisie/ChipGroup',
  component: ChipGroup,
  // wip (ADR-0093): drawn in Figma (section 54, track A) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Un choix parmi quelques valeurs courtes d’un formulaire — le « Passage » d’une prestation. ' +
          'Au repos, la boîte d’un champ ; choisie, l’état actif du kit : vert pâle, coche et mot en gras.',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof ChipGroup>

export const InAForm: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [value, setValue] = useState<'1' | '2' | null>('1')
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: colors.bg.ground }}>
        <FormField label="Passage">
          <ChipGroup options={PASSAGES} value={value} onChange={setValue} accessibilityLabel="Passage" />
        </FormField>
      </View>
    )
  },
}

export const NothingChosen: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [value, setValue] = useState<'1' | '2' | null>(null)
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: colors.bg.ground }}>
        <ChipGroup options={PASSAGES} value={value} onChange={setValue} accessibilityLabel="Passage" />
      </View>
    )
  },
}
