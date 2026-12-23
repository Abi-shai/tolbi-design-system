import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { EmptyState } from './EmptyState'
import { useTheme } from '../theme/ThemeProvider'
import { BlockTitle } from '../BlockTitle/BlockTitle'
import { Button } from '../Button/Button'
import { mapLand } from '../tokens/native.js'

const meta: Meta<typeof EmptyState> = {
  title: 'Feedback & chargement/EmptyState',
  component: EmptyState,
  // wip (ADR-0093): drawn in Figma (État vide, 43:424) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Ce qu’un endroit dit quand il ne contient rien (benchmark Mobbin du 3 déc., 36 écrans). **Bloc** : dans un ' +
          'bloc d’accueil qui garde son titre, la carte blanche du bloc, compacte — ce qui manque, puis ce qui apparaîtra ' +
          'ici ; pas d’action. **Écran** : une tuile ronde, un titre, une phrase, centrés ; l’action dépend du cas — rien ' +
          'encore : créer (principal) ; tout est fait : aucune ; aucun résultat : défaire la recherche ; hors ligne : ' +
          'Réessayer, et dire que le travail est gardé sur le téléphone.',
      },
    },
  },
  args: { title: 'Pas encore de réponse', description: 'Les réponses que vous recueillez apparaîtront ici.' },
  render: (args) => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, width: 360 }}>
        <EmptyState {...args} />
      </View>
    )
  },
}
export default meta

type Story = StoryObj<typeof EmptyState>

export const Playground: Story = {}

/** Le bloc : l’écran à la taille du bloc, sous le titre du bloc (piste A du benchmark, 19 déc.). */
export const Block: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['4xl'], width: 360 }}>
        <View style={{ gap: spacing.lg }}>
          <BlockTitle title="Producteurs affectés" />
          <EmptyState testID="e-block" variant="block" icon="user" title="Aucun producteur affecté" description="Les producteurs qu’on vous affecte apparaîtront ici." />
        </View>
        <View style={{ gap: spacing.lg }}>
          <BlockTitle title="Historique" />
          <EmptyState variant="block" icon="clock" title="Aucune réception ajoutée" description="Les réceptions que vous ajoutez apparaîtront ici." />
        </View>
      </View>
    )
  },
}

/** L’écran, ses quatre cas. */
export const Screens: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xl, padding: spacing.xl, width: 784 }}>
        <EmptyState testID="e-empty" title="Pas encore de réponse" description="Les réponses que vous recueillez apparaîtront ici." action={{ label: 'Nouvelle réponse', icon: 'plus', onPress: () => {} }} style={{ width: 360 }} />
        <EmptyState kind="done" title="Tout est envoyé" description="Vos 18 réponses sont arrivées. Rien à faire pour l’instant." style={{ width: 360 }} />
        <EmptyState kind="noResults" title="Aucun producteur trouvé" description="Vérifiez l’orthographe, ou effacez la recherche." action={{ label: 'Effacer la recherche', onPress: () => {} }} style={{ width: 360 }} />
        <EmptyState kind="offline" title="Cette page a besoin du réseau" description="Vos réponses restent sur le téléphone : vous pouvez continuer vos visites." action={{ label: 'Réessayer', icon: 'refresh-cw', onPress: () => {} }} style={{ width: 360 }} />
      </View>
    )
  },
}

/**
 * L’écran d’un module qui ne contient encore rien (Figma 1049:6039, 23 déc.) : le dessin du module en noir
 * et blanc à la place de la tuile. Collect est la clé `Survey`.
 */
export const ModuleScreen: Story = {
  render: () => {
    const { colors, spacing } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, width: 392 }}>
        <EmptyState
          testID="e-module"
          module="Survey"
          title="Vous n’avez pas encore fait de collecte"
          description="Les collectes que vous faites apparaîtront ici."
          style={{ width: 360 }}
        />
      </View>
    )
  },
}

/**
 * Ce que l’app a demandé en adoptant le kit (20 déc.) : une recherche sans résultat dans un bloc titré
 * (`kind`, tuile neutre), un bloc déjà carte (`framed={false}`), un bloc posé sur la carte (`surface="map"`).
 */
export const BlockCases: Story = {
  name: 'Block — cas',
  render: () => {
    const { colors, spacing, radius } = useTheme()
    return (
      <View style={{ backgroundColor: colors.bg.ground, padding: spacing.xl, gap: spacing['4xl'], width: 392 }}>
        <View style={{ gap: spacing.lg }}>
          <BlockTitle title="Producteurs" />
          <EmptyState variant="block" kind="noResults" title="Aucun producteur trouvé" description="Vérifiez l’orthographe, ou effacez la recherche." />
        </View>
        <View style={{ gap: spacing.lg }}>
          <BlockTitle title="Historique" />
          <View style={{ backgroundColor: colors.bg.default, borderRadius: radius.block, paddingBottom: spacing.lg, alignItems: 'center' }}>
            <EmptyState variant="block" framed={false} icon="clock" title="Aucune réception ajoutée" description="Les réceptions que vous ajoutez apparaîtront ici." />
            <Button variant="text" size="sm" label="Voir tout l’historique" onPress={() => {}} />
          </View>
        </View>
        <View style={{ backgroundColor: mapLand, padding: spacing.xl, borderRadius: radius.block }}>
          <EmptyState variant="block" surface="map" icon="map" title="Aucune parcelle" />
        </View>
      </View>
    )
  },
}
