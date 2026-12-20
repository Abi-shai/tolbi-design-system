import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { TopAppBar } from './TopAppBar'
import { Text } from '../Text/Text'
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
          'L’en-tête de l’application : une bande verte qui passe sous la barre d’état, grise hors ligne. Trois formes — ' +
          '« accueil » (l’organisation, qui ouvre le sélecteur, et les paramètres sur un blanc à 14 %), « page » (le ' +
          'retour, le titre, une description, une progression) et « parcours » (`flow`, sans bande : « Retour », la ' +
          'progression segmentée, « Quitter » — l’inscription d’abord). Sous les deux premières, la ligne du réseau ; ' +
          'hors ligne sur l’accueil, la rassurance « Vous pouvez continuer à travailler ».',
      },
    },
  },
  args: { variant: 'home', organisation: { name: 'Coopérative de Thiès', initial: 'T' } },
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
        <TopAppBar variant="home" organisation={org} />
        <TopAppBar variant="home" organisation={org} offline />
        <TopAppBar variant="page" title="Nouvelle visite" onBack={() => {}} />
        <TopAppBar variant="page" title="Nouvelle visite" onBack={() => {}} offline />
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
      <TopAppBar variant="page" title="Coopérative de Thiès" onBack={() => {}} network="icon" onClose={() => {}} />
      <TopAppBar variant="page" title="ID · Identité numérique agricole" onBack={() => {}} network="icon" />
      <TopAppBar variant="page" title="Orchestration" onBack={() => {}} network="icon" offline />
    </View>
  )
}

/**
 * Sur un téléphone : la bande lit la zone sûre de l’app (`SafeAreaProvider`) et passe sous la barre
 * d’état, qui n’est pas au kit. Ici, une zone sûre de 44 est simulée (un navigateur mesure la sienne : 0).
 */
export const UnderTheStatusBar: Story = {
  render: () => (
    <SafeAreaInsetsContext.Provider value={{ top: 44, right: 0, bottom: 34, left: 0 }}>
      <View style={{ width: 360 }}>
        <TopAppBar variant="page" title="Coopérative de Thiès" onBack={() => {}} network="icon" onClose={() => {}} />
      </View>
    </SafeAreaInsetsContext.Provider>
  ),
}

/**
 * Un parcours plein écran à étapes — l’inscription d’abord (Figma « Haut d’onboarding » 340:4682) : pas
 * de bande, « Retour », la progression segmentée du kit, « Quitter ». Les sept étapes, puis sans
 * progression (« Continuez en tant que »), puis en attente (un code en vérification).
 */
export const Flow: Story = {
  render: () => <FlowSteps />,
}

function FlowSteps() {
  const { spacing } = useTheme()
  const rows: { label: string; done?: number; waiting?: boolean }[] = [
    ...Array.from({ length: 7 }, (_, i) => ({ label: `Étape ${i + 1}`, done: i + 1 })),
    { label: 'Sans progression' },
    { label: 'En attente', done: 2, waiting: true },
  ]
  return (
    <View style={{ width: 360, gap: spacing.xs }}>
      {rows.map((r) => (
        <View key={r.label}>
          <Text variant="labelMd" color="subtlest" style={{ paddingHorizontal: spacing.xl }}>
            {r.label}
          </Text>
          <TopAppBar
            variant="flow"
            progress={r.done !== undefined ? { steps: 7, done: r.done, label: 'Inscription' } : undefined}
            waiting={r.waiting}
            onBack={() => {}}
            onClose={() => {}}
          />
        </View>
      ))}
    </View>
  )
}
