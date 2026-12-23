import type { Meta, StoryObj } from '@storybook/react'
import { ScrollView, View } from 'react-native'
import { ActionFooter } from './ActionFooter'
import { mapLand } from '../tokens/native.js'
import { ListGroup } from '../ListGroup/ListGroup'
import { ListItem } from '../ListItem/ListItem'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof ActionFooter> = {
  title: 'Actions/ActionFooter',
  component: ActionFooter,
  // wip (ADR-0093): drawn in Figma (Pied d’actions, 12:325) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le seul composant d’actions fixes en bas, pour une page comme pour une feuille du bas. Aplat du sol, opaque, ' +
          'sans filet ; le fondu de fin au-dessus quand le contenu passe dessous. Un bouton pleine largeur, ou deux : le ' +
          'principal en haut, le second choix en neutre dessous. Danger plein quand l’action détruit.',
      },
    },
  },
  args: { action: { label: 'Continuer', onPress: () => {} } },
  render: (args) => {
    const { colors } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, width: 360, paddingTop: 80 }}>
        <ActionFooter {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof ActionFooter>

export const Playground: Story = {}

/** Au pied d’une page qui défile : le contenu passe sous le fondu. */
export const OverScrollingContent: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, width: 360, height: 520 }}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl }}>
          <ListGroup>
            {['Agent terrain', 'Producteur', 'Membre', 'Plateforme web', 'Gestionnaire', 'Superviseur'].map((t) => (
              <ListItem key={t} title={t} description="Ce que ce profil fait dans l’application." end="radio" selected={t === 'Producteur'} />
            ))}
          </ListGroup>
        </ScrollView>
        <ActionFooter action={{ label: 'Continuer', onPress: () => {} }} />
      </View>
    )
  },
}

/** Deux boutons ; puis la destruction voulue. */
export const TwoButtons: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, width: 360, gap: spacing['4xl'], paddingTop: 80 }}>
        <ActionFooter fade={false} action={{ label: 'Retour à Survey', onPress: () => {} }} secondaryAction={{ label: 'Nouvelle visite', onPress: () => {} }} />
        <ActionFooter fade={false} emphasis="danger" action={{ label: 'Supprimer la visite', onPress: () => {} }} secondaryAction={{ label: 'Annuler', onPress: () => {} }} />
      </View>
    )
  },
}

/** Sur la carte : le verre des contrôles, sans filet. */
export const OnTheMap: Story = {
  render: () => (
    <View style={{ width: 360, height: 240, justifyContent: 'flex-end', backgroundColor: mapLand }}>
      <ActionFooter surface="map" fade={false} action={{ label: 'Télécharger', onPress: () => {} }} />
    </View>
  ),
}
