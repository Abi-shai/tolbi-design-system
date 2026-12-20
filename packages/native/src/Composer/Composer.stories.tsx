import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { Composer } from './Composer'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof Composer> = {
  title: 'Saisie/Composer',
  component: Composer,
  // wip (ADR-0093): chosen on 20 Dec. (track A); the app's assistant adopts it.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'La zone de saisie d’un chat : une boîte qui grandit d’une ligne à cinq, et le disque d’action à ' +
          'l’intérieur — micro quand la boîte est vide, envoyer quand il y a du texte, arrêt pendant un ' +
          'enregistrement. Elle ne se vide pas elle-même : le produit prend le texte envoyé.',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof Composer>

/** Écrire, envoyer, enregistrer — dans une feuille de chat. */
export const InASheet: Story = {
  render: function InASheet() {
    const { colors, spacing } = useTheme()
    const [text, setText] = useState('')
    const [recording, setRecording] = useState(false)
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing.xl, width: 392 }}>
        <Composer
          value={text}
          onChangeText={setText}
          placeholder="Posez votre question"
          onSend={() => setText('')}
          onRecord={() => setRecording((r) => !r)}
          recording={recording}
        />
        <Composer
          value="Quelle pluie cette semaine sur la parcelle de Ndiaye, et faut-il décaler le semis prévu jeudi ?"
          onChangeText={() => {}}
          placeholder="Posez votre question"
          onSend={() => {}}
        />
        <Composer value="" onChangeText={() => {}} placeholder="Posez votre question" onSend={() => {}} disabled />
      </View>
    )
  },
}
