import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { SegmentedControl } from './SegmentedControl'
import { useTheme } from '../theme/ThemeProvider'
import { themes } from '../tokens/native.js'

/** A stand-in for the camera's image, as ShutterButton's stories. */
const IMAGE = themes.dark.colors.bg.ground

const MODES = [
  { value: 'scan', label: 'Scanner', icon: 'scan-line' },
  { value: 'type', label: 'Saisir le numéro', icon: 'pencil' },
] as const
type Mode = (typeof MODES)[number]['value']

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
          'Un rail creusé dans le fond, un curseur blanc surélevé qui glisse ; chaque segment prend la largeur de ' +
          'son contenu, la place restante est partagée, si bien que le curseur garde une même marge des deux côtés.',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof SegmentedControl>

/** On the mobile ground, under the keypad — where the thumb is. */
export const OnTheGround: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    const [mode, setMode] = useState<Mode>('type')
    return (
      <View style={{ width: 360, padding: spacing.xl, backgroundColor: colors.bg.ground }}>
        <SegmentedControl options={MODES} value={mode} onChange={setMode} accessibilityLabel="Mode d’identification" />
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
        <SegmentedControl options={MODES.map(({ value, label }) => ({ value, label }))} value={mode} onChange={setMode} />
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
        <SegmentedControl options={MODES} value={mode} onChange={setMode} surface="camera" />
      </View>
    )
  },
}
