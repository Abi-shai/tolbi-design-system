import type { Meta, StoryObj } from '@storybook/react'
import { Image, View } from 'react-native'
import { RemoveButton } from './RemoveButton'
import { useTheme } from '../theme/ThemeProvider'
import jour from '../BasemapTile/stories-assets/jour.png'
import satellite from '../BasemapTile/stories-assets/satellite.png'

const meta: Meta<typeof RemoveButton> = {
  title: 'Actions/RemoveButton',
  component: RemoveButton,
  // wip (ADR-0093): chosen on 20 Dec. (track A); the app adopts it in its photo fields.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le ✕ qui retire une chose d’un champ — une photo ajoutée à un formulaire, sur sa miniature. Un disque ' +
          'blanc de 24 avec un liseré et une ombre courte, à cheval sur le coin de 8 ; touché 44. Il se place ' +
          'lui-même : la miniature est son parent, et ne doit pas rogner (overflow visible).',
      },
    },
  },
  args: { label: 'Retirer la photo', onPress: () => {} },
}
export default meta

type Story = StoryObj<typeof RemoveButton>

/** Sur deux miniatures de photo, dans un champ. */
export const OnThumbnails: Story = {
  render: (args) => {
    const { colors, spacing, radius } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing['3xl'], flexDirection: 'row', gap: spacing.xl }}>
        {[jour, satellite].map((source, i) => (
          <View key={i} style={{ width: 88, height: 88 }}>
            <Image source={source as never} style={{ width: 88, height: 88, borderRadius: radius.surface }} resizeMode="cover" />
            <RemoveButton {...args} />
          </View>
        ))}
      </View>
    )
  },
}
