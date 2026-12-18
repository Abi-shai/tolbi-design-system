import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { Text, useTheme } from '../src'

const meta: Meta = {
  title: 'Foundations/Color',
  tags: ['!autodocs'],
  parameters: {
    docs: { description: { component: 'Les couleurs sémantiques du mode courant (ADR-0009) — basculez le mode dans la barre d’outils.' } },
  },
}
export default meta

function Swatches({ group }: { group: 'bg' | 'border' | 'text' }) {
  const theme = useTheme()
  const entries = Object.entries(theme.colors[group]) as [string, string][]
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {entries.map(([name, value]) => (
        <View key={name} style={{ width: 160, gap: 6 }}>
          <View
            style={{
              height: 48,
              borderRadius: theme.radius.control,
              borderWidth: theme.borderWidth.default,
              borderColor: group === 'border' ? value : theme.colors.border.subtle,
              backgroundColor: group === 'bg' ? value : theme.colors.bg.default,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {group === 'text' ? <Text variant="labelLgStrong" style={{ color: value }}>Aa</Text> : null}
          </View>
          <Text variant="labelMd">{`${group}.${name}`}</Text>
          <Text variant="bodySm" color="subtle">{value}</Text>
        </View>
      ))}
    </View>
  )
}

export const Text_: StoryObj = { name: 'Text', render: () => <Swatches group="text" /> }
export const Background: StoryObj = { render: () => <Swatches group="bg" /> }
export const Border: StoryObj = { render: () => <Swatches group="border" /> }
