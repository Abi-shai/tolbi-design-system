import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { Icon } from './Icon'
import { icons, type IconName } from './registry'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

const names = Object.keys(icons) as IconName[]

const meta: Meta<typeof Icon> = {
  title: 'Identité & média/Icon',
  component: Icon,
  // wip (ADR-0093): drawn from the web's manifest, but no screen of the app uses it yet.
  tags: ['wip', 'primitive'],
  parameters: {
    docs: {
      description: {
        component:
          'Les icônes [Lucide](https://lucide.dev) (ISC) du kit web — le **même manifeste**, ' +
          '`packages/tokens/icons.manifest.txt`, rendu en `react-native-svg` par `npm run icons`. ' +
          'React Native n’a pas de `currentColor` : l’encre est la prop `color`, `text.default` par défaut. ' +
          'Décorative sans `label` (masquée aux lecteurs d’écran), une image nommée avec.',
      },
    },
  },
  argTypes: {
    name: { control: 'select', options: names },
    size: { control: 'select', options: [16, 20, 24, 32] },
  },
  args: { name: 'house', size: 24 },
}
export default meta

type Story = StoryObj<typeof Icon>

export const Playground: Story = {}

/** L’échelle (ADR-0004) : le trait suit la boîte, `2 × taille / 24`, sans compensation. */
export const Sizes: Story = {
  render: (args) => (
    <View style={{ flexDirection: 'row', gap: 24, alignItems: 'flex-end' }}>
      {([16, 20, 24, 32] as const).map((size) => (
        <View key={size} style={{ alignItems: 'center', gap: 8 }}>
          <Icon {...args} size={size} />
          <Text variant="labelMd" color="subtle">{String(size)}</Text>
        </View>
      ))}
    </View>
  ),
}

function AllIcons() {
  const theme = useTheme()
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
      {names.map((name) => (
        <View key={name} style={{ width: 112, alignItems: 'center', gap: 6, paddingVertical: 12, borderRadius: theme.radius.control }}>
          <Icon name={name} size={24} />
          <Text variant="bodySm" color="subtle" numberOfLines={1}>{name}</Text>
        </View>
      ))}
    </View>
  )
}

/** Les 206 icônes, les mêmes que celles du kit web. */
export const All: Story = { render: () => <AllIcons /> }
