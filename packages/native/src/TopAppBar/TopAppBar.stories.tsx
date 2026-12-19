import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { TopAppBar } from './TopAppBar'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof TopAppBar> = {
  title: 'Navigation/TopAppBar',
  component: TopAppBar,
  // wip (ADR-0093): drawn in Figma (En-tête, 12:307) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'L’en-tête de l’application : une bande verte qui passe sous la barre d’état, grise hors ligne. Deux formes — ' +
          '« accueil » (l’organisation, qui ouvre le sélecteur, et les paramètres sur un blanc à 14 %) et « page » (le ' +
          'retour, le titre, une description, une progression). Dessous, la ligne du réseau ; hors ligne sur l’accueil, ' +
          'la rassurance « Vous pouvez continuer à travailler ».',
      },
    },
  },
  args: { variant: 'home', organisation: { name: 'Coopérative de Thiès', initial: 'T' }, topInset: 44 },
  render: (args) => (
    <View style={{ width: 360 }}>
      <TopAppBar {...args} />
    </View>
  ),
}
export default meta

type Story = StoryObj<typeof TopAppBar>

export const Playground: Story = {}

/** Les quatre variantes de Figma : accueil et page, en ligne et hors ligne. */
export const Variants: Story = {
  render: () => {
    const { spacing } = useTheme()
    const org = { name: 'Coopérative de Thiès', initial: 'T' }
    return (
      <View style={{ width: 360, gap: spacing['3xl'] }}>
        <TopAppBar variant="home" organisation={org} topInset={44} />
        <TopAppBar variant="home" organisation={org} topInset={44} offline />
        <TopAppBar variant="page" title="Nouvelle visite" topInset={44} onBack={() => {}} />
        <TopAppBar variant="page" title="Nouvelle visite" topInset={44} onBack={() => {}} offline />
      </View>
    )
  },
}

/** Une page avec sa description et sa progression (cachées par défaut dans Figma). */
export const PageWithProgress: Story = {
  render: () => (
    <View style={{ width: 360 }}>
      <TopAppBar
        variant="page"
        title="Nouvelle visite"
        description="Question 3 sur 8"
        progress={{ steps: 8, done: 3, label: 'Question 3 sur 8' }}
        topInset={44}
        onBack={() => {}}
      />
    </View>
  ),
}

/** An inner page (Figma 517:17345 / 518:17657): the network is a glyph in the row, the ✕ leaves the flow. */
export const InnerPage: Story = {
  render: () => <InnerPages />,
}

function InnerPages() {
  const { spacing } = useTheme()
  return (
    <View style={{ width: 360, gap: spacing['3xl'] }}>
      <TopAppBar variant="page" title="Coopérative de Thiès" topInset={44} onBack={() => {}} network="icon" onClose={() => {}} />
      <TopAppBar variant="page" title="Orchestration" topInset={44} onBack={() => {}} network="icon" offline />
    </View>
  )
}
