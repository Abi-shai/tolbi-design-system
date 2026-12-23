import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { SegmentedControl } from './SegmentedControl'
import { SearchField } from '../SearchField/SearchField'
import { useTheme } from '../theme/ThemeProvider'
import { mapLand, themes } from '../tokens/native.js'

/** A stand-in for the camera's image, as ShutterButton's stories. */
const IMAGE = themes.dark.colors.bg.ground

const MODES = [
  { value: 'scan', label: 'Scanner', icon: 'scan-line' },
  { value: 'type', label: 'Saisir le numéro', icon: 'pencil' },
] as const
type Mode = (typeof MODES)[number]['value']

/** A collection's two views (Figma section 1040:10289, track A). */
const VIEWS = [
  { value: 'list', label: 'Liste', icon: 'list' },
  { value: 'map', label: 'Carte', icon: 'map' },
] as const
type ViewMode = (typeof VIEWS)[number]['value']

const meta: Meta<typeof SegmentedControl> = {
  title: 'Saisie/SegmentedControl',
  component: SegmentedControl,
  // wip (ADR-0093): drawn in Figma (section 55, « S2 affiné ») and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le choix entre deux modes d’un même écran — « Scanner » / « Saisir le numéro » sur la carte INA. ' +
          'Un rail creusé dans le fond, un curseur blanc surélevé qui glisse. Les segments sont de même largeur ; ' +
          'la répartition au contenu reste une option, pour la carte INA. Sans mots, les glyphes seuls à côté d’un ' +
          'champ, à la hauteur de ce champ : 56 près d’une recherche de page, 44 sur la carte, 48 seul.',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof SegmentedControl>

/** Equal halves, the default. */
export const EqualWidths: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [view, setView] = useState<ViewMode>('list')
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: colors.bg.ground }}>
        <SegmentedControl options={VIEWS} value={view} onChange={setView} accessibilityLabel="Affichage" />
      </View>
    )
  },
}

/** The INA card: « Saisir le numéro » is twice « Scanner », so each segment takes its content's width. */
export const OnTheGround: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [mode, setMode] = useState<Mode>('type')
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: colors.bg.ground }}>
        <SegmentedControl options={MODES} value={mode} onChange={setMode} segmentWidths="content" accessibilityLabel="Mode d’identification" />
      </View>
    )
  },
}

/** Words alone. */
export const WordsOnly: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [mode, setMode] = useState<Mode>('scan')
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: colors.bg.ground }}>
        <SegmentedControl options={MODES.map(({ value, label }) => ({ value, label }))} value={mode} onChange={setMode} segmentWidths="content" />
      </View>
    )
  },
}

/** Over the camera's image: a dark veil for the rail, the thumb white, in both modes. */
export const OverTheCamera: Story = {
  render: () => {
    const { spacing } = useTheme()
    const [mode, setMode] = useState<Mode>('scan')
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: IMAGE }}>
        <SegmentedControl options={MODES} value={mode} onChange={setMode} surface="camera" segmentWidths="content" />
      </View>
    )
  },
}

/** Glyphs alone beside a page's search, at its 56 — a collection's « Liste » / « Carte ». */
export const BesideTheSearch: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [view, setView] = useState<ViewMode>('list')
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: colors.bg.ground, flexDirection: 'row', gap: spacing.md }}>
        <SearchField placeholder="Rechercher un producteur" style={{ flex: 1 }} />
        <SegmentedControl options={VIEWS} value={view} onChange={setView} labels={false} size="lg" accessibilityLabel="Affichage" />
      </View>
    )
  },
}

/** On the map, at the map search's 56 (ADR-0266): the map controls' glass, a veil of ink so the white thumb stands off it. */
export const OnTheMap: Story = {
  render: () => {
    const { spacing } = useTheme()
    const [view, setView] = useState<ViewMode>('map')
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: mapLand, gap: spacing.xl, alignItems: 'flex-end' }}>
        <SegmentedControl options={VIEWS} value={view} onChange={setView} labels={false} size="lg" surface="map" accessibilityLabel="Affichage" />
        <SegmentedControl options={VIEWS} value={view} onChange={setView} size="lg" surface="map" style={{ alignSelf: 'stretch' }} />
      </View>
    )
  },
}
