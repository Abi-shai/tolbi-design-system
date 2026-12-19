import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ProfileIllustration } from './ProfileIllustration'
import { profileNames } from './registry'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof ProfileIllustration> = {
  title: 'Identité & média/ProfileIllustration',
  component: ProfileIllustration,
  // wip (ADR-0093): drawn in Figma (Illustration de profil, 131:107) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Les illustrations de profil, « soleil et champ » : une silhouette sous un grand soleil, sur le fond crème ' +
          'de la marque. Générées depuis les exports Figma (`npm run profile-art`), jamais redessinées. Une image, pas ' +
          'une surface : ses encres ne suivent pas le mode.',
      },
    },
  },
  args: { profile: 'Agent terrain', size: 248 },
}
export default meta

type Story = StoryObj<typeof ProfileIllustration>

export const Playground: Story = {}

/** Les quatre profils de Figma, à 124. */
export const AllProfiles: Story = {
  render: () => {
    const { spacing } = useTheme()
    return (
      <View style={{ flexDirection: 'row', gap: spacing.xl, padding: spacing.xl }}>
        {profileNames.map((p) => (
          <View key={p} style={{ alignItems: 'center', gap: spacing.md }}>
            <ProfileIllustration profile={p} label={null} />
            <Text variant="labelMd" color="subtle">
              {p}
            </Text>
          </View>
        ))}
      </View>
    )
  },
}
