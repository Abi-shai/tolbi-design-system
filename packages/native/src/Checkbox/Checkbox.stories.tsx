import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { Checkbox } from './Checkbox'
import { ListGroup } from '../ListGroup/ListGroup'
import { ListItem } from '../ListItem/ListItem'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof Checkbox> = {
  title: 'Saisie/Checkbox',
  component: Checkbox,
  // wip (ADR-0093): chosen on 20 Dec. (track A); the app's multiple-choice questions adopt it.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'La marque d’un choix parmi plusieurs — un rond pour un seul choix (RadioButton), une case pour plusieurs. ' +
          'Une marque, pas un contrôle : la ligne entière est la cible (`ListItem end="checkbox"`).',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof Checkbox>

/** Les états de la marque. */
export const States: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.default, padding: spacing.xl, flexDirection: 'row', gap: spacing.xl }}>
        <Checkbox />
        <Checkbox selected />
        <Checkbox invalid />
        <Checkbox disabled />
        <Checkbox disabled selected />
      </View>
    )
  },
}

/** Plusieurs réponses dans une liste : la ligne entière est la cible. */
export const InAList: Story = {
  render: function InAList() {
    const { colors, spacing } = useTheme()
    const [chosen, setChosen] = useState<string[]>(['Arachide', 'Niébé'])
    const toggle = (t: string) => setChosen((c) => (c.includes(t) ? c.filter((x) => x !== t) : [...c, t]))
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, width: 360 }}>
        <ListGroup>
          {['Arachide', 'Mil', 'Niébé'].map((t) => (
            <ListItem key={t} title={t} end="checkbox" selected={chosen.includes(t)} onPress={() => toggle(t)} />
          ))}
        </ListGroup>
      </View>
    )
  },
}
