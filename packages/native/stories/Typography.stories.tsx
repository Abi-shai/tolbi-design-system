import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { Text, typography, type TypographyRole } from '../src'

const meta: Meta = {
  title: 'Foundations/Typography',
  tags: ['!autodocs'],
  parameters: {
    docs: { description: { component: 'Les rôles typographiques sur l’échelle mobile, tels que l’app les reçoit.' } },
  },
}
export default meta

/** Chaque rôle, avec ce qu’il porte : fichier de police, taille / interligne, approche. */
export const Roles: StoryObj = {
  render: () => (
    <View style={{ gap: 20 }}>
      {(Object.keys(typography) as TypographyRole[]).map((role) => {
        const t = typography[role]
        return (
          <View key={role} style={{ gap: 4 }}>
            <Text variant="labelMd" color="subtlest">
              {`${role} · ${t.fontFamily} · ${t.fontSize}/${t.lineHeight} · ${t.letterSpacing}`}
            </Text>
            <Text variant={role}>Réception de 24 sacs de maïs</Text>
          </View>
        )
      })}
    </View>
  ),
}
