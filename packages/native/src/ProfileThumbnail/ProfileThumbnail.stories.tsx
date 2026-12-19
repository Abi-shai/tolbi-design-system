import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { ProfileThumbnail } from './ProfileThumbnail'
import { profileNames } from '../ProfileIllustration/registry'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof ProfileThumbnail> = {
  title: 'Identité & média/ProfileThumbnail',
  component: ProfileThumbnail,
  // wip (ADR-0093): drawn in Figma (Vignette de profil, 245:4001) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Un profil en vignette : l’illustration à 124 dans un cadre de 88, décalée de −18 / −18 pour que la personne ' +
          'le remplisse. Coins 12 ; `round` où la vignette tient lieu de la personne.',
      },
    },
  },
  args: { profile: 'Agent terrain' },
}
export default meta

type Story = StoryObj<typeof ProfileThumbnail>

export const Playground: Story = {}

/** Les quatre profils, carrés puis ronds. */
export const AllProfiles: Story = {
  render: () => {
    const { spacing } = useTheme()
    return (
      <View style={{ gap: spacing.xl, padding: spacing.xl }}>
        {(['square', 'round'] as const).map((shape) => (
          <View key={shape} style={{ flexDirection: 'row', gap: spacing.xl }}>
            {profileNames.map((p) => (
              <ProfileThumbnail key={p} profile={p} shape={shape} />
            ))}
          </View>
        ))}
      </View>
    )
  },
}
