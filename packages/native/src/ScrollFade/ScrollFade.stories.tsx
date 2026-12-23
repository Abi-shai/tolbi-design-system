import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { ScrollView, View } from 'react-native'
import { ScrollFade } from './ScrollFade'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'
import { mapLand } from '../tokens/native.js'

const meta: Meta<typeof ScrollFade> = {
  title: 'Structure/ScrollFade',
  component: ScrollFade,
  // wip (ADR-0093): drawn in Figma (Fondu de défilement, 27:267) and coded here; no screen of the app uses it yet.
  tags: ['wip', 'primitive'],
  parameters: {
    docs: {
      description: {
        component:
          'Le fondu qui dit « il y a encore du contenu » — celui du `Scrollbar` web : 24 au début, 64 « long » à ' +
          'la fin. Du sol de l’app (`bg.ground`) vers le même sol sans opacité : il prend seul le sol clair ou ' +
          'sombre, on ne le recolore jamais. Posé par-dessus le contenu, contre un filet (en-tête, pied), frère du ' +
          '`ScrollView` ; ne s’affiche que s’il reste du contenu de ce côté (`visible`), ne prend jamais un toucher.',
      },
    },
  },
  args: { edge: 'end', visible: true },
}
export default meta

type Story = StoryObj<typeof ScrollFade>

/** Le composant Figma : la fin (64) puis le début (24), sur le sol. */
export const Edges: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const box = (edge: 'start' | 'end') => (
      <View style={{ width: 360, height: edge === 'end' ? 64 : 24, backgroundColor: colors.bg.default }}>
        <ScrollFade edge={edge} />
      </View>
    )
    return <View style={{ gap: spacing['3xl'] }}>{box('end')}{box('start')}</View>
  },
}

/** En situation : un contenu qui défile, le fondu du bas contre le pied, celui du haut quand on a défilé. */
export const InAScreen: Story = {
  render: () => {
    const { colors, spacing, radius, borderWidth } = useTheme()
    const [top, setTop] = useState(false)
    const [bottom, setBottom] = useState(true)
    return (
      <View style={{ width: 360, height: 420, backgroundColor: colors.bg.ground }}>
        <View style={{ flex: 1 }}>
          <ScrollView
            scrollEventThrottle={16}
            onScroll={({ nativeEvent: e }) => {
              setTop(e.contentOffset.y > 0)
              setBottom(e.contentOffset.y + e.layoutMeasurement.height < e.contentSize.height - 1)
            }}
            contentContainerStyle={{ padding: spacing.xl, gap: spacing.md }}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <View key={i} style={{ height: 56, borderRadius: radius.surface, backgroundColor: colors.bg.default, justifyContent: 'center', paddingHorizontal: spacing.xl }}>
                <Text variant="bodyMd">Parcelle {i + 1}</Text>
              </View>
            ))}
          </ScrollView>
          <ScrollFade edge="start" visible={top} />
          <ScrollFade edge="end" visible={bottom} />
        </View>
        <View style={{ height: 80, borderTopWidth: borderWidth.default, borderTopColor: colors.border.default, backgroundColor: colors.bg.ground }} />
      </View>
    )
  },
}

/** Sur la carte : du verre des contrôles (72 %) vers rien — la fin (64) puis le début (24). */
export const OnTheMap: Story = {
  render: () => {
    const { spacing } = useTheme()
    const box = (edge: 'start' | 'end') => (
      <View style={{ width: 360, height: edge === 'end' ? 64 : 24 }}>
        <ScrollFade edge={edge} surface="map" />
      </View>
    )
    return <View style={{ gap: spacing['3xl'], padding: spacing['3xl'], backgroundColor: mapLand }}>{box('end')}{box('start')}</View>
  },
}
