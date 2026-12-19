import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { ListItem } from './ListItem'
import { ListGroup } from '../ListGroup/ListGroup'
import { Avatar } from '../Avatar/Avatar'
import { Flag } from '../Flag/Flag'
import { SectionHeader } from '../SectionHeader/SectionHeader'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof ListItem> = {
  title: 'Structure/ListItem',
  component: ListItem,
  // wip (ADR-0093): drawn in Figma (Ligne de liste, 246:772) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Une ligne de liste, pour toute liste du produit. La fin dit ce que fait le toucher : un radio quand un bouton ' +
          'valide ensuite, une coche quand le toucher applique, un chevron quand la ligne mène ailleurs, rien pour lire. ' +
          'La tête est l’objet listé à sa vraie taille (drapeau, avatar, organisation) ou l’icône d’un réglage. Choisie : ' +
          '`bg-selected`, mots en `on-brand-subtle`, titre en semibold ; un avatar y prend de lui-même son liseré blanc. ' +
          'Toujours dans un `ListGroup`.',
      },
    },
  },
  args: { title: 'Sénégal', description: 'Afrique de l’Ouest', end: 'check' },
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, width: 360 }}>
        <ListGroup>
          <ListItem {...args} />
        </ListGroup>
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof ListItem>

export const Playground: Story = {}

/** Les quatre fins, au repos puis choisies. */
export const Ends: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['3xl'], width: 360 }}>
        {(['radio', 'check', 'chevron', undefined] as const).map((end) => (
          <ListGroup key={end ?? 'none'}>
            <ListItem title="Agent terrain" description="Visites, réponses et réceptions sur le terrain." end={end} />
            <ListItem title="Producteur" description="Ses parcelles, ses ventes, ses paiements." end={end} selected />
          </ListGroup>
        ))}
      </View>
    )
  },
}

/** Les têtes : l’objet listé à sa vraie taille. */
export const Heads: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [org, setOrg] = useState('thies')
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['3xl'], width: 360 }}>
        <View>
          <SectionHeader title="Pays fréquents" />
          <ListGroup>
            <ListItem title="Sénégal" detail="+221" leading={<Flag code="SN" />} end="check" selected />
            <ListItem title="Côte d’Ivoire" detail="+225" leading={<Flag code="CI" />} end="check" />
          </ListGroup>
        </View>
        <ListGroup>
          <ListItem title="Coopérative de Thiès" description="Agent terrain" leading={<Avatar initials="T" shape="square" hue="blue" size={48} />} end="radio" selected={org === 'thies'} onPress={() => setOrg('thies')} />
          <ListItem title="Union des producteurs de Kaolack" description="Producteur" leading={<Avatar initials="K" shape="square" hue="purple" size={48} />} end="radio" selected={org === 'kaolack'} onPress={() => setOrg('kaolack')} />
        </ListGroup>
        <ListGroup>
          <ListItem title="Awa Ndiaye" description="+221 77 ••• •• 56" leading={<Avatar initials="AN" hue="pink" size={48} />} end="chevron" />
          <ListItem title="Réglages" icon="settings" end="chevron" />
        </ListGroup>
      </View>
    )
  },
}
